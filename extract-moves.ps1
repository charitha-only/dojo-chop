Add-Type -AssemblyName System.Drawing

$srcPath = Resolve-Path "assets\shinobi_moves.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)

function Extract-Move($name, $minX, $maxX, $minY, $maxY, $outName) {
    # 1. Tight bounding box
    $left = $maxX; $right = $minX; $top = $maxY; $bottom = $minY

    for ($x = $minX; $x -le $maxX; $x++) {
        for ($y = $minY; $y -le $maxY; $y++) {
            $p = $bmp.GetPixel($x, $y)
            $diff = [Math]::Abs($p.R - 255) + [Math]::Abs($p.G - 255) + [Math]::Abs($p.B - 255)
            if ($diff -gt 35) {
                if ($x -lt $left) { $left = $x }
                if ($x -gt $right) { $right = $x }
                if ($y -lt $top) { $top = $y }
                if ($y -gt $bottom) { $bottom = $y }
            }
        }
    }

    $w = $right - $left + 1
    $h = $bottom - $top + 1
    Write-Host "$name bounds: x=$left..$right, y=$top..$bottom (${w}x${h})"

    $outBmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

    for ($x = 0; $x -lt $w; $x++) {
        for ($y = 0; $y -lt $h; $y++) {
            $p = $bmp.GetPixel($left + $x, $top + $y)
            $diff = [Math]::Abs($p.R - 255) + [Math]::Abs($p.G - 255) + [Math]::Abs($p.B - 255)

            if ($diff -le 20) {
                # Transparent background
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
            } elseif ($diff -le 50) {
                # Feathered anti-aliasing edge
                $alpha = [int](($diff - 20) / 30.0 * 255)
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $p.R, $p.G, $p.B))
            } else {
                # Fully opaque sprite pixel
                $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $p.R, $p.G, $p.B))
            }
        }
    }

    $outBmp.Save("assets\$outName", [System.Drawing.Imaging.ImageFormat]::Png)
    $outBmp.Dispose()
    Write-Host "Saved assets\$outName"
}

# 1. LEFT PUNCH (Wam athin gahnawa)
Extract-Move "LEFT PUNCH" 40 280 40 370 "shinobi_punch_left.png"

# 2. RIGHT PUNCH (Dakunu athin gahnawa)
Extract-Move "RIGHT PUNCH" 285 530 40 370 "shinobi_punch_right.png"

# 3. DUCK / EVADE (Nawenawa)
Extract-Move "DUCK / EVADE" 535 735 100 372 "shinobi_duck.png"

# 4. KICK (Kik eka gahnawa)
Extract-Move "KICK" 740 1000 40 395 "shinobi_kick.png"

$bmp.Dispose()
