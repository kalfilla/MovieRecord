[CmdletBinding()]
param(
    [string[]]$SourcePaths = @(
        "E:\peliculas",
        "J:\peliculas",
        "F:\Emulators\SNES\Roms",
        "G:\",
        "K:\peliculas",
        "K:\series"
    ),
    # Optional small sample folders/files where ffprobe runs to produce real probe examples
    # (never runs ffprobe across the full $SourcePaths collection).
    [string[]]$FfprobeSamplePaths = @(),
    [int]$FfprobeSampleLimit = 10,
    [string]$OutputPath = "",
    [int]$SampleLimit = 0
)

$ErrorActionPreference = "Continue"

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "../tests/mockdata-filesystem.json"))
}

$outputDirectory = Split-Path -Path $OutputPath -Parent
if ($outputDirectory -and -not (Test-Path -LiteralPath $outputDirectory -PathType Container)) {
    New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
}

function Get-MediaHint([string]$ext) {
    switch ($ext) {
        { $_ -in @("mkv", "mp4", "avi", "mov", "wmv", "m2ts", "ts", "webm", "iso", "mpg", "mpeg") } { return "video" }
        { $_ -in @("flac", "mp3", "m4a", "aac", "ogg", "opus", "wav", "alac") } { return "audio" }
        { $_ -in @("srt", "ass", "ssa", "sub", "idx", "vtt") } { return "subtitle" }
        { $_ -in @("jpg", "jpeg", "png", "webp", "bmp", "tiff") } { return "image" }
        { $_ -in @("nfo", "xml", "json", "txt") } { return "metadata" }
        { $_ -in @("sfc", "smc", "fig", "swc", "nes", "gba", "nds", "n64", "zip", "7z") } { return "rom" }
        default { return "other" }
    }
}

$roots = [System.Collections.Generic.List[object]]::new()
$files = [System.Collections.Generic.List[object]]::new()

foreach ($sourcePath in $SourcePaths) {
    $isNetwork = $sourcePath.StartsWith("\\")
    $available = Test-Path -LiteralPath $sourcePath -PathType Container
    $driveRoot = if ($isNetwork) { $null } else { [System.IO.Path]::GetPathRoot($sourcePath) }

    $driveInfo = $null
    if (-not $isNetwork -and $driveRoot) {
        try {
            $driveInfo = [System.IO.DriveInfo]::new($driveRoot)
        }
        catch {
            $driveInfo = $null
        }
    }

    $rootFileCount = 0
    $rootFileBytes = [int64]0

    if ($available) {
        Write-Host "Scanning (read-only metadata only): $sourcePath"
        $items = Get-ChildItem -LiteralPath $sourcePath -File -Recurse -ErrorAction SilentlyContinue
        foreach ($item in $items) {
            if ($SampleLimit -gt 0 -and $files.Count -ge $SampleLimit) {
                break
            }

            $ext = $item.Extension.TrimStart('.').ToLowerInvariant()
            $hint = Get-MediaHint $ext
            $size = [int64]$item.Length

            $files.Add([PSCustomObject][ordered]@{
                path         = $item.FullName
                name         = $item.Name
                dir          = $item.DirectoryName
                size         = $size
                lastWriteUtc = $item.LastWriteTimeUtc.ToString("o")
                createdUtc   = $item.CreationTimeUtc.ToString("o")
                ext          = $ext
                mediaHint    = $hint
                root         = $sourcePath
                isReadOnly   = [bool]$item.IsReadOnly
                attributes   = $item.Attributes.ToString()
            })
            $rootFileCount++
            $rootFileBytes += $size
        }
    }
    else {
        Write-Warning "Skipping unavailable source: $sourcePath"
    }

    $roots.Add([PSCustomObject][ordered]@{
        root           = $sourcePath
        drive          = $driveRoot
        isNetwork      = $isNetwork
        available      = $available
        volumeLabel    = if ($driveInfo -and $driveInfo.IsReady) { $driveInfo.VolumeLabel } else { $null }
        fileSystem     = if ($driveInfo -and $driveInfo.IsReady) { $driveInfo.DriveFormat } else { $null }
        totalBytes     = if ($driveInfo -and $driveInfo.IsReady) { [int64]$driveInfo.TotalSize } else { $null }
        freeBytes      = if ($driveInfo -and $driveInfo.IsReady) { [int64]$driveInfo.AvailableFreeSpace } else { $null }
        fileCount      = $rootFileCount
        totalFileBytes = $rootFileBytes
    })
}

