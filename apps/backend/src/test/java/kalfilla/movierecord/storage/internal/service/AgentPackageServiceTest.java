package kalfilla.movierecord.storage.internal.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;
import kalfilla.movierecord.security.ApiException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;

class AgentPackageServiceTest {
  @TempDir Path tempDir;

  @Test
  void repackagesPortableJarWithBakedDefaults() throws IOException {
    Path baseJar = createSyntheticAgentJar();
    AgentPackageService service = new AgentPackageService(baseJar.toString());

    var built =
        service.buildPackage("portable-jar", "Living Room NAS", "https://mr.home.local:4200/");
    assertEquals("portable-jar", built.mode());
    assertEquals("application/java-archive", built.contentType());
    assertTrue(built.filename().endsWith(".jar"));

    Properties defaults = readDefaultsFromJar(built.bytes());
    assertNotNull(defaults);
    assertEquals("Living Room NAS", defaults.getProperty("name"));
    assertEquals("https://mr.home.local:4200", defaults.getProperty("server_url"));
  }

  @Test
  void buildsWindowsAndMacosPortableBundlesWithRepackagedJar() throws IOException {
    Path baseJar = createSyntheticAgentJar();
    AgentPackageService service = new AgentPackageService(baseJar.toString());

    var win = service.buildPackage("windows", "Office PC", "http://192.168.1.10:4200");
    assertEquals("application/zip", win.contentType());
    assertTrue(win.filename().endsWith("-windows.zip"));
    Map<String, byte[]> winEntries = readZipEntries(win.bytes());
    assertTrue(winEntries.containsKey("movierecord-agent.jar"));
    assertTrue(winEntries.containsKey("movierecord-agent.ini"));
    assertTrue(winEntries.containsKey("Start-MovieRecord-Agent.bat"));
    assertTrue(winEntries.containsKey("Build-Windows-Installer.ps1"));
    Properties winDefaults = readDefaultsFromJar(winEntries.get("movierecord-agent.jar"));
    assertEquals("http://192.168.1.10:4200", winDefaults.getProperty("server_url"));

    var winMsi = service.buildPackage("windows-msi", "Office PC", "http://192.168.1.10:4200");
    assertEquals("application/zip", winMsi.contentType());
    assertTrue(winMsi.filename().endsWith("-windows-msi.zip"));
    Map<String, byte[]> msiEntries = readZipEntries(winMsi.bytes());
    assertTrue(msiEntries.containsKey("movierecord-agent.jar"));
    assertTrue(msiEntries.containsKey("movierecord-agent.ini"));
    assertTrue(msiEntries.containsKey("Start-MovieRecord-Agent.bat"));
    assertTrue(msiEntries.containsKey("Build-Windows-Msi.ps1"));
    String msiScript = new String(msiEntries.get("Build-Windows-Msi.ps1"), StandardCharsets.UTF_8);
    assertTrue(msiScript.contains("--type msi"));
    Properties msiDefaults = readDefaultsFromJar(msiEntries.get("movierecord-agent.jar"));
    assertEquals("http://192.168.1.10:4200", msiDefaults.getProperty("server_url"));
    assertEquals("Office PC", msiDefaults.getProperty("name"));

    var mac = service.buildPackage("macos", "Mac Mini", "https://mr.home.local");
    assertEquals("application/zip", mac.contentType());
    assertTrue(mac.filename().endsWith("-macos.zip"));
    Map<String, byte[]> macEntries = readZipEntries(mac.bytes());
    assertTrue(macEntries.containsKey("movierecord-agent.jar"));
    assertTrue(macEntries.containsKey("movierecord-agent.ini"));
    assertTrue(macEntries.containsKey("Start-MovieRecord-Agent.command"));
    assertTrue(macEntries.containsKey("build-macos-dmg.sh"));
  }

  @Test
  void rejectsInvalidTargetOsAndServerUrl() throws IOException {
    Path baseJar = createSyntheticAgentJar();
    AgentPackageService service = new AgentPackageService(baseJar.toString());

    ApiException badOs =
        assertThrows(
            ApiException.class,
            () -> service.buildPackage("amiga-os", "Test", "http://localhost:4200"));
    assertEquals(HttpStatus.BAD_REQUEST, badOs.status());

    ApiException badScheme =
        assertThrows(
            ApiException.class,
            () -> service.buildPackage("portable-jar", "Test", "ftp://localhost:21"));
    assertEquals(HttpStatus.BAD_REQUEST, badScheme.status());

    ApiException userInfo =
        assertThrows(
            ApiException.class,
            () -> service.buildPackage("portable-jar", "Test", "http://user:pass@localhost:4200"));
    assertEquals(HttpStatus.BAD_REQUEST, userInfo.status());

    ApiException crlf =
        assertThrows(
            ApiException.class,
            () -> service.buildPackage("portable-jar", "Test", "http://localhost:4200\r\nx=1"));
    assertEquals(HttpStatus.BAD_REQUEST, crlf.status());
  }

  private Path createSyntheticAgentJar() throws IOException {
    Path jar = tempDir.resolve("movierecord-agent.jar");
    try (ZipOutputStream zos = new ZipOutputStream(Files.newOutputStream(jar))) {
      zos.putNextEntry(new ZipEntry("META-INF/MANIFEST.MF"));
      zos.write(
          "Manifest-Version: 1.0\r\nMain-Class: kalfilla.movierecord.agent.AgentApplication\r\n"
              .getBytes(StandardCharsets.UTF_8));
      zos.closeEntry();
      zos.putNextEntry(new ZipEntry("META-INF/OLD.SF"));
      zos.write("old-sig".getBytes(StandardCharsets.UTF_8));
      zos.closeEntry();
      zos.putNextEntry(new ZipEntry("kalfilla/movierecord/agent/Dummy.class"));
      zos.write(new byte[] {1, 2, 3});
      zos.closeEntry();
    }
    return jar;
  }

  private static Map<String, byte[]> readZipEntries(byte[] zipBytes) throws IOException {
    Map<String, byte[]> entries = new HashMap<>();
    try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes))) {
      ZipEntry entry;
      while ((entry = zis.getNextEntry()) != null) {
        entries.put(entry.getName(), zis.readAllBytes());
        zis.closeEntry();
      }
    }
    return entries;
  }

  private static Properties readDefaultsFromJar(byte[] jarBytes) throws IOException {
    Map<String, byte[]> entries = readZipEntries(jarBytes);
    byte[] raw = entries.get("movierecord-agent-defaults.properties");
    assertNotNull(raw, "Expected movierecord-agent-defaults.properties in repackaged JAR");
    Properties props = new Properties();
    try (InputStreamReader reader =
        new InputStreamReader(new ByteArrayInputStream(raw), StandardCharsets.UTF_8)) {
      props.load(reader);
    }
    return props;
  }
}
