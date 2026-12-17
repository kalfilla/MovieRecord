$sourcePaths = @(
    "E:\peliculas",
    "J:\peliculas",
    "F:\Emulators\SNES\Roms",
    "G:\",
    "K:\peliculas",
    "K:\series"
)

$outputPath = Join-Path (Get-Location) "mockdata-filesystem.json"

$sourcePaths | 
    Where-Object { Test-Path $_ } |
    Get-ChildItem -File -Recurse |
    Select-Object -ExpandProperty FullName | # Cambiado de 'Name' a 'FullName'
    ConvertTo-Json |
    Set-Content -Path $outputPath -Encoding utf8

Write-Host "Generated $outputPath"
