$sourcePaths = @(
    "E:\peliculas",
    "J:\peliculas",
    "F:\Emulators\SNES\Roms",
    "G:\",
    "K:\peliculas",
    "K:\series"
)

$outputPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "../tests/mockdata-filesystem.json"))
$outputDirectory = Split-Path -Path $outputPath -Parent

if ($outputDirectory -and -not (Test-Path -LiteralPath $outputDirectory -PathType Container)) {
    New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
}

$files = @(
    foreach ($sourcePath in $sourcePaths) {
        if (Test-Path -LiteralPath $sourcePath -PathType Container) {
            Get-ChildItem -LiteralPath $sourcePath -File -Recurse |
                Select-Object -ExpandProperty FullName
        }
    }
)

$json = ConvertTo-Json -InputObject $files
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($outputPath, $json + "`n", $utf8NoBom)

Write-Host "Generated $outputPath"
