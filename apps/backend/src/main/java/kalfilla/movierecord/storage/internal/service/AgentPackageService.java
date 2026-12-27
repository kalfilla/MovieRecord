package kalfilla.movierecord.storage.internal.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Properties;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;
import kalfilla.movierecord.security.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;

/**
 * Repackages the base {@code movierecord-agent.jar} with baked-in defaults ({@code server_url} and
 * {@code name}) and wraps it via {@code jpackage} when targeting the host OS, or as a ready-to-run
 * portable OS bundle ({@code .zip}) when cross-targeting another OS.
 */
public class AgentPackageService {
  private static final String BUNDLED_DEFAULTS_ENTRY = "movierecord-agent-defaults.properties";
  private static final String MAIN_CLASS = "kalfilla.movierecord.agent.AgentApplication";
  private static final String APP_VERSION = "1.0.0";
  private static final long JPACKAGE_TIMEOUT_SECONDS = 120;

  private final String configuredAgentJarPath;

  public AgentPackageService(
      @Value("${movierecord.storage.agent-jar-path:}") String configuredAgentJarPath) {
    this.configuredAgentJarPath = configuredAgentJarPath == null ? "" : configuredAgentJarPath;
  }

  public enum AgentTargetOs {
    WINDOWS("windows", "Windows EXE (.exe / jpackage)", "windows"),
    WINDOWS_MSI("windows-msi", "Windows MSI (.msi / jpackage)", "windows"),
    LINUX_DEB("linux-deb", "Linux Debian/Ubuntu (.deb via jpackage)", "linux"),
    LINUX_APP_IMAGE("linux-app-image", "Linux App Image (.zip via jpackage)", "linux"),
    MACOS("macos", "macOS (.zip / jpackage)", "macos"),
    PORTABLE_JAR("portable-jar", "Universal Portable JAR (.jar)", "any");

    private final String id;
    private final String label;
    private final String targetPlatform;

    AgentTargetOs(String id, String label, String targetPlatform) {
      this.id = id;
      this.label = label;
      this.targetPlatform = targetPlatform;
    }

    public String id() {
      return id;
    }

    public String label() {
      return label;
    }

    public String targetPlatform() {
      return targetPlatform;
    }

