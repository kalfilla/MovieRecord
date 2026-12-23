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
            Write-Host "Scanning (read-only): $sourcePath"
            Get-ChildItem -LiteralPath $sourcePath -File -Recurse -ErrorAction SilentlyContinue |
                ForEach-Object {
                    [PSCustomObject]@{
                        path         = $_.FullName
                        size         = [int64]$_.Length
                        lastWriteUtc = $_.LastWriteTimeUtc.ToString("o")
                        ext          = $_.Extension.TrimStart('.').ToLowerInvariant()
                        root         = $sourcePath
                    }
                }
        }
        else {
            Write-Warning "Skipping unavailable source: $sourcePath"
        }
    }
)

$json = ConvertTo-Json -InputObject $files -Depth 4
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($outputPath, $json + "`n", $utf8NoBom)

Write-Host "Generated $outputPath ($($files.Count) entries)"
