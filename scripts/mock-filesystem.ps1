$sourcePaths = @(
    "E:\peliculas",
    "J:\peliculas",
    "F:\Emulators\SNES\Roms",
    "G:\",
    "K:\peliculas",
    "K:\series"
)

$outputPath = Join-Path $PSScriptRoot "../tests/mockdata-filesystem.json"

$files = @(
    foreach ($sourcePath in $sourcePaths) {
        if (Test-Path -LiteralPath $sourcePath -PathType Container) {
            Get-ChildItem -LiteralPath $sourcePath -File -Recurse |
                Select-Object -ExpandProperty FullName
        }
    }
)
ConvertTo-Json -InputObject $files | Set-Content -LiteralPath $outputPath -Encoding utf8

Write-Host "Generated $outputPath"