    public static AgentTargetOs fromId(String raw) {
      if (raw == null || raw.isBlank()) {
        throw new ApiException(
            HttpStatus.BAD_REQUEST,
            "INVALID_TARGET_OS",
            "Target OS must not be blank",
            Map.of("os", "must not be blank"));
      }
      String normalized = raw.trim().toLowerCase(Locale.ROOT);
      for (AgentTargetOs candidate : values()) {
        if (candidate.id.equals(normalized)) {
          return candidate;
        }
      }
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_TARGET_OS",
          "Unsupported target OS: " + raw.trim(),
          Map.of("os", "unsupported value"));
    }
  }

  public record OsOption(
      String id, String label, String mode, boolean nativeJpackage, boolean available) {}

  public record PackageOptionsResult(
      String hostOs, boolean jpackageAvailable, boolean baseJarAvailable, List<OsOption> targets) {}

  public record BuiltPackage(byte[] bytes, String filename, String contentType, String mode) {}

  public PackageOptionsResult options() {
    String hostOs = detectHostOs();
    String jpackageBin = resolveJpackageBinary();
    boolean jpackageAvailable = jpackageBin != null;
    boolean dpkgDebAvailable = isCommandAvailable("dpkg-deb");
    boolean baseJarAvailable = resolveBaseJarPath() != null;

    List<OsOption> targets =
        Stream.of(AgentTargetOs.values())
            .map(
                target -> {
                  if (target == AgentTargetOs.PORTABLE_JAR) {
                    return new OsOption(
                        target.id(), target.label(), "portable-jar", false, baseJarAvailable);
                  }
                  if (target == AgentTargetOs.LINUX_DEB) {
                    boolean nativeOk =
                        "linux".equals(hostOs) && jpackageAvailable && dpkgDebAvailable;
                    return new OsOption(
                        target.id(),
                        target.label(),
                        "jpackage-native",
                        nativeOk,
                        nativeOk && baseJarAvailable);
                  }
                  if (target == AgentTargetOs.LINUX_APP_IMAGE) {
                    boolean nativeOk = "linux".equals(hostOs) && jpackageAvailable;
                    return new OsOption(
                        target.id(),
                        target.label(),
                        "jpackage-native",
                        nativeOk,
                        nativeOk && baseJarAvailable);
                  }
                  boolean nativeMatch = target.targetPlatform().equals(hostOs) && jpackageAvailable;
                  String mode = nativeMatch ? "jpackage-native" : "portable-bundle";
                  return new OsOption(
                      target.id(), target.label(), mode, nativeMatch, baseJarAvailable);
                })
            .toList();

    return new PackageOptionsResult(hostOs, jpackageAvailable, baseJarAvailable, targets);
  }

  public BuiltPackage buildPackage(String osId, String agentName, String serverUrl) {
    AgentTargetOs targetOs = AgentTargetOs.fromId(osId);
    String normalizedName = validateAgentName(agentName);
    String normalizedUrl = validateServerUrl(serverUrl);
    String slug = slugify(normalizedName);

    Path baseJar = resolveBaseJarPath();
    if (baseJar == null) {
      throw new ApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "AGENT_JAR_UNAVAILABLE",
          "Base movierecord-agent.jar was not found on the server",
          Map.of());
    }

    Path tempDir = null;
    try {
      tempDir = Files.createTempDirectory("mr-agent-pkg-");
      Path inputDir = tempDir.resolve("input");
      Path outDir = tempDir.resolve("out");
      Files.createDirectories(inputDir);
      Files.createDirectories(outDir);

      Path repackagedJar = inputDir.resolve("movierecord-agent.jar");
      repackageJarWithDefaults(baseJar, repackagedJar, normalizedName, normalizedUrl);

      if (targetOs == AgentTargetOs.PORTABLE_JAR) {
        return new BuiltPackage(
            Files.readAllBytes(repackagedJar),
            "movierecord-agent-" + slug + ".jar",
            "application/java-archive",
            "portable-jar");
      }

      String hostOs = detectHostOs();
      String jpackageBin = resolveJpackageBinary();

      if (targetOs == AgentTargetOs.LINUX_DEB) {
        if (!"linux".equals(hostOs) || jpackageBin == null || !isCommandAvailable("dpkg-deb")) {
          throw new ApiException(
              HttpStatus.SERVICE_UNAVAILABLE,
              "JPACKAGE_UNAVAILABLE",
              "Native Linux .deb packaging requires Linux host with jpackage and dpkg-deb",
              Map.of());
        }
        runJpackage(jpackageBin, "deb", inputDir, outDir);
        Path deb = findGeneratedFile(outDir, ".deb");
        return new BuiltPackage(
            Files.readAllBytes(deb),
            "movierecord-agent-" + slug + ".deb",
            "application/vnd.debian.binary-package",
            "jpackage-native");
      }

      if (targetOs == AgentTargetOs.LINUX_APP_IMAGE) {
        if (!"linux".equals(hostOs) || jpackageBin == null) {
          throw new ApiException(
              HttpStatus.SERVICE_UNAVAILABLE,
              "JPACKAGE_UNAVAILABLE",
              "Native Linux app-image packaging requires Linux host with jpackage",
              Map.of());
        }
        runJpackage(jpackageBin, "app-image", inputDir, outDir);
        byte[] zipBytes = zipDirectory(outDir);
        return new BuiltPackage(
            zipBytes,
            "movierecord-agent-" + slug + "-linux.zip",
            "application/zip",
            "jpackage-native");
      }

      if (targetOs == AgentTargetOs.WINDOWS) {
        if ("windows".equals(hostOs) && jpackageBin != null) {
          runJpackage(jpackageBin, "exe", inputDir, outDir);
          Path exe = findGeneratedFile(outDir, ".exe");
          return new BuiltPackage(
              Files.readAllBytes(exe),
              "movierecord-agent-" + slug + ".exe",
              "application/octet-stream",
              "jpackage-native");
        }
        byte[] bundle =
            buildWindowsBundle(
                repackagedJar, normalizedName, normalizedUrl, "exe", "Build-Windows-Installer.ps1");
        return new BuiltPackage(
            bundle,
            "movierecord-agent-" + slug + "-windows.zip",
            "application/zip",
            "portable-bundle");
      }

      if (targetOs == AgentTargetOs.WINDOWS_MSI) {
        if ("windows".equals(hostOs) && jpackageBin != null) {
          runJpackage(jpackageBin, "msi", inputDir, outDir);
          Path msi = findGeneratedFile(outDir, ".msi");
          return new BuiltPackage(
              Files.readAllBytes(msi),
              "movierecord-agent-" + slug + ".msi",
              "application/x-msi",
              "jpackage-native");
        }
        byte[] bundle =
            buildWindowsBundle(
                repackagedJar, normalizedName, normalizedUrl, "msi", "Build-Windows-Msi.ps1");
        return new BuiltPackage(
            bundle,
            "movierecord-agent-" + slug + "-windows-msi.zip",
            "application/zip",
            "portable-bundle");
      }

      // MACOS
      if ("macos".equals(hostOs) && jpackageBin != null) {
        runJpackage(jpackageBin, "dmg", inputDir, outDir);
        Path dmg = findGeneratedFile(outDir, ".dmg");
        return new BuiltPackage(
            Files.readAllBytes(dmg),
            "movierecord-agent-" + slug + ".dmg",
            "application/x-apple-diskimage",
            "jpackage-native");
      }
      byte[] bundle = buildMacosBundle(repackagedJar, normalizedName, normalizedUrl);
      return new BuiltPackage(
          bundle, "movierecord-agent-" + slug + "-macos.zip", "application/zip", "portable-bundle");
    } catch (ApiException ex) {
      throw ex;
    } catch (IOException ex) {
      throw new ApiException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "AGENT_PACKAGE_FAILED",
          "Failed to build agent package",
          Map.of());
    } finally {
      if (tempDir != null) {
        deleteRecursively(tempDir);
      }
    }
  }

  private void repackageJarWithDefaults(
      Path sourceJar, Path targetJar, String agentName, String serverUrl) throws IOException {
    Properties props = new Properties();
    props.setProperty("name", agentName);
    props.setProperty("server_url", serverUrl);
    ByteArrayOutputStream propsOut = new ByteArrayOutputStream();
    props.store(propsOut, "MovieRecord Local Discovery Agent baked defaults");

    try (ZipInputStream zis = new ZipInputStream(Files.newInputStream(sourceJar));
        ZipOutputStream zos = new ZipOutputStream(Files.newOutputStream(targetJar))) {
      ZipEntry entry;
      while ((entry = zis.getNextEntry()) != null) {
        String name = entry.getName();
        if (BUNDLED_DEFAULTS_ENTRY.equals(name) || isSignatureEntry(name)) {
          zis.closeEntry();
          continue;
        }
        ZipEntry outEntry = new ZipEntry(name);
        zos.putNextEntry(outEntry);
        if (!entry.isDirectory()) {
          zis.transferTo(zos);
        }
        zos.closeEntry();
        zis.closeEntry();
      }
      ZipEntry defaultsEntry = new ZipEntry(BUNDLED_DEFAULTS_ENTRY);
      zos.putNextEntry(defaultsEntry);
      zos.write(propsOut.toByteArray());
      zos.closeEntry();
    }
  }

  private static boolean isSignatureEntry(String entryName) {
    String upper = entryName.toUpperCase(Locale.ROOT);
    return upper.startsWith("META-INF/")
        && (upper.endsWith(".SF") || upper.endsWith(".DSA") || upper.endsWith(".RSA"));
  }

  private static byte[] buildWindowsBundle(
      Path repackagedJar,
      String agentName,
      String serverUrl,
      String jpackageType,
      String scriptFilename)
      throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    try (ZipOutputStream zos = new ZipOutputStream(out)) {
      addFileEntry(zos, "movierecord-agent.jar", repackagedJar);
      addTextEntry(zos, "movierecord-agent.ini", buildIniContent(agentName, serverUrl));
      addTextEntry(
          zos,
          "Start-MovieRecord-Agent.bat",
          "@echo off\r\n"
              + "where javaw >nul 2>nul\r\n"
              + "if %errorlevel%==0 (\r\n"
              + "  start \"\" javaw -jar \"%~dp0movierecord-agent.jar\"\r\n"
              + ") else (\r\n"
              + "  java -jar \"%~dp0movierecord-agent.jar\"\r\n"
              + ")\r\n");
      addTextEntry(
          zos,
          scriptFilename,
          "$ErrorActionPreference = 'Stop'\r\n"
              + "$here = Split-Path -Parent $MyInvocation.MyCommand.Path\r\n"
              + "$inputDir = Join-Path $here 'jpackage-input'\r\n"
              + "$outDir = Join-Path $here 'installer-out'\r\n"
              + "New-Item -ItemType Directory -Force -Path $inputDir, $outDir | Out-Null\r\n"
              + "Copy-Item -Force (Join-Path $here 'movierecord-agent.jar') $inputDir\r\n"
              + "jpackage --type "
              + jpackageType
              + " --name 'MovieRecordAgent' --app-version '"
              + APP_VERSION
              + "' "
              + "--input $inputDir --main-jar 'movierecord-agent.jar' "
              + "--main-class '"
              + MAIN_CLASS
              + "' --dest $outDir --win-dir-chooser --win-menu --win-shortcut\r\n"
              + "Write-Host \"Installer generated in $outDir\"\r\n");
    }
    return out.toByteArray();
  }

  private static byte[] buildMacosBundle(Path repackagedJar, String agentName, String serverUrl)
      throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    try (ZipOutputStream zos = new ZipOutputStream(out)) {
      addFileEntry(zos, "movierecord-agent.jar", repackagedJar);
      addTextEntry(zos, "movierecord-agent.ini", buildIniContent(agentName, serverUrl));
      addTextEntry(
          zos,
          "Start-MovieRecord-Agent.command",
          "#!/bin/sh\n"
              + "cd \"$(dirname \"$0\")\" || exit 1\n"
              + "exec java -jar \"./movierecord-agent.jar\"\n");
      addTextEntry(
          zos,
          "build-macos-dmg.sh",
          "#!/bin/sh\n"
              + "set -eu\n"
              + "HERE=\"$(cd \"$(dirname \"$0\")\" && pwd)\"\n"
              + "INPUT=\"$HERE/jpackage-input\"\n"
              + "OUT=\"$HERE/installer-out\"\n"
              + "mkdir -p \"$INPUT\" \"$OUT\"\n"
              + "cp \"$HERE/movierecord-agent.jar\" \"$INPUT/\"\n"
              + "jpackage --type dmg --name 'MovieRecordAgent' --app-version '"
              + APP_VERSION
              + "' "
              + "--input \"$INPUT\" --main-jar 'movierecord-agent.jar' "
              + "--main-class '"
              + MAIN_CLASS
              + "' --dest \"$OUT\"\n"
              + "echo \"Installer generated in $OUT\"\n");
    }
    return out.toByteArray();
  }

  private static String buildIniContent(String agentName, String serverUrl) {
    String safeName = agentName.replace('\r', ' ').replace('\n', ' ').trim();
    String safeUrl = serverUrl.replace('\r', ' ').replace('\n', ' ').trim();
    return "# MovieRecord Local Discovery Agent defaults\n"
        + "[agent]\n"
        + "name = "
        + safeName
        + "\n"
        + "server_url = "
        + safeUrl
        + "\n"
        + "allow_mutations = false\n";
  }

  private static void addFileEntry(ZipOutputStream zos, String name, Path file) throws IOException {
    ZipEntry entry = new ZipEntry(name);
    zos.putNextEntry(entry);
    try (InputStream in = Files.newInputStream(file)) {
      in.transferTo(zos);
    }
    zos.closeEntry();
  }

  private static void addTextEntry(ZipOutputStream zos, String name, String content)
      throws IOException {
    ZipEntry entry = new ZipEntry(name);
    zos.putNextEntry(entry);
    zos.write(content.getBytes(StandardCharsets.UTF_8));
    zos.closeEntry();
  }

  private static void runJpackage(String jpackageBin, String type, Path inputDir, Path outDir)
      throws IOException {
    ProcessBuilder pb =
        new ProcessBuilder(
            jpackageBin,
            "--type",
            type,
            "--name",
            "movierecord-agent",
            "--app-version",
            APP_VERSION,
            "--input",
            inputDir.toString(),
            "--main-jar",
            "movierecord-agent.jar",
            "--main-class",
            MAIN_CLASS,
            "--dest",
            outDir.toString());
    pb.redirectErrorStream(true);
    Process process = pb.start();
    byte[] output;
    try (InputStream in = process.getInputStream()) {
      output = in.readAllBytes();
    }
    boolean finished;
    try {
      finished = process.waitFor(JPACKAGE_TIMEOUT_SECONDS, TimeUnit.SECONDS);
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      process.destroyForcibly();
      throw new ApiException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "JPACKAGE_INTERRUPTED",
          "jpackage execution was interrupted",
          Map.of());
    }
    if (!finished) {
      process.destroyForcibly();
      throw new ApiException(
          HttpStatus.GATEWAY_TIMEOUT,
          "JPACKAGE_TIMEOUT",
          "jpackage timed out after " + JPACKAGE_TIMEOUT_SECONDS + "s",
          Map.of());
    }
    if (process.exitValue() != 0) {
      String snippet = new String(output, StandardCharsets.UTF_8);
      if (snippet.length() > 400) {
        snippet = snippet.substring(0, 400);
      }
      throw new ApiException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "JPACKAGE_FAILED",
          "jpackage exited with code "
              + process.exitValue()
              + (snippet.isBlank() ? "" : ": " + snippet),
          Map.of());
    }
  }

  private static Path findGeneratedFile(Path outDir, String extension) throws IOException {
    try (Stream<Path> files = Files.list(outDir)) {
      return files
          .filter(Files::isRegularFile)
          .filter(p -> p.getFileName().toString().toLowerCase(Locale.ROOT).endsWith(extension))
          .findFirst()
          .orElseThrow(
              () ->
                  new ApiException(
                      HttpStatus.INTERNAL_SERVER_ERROR,
                      "JPACKAGE_OUTPUT_MISSING",
                      "jpackage did not produce an expected " + extension + " artifact",
                      Map.of()));
    }
  }

  private static byte[] zipDirectory(Path rootDir) throws IOException {
    ByteArrayOutputStream baos = new ByteArrayOutputStream();
    try (ZipOutputStream zos = new ZipOutputStream(baos);
        Stream<Path> walk = Files.walk(rootDir)) {
      List<Path> paths = walk.sorted().toList();
      for (Path path : paths) {
        if (path.equals(rootDir)) {
          continue;
        }
        String rel = rootDir.relativize(path).toString().replace('\\', '/');
        if (Files.isDirectory(path)) {
          zos.putNextEntry(new ZipEntry(rel + "/"));
          zos.closeEntry();
        } else {
          zos.putNextEntry(new ZipEntry(rel));
          try (OutputStream sink = new NonClosingOutputStream(zos);
              InputStream in = Files.newInputStream(path)) {
            in.transferTo(sink);
          }
          zos.closeEntry();
        }
      }
    }
    return baos.toByteArray();
  }

  private static final class NonClosingOutputStream extends OutputStream {
    private final OutputStream delegate;

    private NonClosingOutputStream(OutputStream delegate) {
      this.delegate = delegate;
    }

    @Override
    public void write(int b) throws IOException {
      delegate.write(b);
    }

    @Override
    public void write(byte[] b, int off, int len) throws IOException {
      delegate.write(b, off, len);
    }
  }

  private Path resolveBaseJarPath() {
    if (!configuredAgentJarPath.isBlank()) {
      Path configured = Path.of(configuredAgentJarPath.trim());
      if (Files.isRegularFile(configured)) {
        return configured;
      }
    }
    for (Path candidate :
        List.of(
            Path.of("apps/agent/target/movierecord-agent.jar"),
            Path.of("../agent/target/movierecord-agent.jar"),
            Path.of("/app/agent/movierecord-agent.jar"))) {
      if (Files.isRegularFile(candidate)) {
        return candidate;
      }
    }
    return null;
  }

  private static String detectHostOs() {
    String os = System.getProperty("os.name", "").toLowerCase(Locale.ROOT);
    if (os.contains("win")) {
      return "windows";
    }
    if (os.contains("mac") || os.contains("darwin")) {
      return "macos";
    }
    return "linux";
  }

  private static String resolveJpackageBinary() {
    String javaHome = System.getProperty("java.home", "");
    if (!javaHome.isBlank()) {
      String exe = "windows".equals(detectHostOs()) ? "jpackage.exe" : "jpackage";
      Path candidate = Path.of(javaHome, "bin", exe);
      if (Files.isExecutable(candidate)) {
        return candidate.toString();
      }
    }
    return isCommandAvailable("jpackage") ? "jpackage" : null;
  }

  private static boolean isCommandAvailable(String cmd) {
    String pathEnv = System.getenv("PATH");
    if (pathEnv == null || pathEnv.isBlank()) {
      return false;
    }
    String sep = System.getProperty("path.separator", ":");
    for (String dir : pathEnv.split(java.util.regex.Pattern.quote(sep))) {
      if (dir.isBlank()) {
        continue;
      }
      Path candidate = Path.of(dir, cmd);
      if (Files.isExecutable(candidate)) {
        return true;
      }
      if ("windows".equals(detectHostOs())) {
        Path exe = Path.of(dir, cmd + ".exe");
        if (Files.isExecutable(exe)) {
          return true;
        }
      }
    }
    return false;
  }

  private static String validateAgentName(String agentName) {
    if (agentName == null || agentName.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_AGENT_NAME",
          "agentName must not be blank",
          Map.of("agentName", "must not be blank"));
    }
    String trimmed = agentName.trim();
    if (trimmed.length() > 120) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_AGENT_NAME",
          "agentName must not exceed 120 characters",
          Map.of("agentName", "too long"));
    }
    if (trimmed.indexOf('\r') >= 0 || trimmed.indexOf('\n') >= 0 || trimmed.indexOf('\0') >= 0) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_AGENT_NAME",
          "agentName must not contain control characters",
          Map.of("agentName", "control characters not allowed"));
    }
    return trimmed;
  }

  private static String validateServerUrl(String rawUrl) {
    if (rawUrl == null || rawUrl.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_SERVER_URL",
          "serverUrl must not be blank",
          Map.of("serverUrl", "must not be blank"));
    }
    String trimmed = rawUrl.trim();
    if (trimmed.indexOf('\r') >= 0 || trimmed.indexOf('\n') >= 0 || trimmed.indexOf('\0') >= 0) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_SERVER_URL",
          "serverUrl must not contain control characters",
          Map.of("serverUrl", "control characters not allowed"));
    }
    try {
      URI uri = URI.create(trimmed);
      String scheme = uri.getScheme();
      String host = uri.getHost();
      if (scheme == null
          || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))
          || host == null
          || host.isBlank()) {
        throw new ApiException(
            HttpStatus.BAD_REQUEST,
            "INVALID_SERVER_URL",
            "serverUrl must be a valid http or https URL",
            Map.of("serverUrl", "must use http or https scheme with host"));
      }
      if (uri.getUserInfo() != null) {
        throw new ApiException(
            HttpStatus.BAD_REQUEST,
            "INVALID_SERVER_URL",
            "serverUrl must not contain embedded credentials",
            Map.of("serverUrl", "must not contain userinfo"));
      }
      while (trimmed.endsWith("/")) {
        trimmed = trimmed.substring(0, trimmed.length() - 1);
      }
      return trimmed;
    } catch (IllegalArgumentException ex) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_SERVER_URL",
          "serverUrl is not a valid URI",
          Map.of("serverUrl", "malformed URI"));
    }
  }

  private static String slugify(String input) {
    String lower = input.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-");
    lower = lower.replaceAll("^-+|-+$", "");
    if (lower.isEmpty()) {
      return "local";
    }
    return lower.length() > 40 ? lower.substring(0, 40) : lower;
  }

  private static void deleteRecursively(Path root) {
    try (Stream<Path> walk = Files.walk(root)) {
      walk.sorted(Comparator.reverseOrder())
          .forEach(
              path -> {
                try {
                  Files.deleteIfExists(path);
                } catch (IOException ignored) {
                  // Best-effort temp cleanup
                }
              });
    } catch (IOException ignored) {
      // Best-effort temp cleanup
    }
  }
}
