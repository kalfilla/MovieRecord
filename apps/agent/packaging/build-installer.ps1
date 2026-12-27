<#
.SYNOPSIS
  Build a self-contained Windows installer (.msi or .exe) for the MovieRecord Local Discovery Agent.

.DESCRIPTION
  Builds (if needed) apps/agent/target/movierecord-agent.jar, writes a pre-configured agent.ini
  into a staging directory, verifies that jpackage and WiX Toolset are available, and invokes
  jpackage to produce a Windows installer with desktop and Start Menu shortcuts.

.PARAMETER ServerUrl
  Required MovieRecord Manager server URL (e.g., https://movierecord.example.local).

.PARAMETER AgentName
  Display/identifier name for this agent. Defaults to $env:COMPUTERNAME.

.PARAMETER PairingToken
  Optional one-time pairing token to pre-populate in agent.ini. Handle the resulting installer
  as sensitive if specified, and never commit generated installers or agent.ini files.

.PARAMETER Format
  Installer package format: msi or exe. Defaults to msi.

.PARAMETER AppVersion
  Installer application version. Defaults to 0.1.0.

.PARAMETER OutputDir
  Directory where the generated installer will be placed. Defaults to dist.

.EXAMPLE
  .\build-installer.ps1 -ServerUrl "https://movierecord.example.local" -Format msi
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidateNotNullOrEmpty()]
  [string]$ServerUrl,

  [string]$AgentName = $env:COMPUTERNAME,

  [string]$PairingToken = '',

  [ValidateSet('msi', 'exe')]
  [string]$Format = 'msi',

  [ValidateNotNullOrEmpty()]
  [string]$AppVersion = '0.1.0',

  [ValidateNotNullOrEmpty()]
  [string]$OutputDir = 'dist'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AgentDir = Split-Path -Parent $ScriptDir
$PomPath = Join-Path $AgentDir 'pom.xml'
$JarPath = Join-Path $AgentDir 'target\movierecord-agent.jar'

if ([string]::IsNullOrWhiteSpace($AgentName)) {
  $AgentName = 'movierecord-win-agent'
}

$ResolvedOutputDir = if ([System.IO.Path]::IsPathRooted($OutputDir)) {
  $OutputDir
} else {
  Join-Path (Get-Location).Path $OutputDir
}

# Verify jpackage is available
$jpackageCmd = Get-Command jpackage -ErrorAction SilentlyContinue
if (-not $jpackageCmd) {
  Write-Error @"
'jpackage' was not found on PATH.
Install JDK 25 (e.g., Microsoft Build of OpenJDK 25 or Eclipse Temurin 25) and ensure its bin/ directory is on PATH.
  winget install Microsoft.OpenJDK.25
"@
  exit 1
}

# Verify WiX Toolset is available (required by jpackage on Windows for .msi and .exe)
$wixV4 = Get-Command wix -ErrorAction SilentlyContinue
$wixV3Candle = Get-Command candle -ErrorAction SilentlyContinue
$wixV3Light = Get-Command light -ErrorAction SilentlyContinue
if (-not $wixV4 -and -not ($wixV3Candle -and $wixV3Light)) {
  Write-Error @"
WiX Toolset was not found on PATH. jpackage requires WiX Toolset to build Windows .$Format installers.

Install WiX Toolset v3 (widely compatible with jpackage):
  winget install WiXToolset.WiXToolset
or download from https://wixtoolset.org/releases/ and add its bin/ directory to PATH.

Note: For WiX v4/v5, verify that your JDK's jpackage supports it, or install WiX v3.14.
"@
  exit 1
}

# Build shaded agent JAR if missing
if (-not (Test-Path $JarPath)) {
  $mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue
  if (-not $mvnCmd) {
    Write-Error "Agent JAR not found at '$JarPath' and Maven ('mvn') is not available on PATH."
    exit 1
  }
  Write-Host "Building shaded agent JAR..."
  & $mvnCmd.Source -f $PomPath package -DskipTests
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Maven package failed with exit code $LASTEXITCODE."
    exit $LASTEXITCODE
  }
}

if (-not (Test-Path $JarPath)) {
  Write-Error "Expected shaded JAR not found at '$JarPath'."
  exit 1
}

# Prepare staging directory and output directory
$StagingDir = Join-Path ([System.IO.Path]::GetTempPath()) ("movierecord-agent-stage-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $StagingDir -Force | Out-Null
New-Item -ItemType Directory -Path $ResolvedOutputDir -Force | Out-Null

try {
  Copy-Item -Path $JarPath -Destination (Join-Path $StagingDir 'movierecord-agent.jar') -Force

  # Generate pre-configured agent.ini (never print PairingToken to stdout)
  $IniLines = @(
    '[agent]'
    '# MovieRecord Local Discovery Agent configuration'
    'port = 4820'
    'allow_mutations = false'
    "server_url = $ServerUrl"
    "name = $AgentName"
  )
  if (-not [string]::IsNullOrWhiteSpace($PairingToken)) {
    $IniLines += "token = $PairingToken"
    Write-Warning 'A token is embedded in the staged agent.ini. Restrict access to the generated installer.'
  }

  $IniPath = Join-Path $StagingDir 'agent.ini'
  [System.IO.File]::WriteAllText($IniPath, ($IniLines -join "`n") + "`n", (New-Object System.Text.UTF8Encoding($false)))

  $JpackageArgs = @(
    '--type', $Format,
    '--name', 'MovieRecord Agent',
    '--app-version', $AppVersion,
    '--vendor', 'MovieRecord',
    '--description', 'MovieRecord Local Discovery Agent (loopback control UI and outbound HTTPS)',
    '--input', $StagingDir,
    '--main-jar', 'movierecord-agent.jar',
    '--main-class', 'kalfilla.movierecord.agent.AgentApplication',
    '--dest', $ResolvedOutputDir,
    '--arguments', '--config',
    '--arguments', '$APPDIR\agent.ini',
    '--win-shortcut',
    '--win-menu',
    '--win-menu-group', 'MovieRecord',
    '--win-dir-chooser'
  )

  Write-Host "Running jpackage to build .$Format installer (version $AppVersion)..."
  & $jpackageCmd.Source @JpackageArgs
  if ($LASTEXITCODE -ne 0) {
    Write-Error "jpackage failed with exit code $LASTEXITCODE."
    exit $LASTEXITCODE
  }

  Write-Host "Installer built successfully in: $ResolvedOutputDir"
} finally {
  if (Test-Path $StagingDir) {
    Remove-Item -Path $StagingDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
