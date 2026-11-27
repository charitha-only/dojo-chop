Add-Type -AssemblyName System.Drawing

$srcPath = Resolve-Path "assets\shinobi_sheet.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$bgR = 253; $bgG = 249; $bgB = 240

function Clean-And-Save($minX, $maxX, $minY, $maxY, $outName, [scriptblock]$ignoreFilter = $null) {
    # 1. Find tight bounding box
    $left = $maxX; $right = $minX; $top = $maxY; $bottom = $minY

    for ($x = $minX; $x -le $maxX; $x++) {
        for ($y = $minY; $y -le $maxY; $y++) {
            if ($ignoreFilter -and (& $ignoreFilter $x $y)) { continue }
            $p = $bmp.GetPixel($x, $y)
            $diff = [Math]::Abs($p.R - $bgR) + [Math]::Abs($p.G - $bgG) + [Math]::Abs($p.B - $bgB)
            if ($diff -gt 38) {
                if ($x -lt $left) { $left = $x }
                if ($x -gt $right) { $right = $x }
                if ($y -lt $top) { $top = $y }
                if ($y -gt $bottom) { $bottom = $y }
            }
        }
    }

    $w = $right - $left + 1
    $h = $bottom - $top + 1
    Write-Host "$outName tight bounds: x=$left..$right, y=$top..$bottom (${w}x${h})"

    $outBmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

    for ($x = 0; $x -lt $w; $x++) {
        for ($y = 0; $y -lt $h; $y++) {
            $srcX = $left + $x
            $srcY = $top + $y

            if ($ignoreFilter -and (& $ignoreFilter $srcX $srcY)) {
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
                continue
            }

            $p = $bmp.GetPixel($srcX, $srcY)
            $diff = [Math]::Abs($p.R - $bgR) + [Math]::Abs($p.G - $bgG) + [Math]::Abs($p.B - $bgB)
            
            if ($diff -le 24) {
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
            } elseif ($diff -le 46) {
                $alpha = [int](($diff - 24) / 22.0 * 255)
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $p.R, $p.G, $p.B))
            } else {
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $p.R, $p.G, $p.B))
            }
        }
    }

    $outBmp.Save("assets\$outName", [System.Drawing.Imaging.ImageFormat]::Png)
    $outBmp.Dispose()
    Write-Host "Pristine sprite saved: assets\$outName"
}

# 1. SIDE pose (facing right with back katana)
Clean-And-Save 325 445 28 545 "shinobi_side.png"

# 2. ACTION Combat Stance (Crouched combat chop pose at bottom right)
# Ignore "ACTION" text at x: 620..720, y: 370..405
Clean-And-Save 640 975 405 545 "shinobi_chop.png" {
    param($x, $y)
    # Ignore text 'ACTION' or stray marks
    if ($x -lt 725 -and $y -lt 408) { return $true }
    return $false
}

# 3. FRONT pose (Full body front view)
Clean-And-Save 40 245 35 545 "shinobi_front.png"

# 4. ACTION Kick pose (Flying ninja kick)
Clean-And-Save 495 840 50 330 "shinobi_kick.png" {
    param($x, $y)
    # Ignore 'ACTION' text at x: 720..810, y: 50..80
    if ($x -gt 720 -and $y -lt 85) { return $true }
    return $false
}

$bmp.Dispose()
