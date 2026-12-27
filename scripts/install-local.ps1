param(
    [ValidateSet("up", "stop", "down", "status", "logs")]
    [string]$Action = "up",
    [int]$Port = 4200,
    [switch]$WithAi,
    [switch]$NoBuild
)

$ErrorActionPreference = "Stop"

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$DeployDir = Join-Path $RepoRoot "deploy"
$ComposeFile = Join-Path $DeployDir "compose.prod.yaml"
$EnvFile = Join-Path $DeployDir ".env.prod"
$EnvExample = Join-Path $DeployDir ".env.prod.example"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error "docker is not installed or not on PATH."
}

function New-RandomHex {
    $bytes = New-Object byte[] 20
    [System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
    return ([System.BitConverter]::ToString($bytes) -replace "-", "").ToLowerInvariant()
}

function Ensure-EnvFile {
    New-Item -ItemType Directory -Force -Path (Join-Path $DeployDir "volumes\media-ro") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $DeployDir "volumes\media-rw") | Out-Null

    if (Test-Path $EnvFile) {
        return
    }
    if (-not (Test-Path $EnvExample)) {
        Write-Error "Missing template: $EnvExample"
    }

    $content = Get-Content $EnvExample -Raw
    $content = $content -replace "(?m)^POSTGRES_PASSWORD=.*$", ("POSTGRES_PASSWORD=" + (New-RandomHex))
    $content = $content -replace "(?m)^MOVIERECORD_DB_PASSWORD=.*$", ("MOVIERECORD_DB_PASSWORD=" + (New-RandomHex))
    $content = $content -replace "(?m)^KEYCLOAK_DB_PASSWORD=.*$", ("KEYCLOAK_DB_PASSWORD=" + (New-RandomHex))
    $content = $content -replace "(?m)^KC_BOOTSTRAP_ADMIN_USERNAME=.*$", "KC_BOOTSTRAP_ADMIN_USERNAME=admin"
    $content = $content -replace "(?m)^KC_BOOTSTRAP_ADMIN_PASSWORD=.*$", ("KC_BOOTSTRAP_ADMIN_PASSWORD=" + (New-RandomHex))
    $content = $content -replace "(?m)^MR_PUBLIC_URL=.*$", "MR_PUBLIC_URL=http://localhost:$Port"
    $content = $content -replace "(?m)^OIDC_ISSUER=.*$", "OIDC_ISSUER=http://localhost:$Port/auth/realms/movierecord"
    $content = $content -replace "(?m)^NGINX_PORT=.*$", "NGINX_PORT=$Port"
    $content = $content -replace "(?m)^MEDIA_LIBRARY_RO_PATH=.*$", "MEDIA_LIBRARY_RO_PATH=./volumes/media-ro"
    $content = $content -replace "(?m)^MEDIA_STAGING_RW_PATH=.*$", "MEDIA_STAGING_RW_PATH=./volumes/media-rw"

    Set-Content -Path $EnvFile -Value $content -Encoding UTF8 -NoNewline
    Write-Host "Created $EnvFile with generated random passwords. Do not commit this file."
}

$composeArgs = @("--env-file", $EnvFile, "-f", $ComposeFile)
if ($WithAi) {
    $composeArgs += @("--profile", "ai")
}

switch ($Action) {
    "up" {
        Ensure-EnvFile
        if ($NoBuild) {
            docker compose @composeArgs up -d
        } else {
            docker compose @composeArgs up -d --build
        }
        Write-Host ""
        Write-Host "MovieRecord stack is starting:"
        Write-Host "  Manager SPA:     http://localhost:$Port/manager/"
        Write-Host "  Keycloak Admin:  http://localhost:$Port/auth/admin/"
        Write-Host "  Env file:        $EnvFile (contains generated admin password; do not commit)"
    }
    "stop" {
        docker compose @composeArgs stop
    }
    "down" {
        docker compose @composeArgs down
    }
    "status" {
        docker compose @composeArgs ps
    }
    "logs" {
        docker compose @composeArgs logs -f --tail=100
    }
}