# Separate ffprobe sample collection (never scans the full $SourcePaths)
$probeSamples = [System.Collections.Generic.List[object]]::new()
$ffprobeCmd = if ($FfprobeSamplePaths.Count -gt 0) { Get-Command ffprobe -ErrorAction SilentlyContinue } else { $null }

if ($FfprobeSamplePaths.Count -gt 0 -and -not $ffprobeCmd) {
    Write-Warning "FfprobeSamplePaths configured, but 'ffprobe' was not found in PATH. Skipping probeSamples."
}
elseif ($ffprobeCmd) {
    foreach ($samplePath in $FfprobeSamplePaths) {
        if ($probeSamples.Count -ge $FfprobeSampleLimit) {
            break
        }
        if (-not (Test-Path -LiteralPath $samplePath)) {
            Write-Warning "Skipping unavailable ffprobe sample path: $samplePath"
            continue
        }

        $sampleItems = if (Test-Path -LiteralPath $samplePath -PathType Container) {
            Get-ChildItem -LiteralPath $samplePath -File -Recurse -ErrorAction SilentlyContinue
        }
        else {
            @(Get-Item -LiteralPath $samplePath -ErrorAction SilentlyContinue)
        }

        foreach ($item in $sampleItems) {
            if ($probeSamples.Count -ge $FfprobeSampleLimit) {
                break
            }
            $ext = $item.Extension.TrimStart('.').ToLowerInvariant()
            $hint = Get-MediaHint $ext
            if ($hint -ne "video" -and $hint -ne "audio") {
                continue
            }

            Write-Host "Probing sample: $($item.Name)"
            try {
                $probeRaw = & ffprobe -v quiet -print_format json -show_format -show_streams -- $item.FullName 2>$null
                if ($LASTEXITCODE -eq 0 -and $probeRaw) {
                    $probe = $probeRaw | ConvertFrom-Json
                    $vStream = $probe.streams | Where-Object { $_.codec_type -eq "video" } | Select-Object -First 1
                    $aStreams = @($probe.streams | Where-Object { $_.codec_type -eq "audio" })
                    $sStreams = @($probe.streams | Where-Object { $_.codec_type -eq "subtitle" })
                    $probeSamples.Add([PSCustomObject][ordered]@{
                        path        = $item.FullName
                        name        = $item.Name
                        ext         = $ext
                        mediaHint   = $hint
                        size        = [int64]$item.Length
                        durationSec = if ($probe.format.duration) { [math]::Round([double]$probe.format.duration, 1) } else { $null }
                        bitRate     = if ($probe.format.bit_rate) { [int64]$probe.format.bit_rate } else { $null }
                        formatName  = if ($probe.format.format_name) { $probe.format.format_name } else { $null }
                        videoCodec  = if ($vStream) { $vStream.codec_name } else { $null }
                        width       = if ($vStream) { $vStream.width } else { $null }
                        height      = if ($vStream) { $vStream.height } else { $null }
                        audioCount  = $aStreams.Count
                        audioCodec  = if ($aStreams.Count -gt 0) { $aStreams[0].codec_name } else { $null }
                        subCount    = $sStreams.Count
                    })
                }
            }
            catch {
                Write-Warning "ffprobe failed for: $($item.Name)"
            }
        }
    }
}

$payload = [ordered]@{
    schemaVersion   = 2
    generatedAtUtc  = [DateTime]::UtcNow.ToString("o")
    rootCount       = $roots.Count
    fileCount       = $files.Count
    probeSampleCount = $probeSamples.Count
    roots           = $roots
    files           = $files
    probeSamples    = $probeSamples
}

$json = ConvertTo-Json -InputObject $payload -Depth 6
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($OutputPath, $json + "`n", $utf8NoBom)

Write-Host "Generated $OutputPath ($($roots.Count) roots, $($files.Count) files, $($probeSamples.Count) ffprobe samples)"
