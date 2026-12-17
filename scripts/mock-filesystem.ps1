$sourcePaths = @(
    "J:\peliculas",
    "K:\peliculas",
    "K:\series"
)

$outputPath = Join-Path (Split-Path -Parent $PSScriptRoot) "tests/mockdata-filesystem.json"

$sourcePaths |
    ConvertTo-Json |
    Set-Content -Path $outputPath -Encoding utf8

Write-Host "Generated $outputPath"
