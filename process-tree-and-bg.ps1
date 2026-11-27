Add-Type -AssemblyName System.Drawing

$srcPath = Resolve-Path "assets\bg_temple_sunset.jpg"
$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$W = $bmp.Width
$H = $bmp.Height

Write-Host "Processing background and tree from: $srcPath (${W}x${H})"

# -------------------------------------------------------------
# 1. EXTRACT PLAYABLE TREE TRUNK SEGMENT & BRANCHES
# -------------------------------------------------------------
# Trunk width in image is x: 478..544 (width: 66)
# Segment with iron band is around y: 340..410 or y: 440..510
$trunkX1 = 478
$trunkX2 = 544
$trunkW = $trunkX2 - $trunkX1 + 1

# Extract clean trunk segment around y: 440..495 (has cedar wood + iron band with rivets)
$segH = 56
$segY1 = 440
$segBmp = New-Object System.Drawing.Bitmap($trunkW, $segH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

for ($x = 0; $x -lt $trunkW; $x++) {
    for ($y = 0; $y -lt $segH; $y++) {
        $p = $bmp.GetPixel($trunkX1 + $x, $segY1 + $y)
        $segBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $p.R, $p.G, $p.B))
    }
}
$segBmp.Save("assets\tree_segment.png", [System.Drawing.Imaging.ImageFormat]::Png)
$segBmp.Dispose()
Write-Host "Saved assets\tree_segment.png"

# Extract Left Branch (step ledge around x: 415..480, y: 310..345)
$lbW = 65; $lbH = 35
$leftBranchBmp = New-Object System.Drawing.Bitmap($lbW, $lbH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($x = 0; $x -lt $lbW; $x++) {
    for ($y = 0; $y -lt $lbH; $y++) {
        $p = $bmp.GetPixel(415 + $x, 310 + $y)
        # Background is sun/sky (bright orange/gold)
        $brightness = $p.R * 0.299 + $p.G * 0.587 + $p.B * 0.114
        if ($brightness -lt 95) {
            $leftBranchBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $p.R, $p.G, $p.B))
        } else {
            $leftBranchBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        }
    }
}
$leftBranchBmp.Save("assets\tree_branch_left.png", [System.Drawing.Imaging.ImageFormat]::Png)
$leftBranchBmp.Dispose()
Write-Host "Saved assets\tree_branch_left.png"

# Extract Right Branch (step ledge / branch around x: 544..605, y: 400..445)
$rbW = 65; $rbH = 45
$rightBranchBmp = New-Object System.Drawing.Bitmap($rbW, $rbH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($x = 0; $x -lt $rbW; $x++) {
    for ($y = 0; $y -lt $rbH; $y++) {
        $p = $bmp.GetPixel(544 + $x, 400 + $y)
        $brightness = $p.R * 0.299 + $p.G * 0.587 + $p.B * 0.114
        if ($brightness -lt 95) {
            $rightBranchBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $p.R, $p.G, $p.B))
        } else {
            $rightBranchBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        }
    }
}
$rightBranchBmp.Save("assets\tree_branch_right.png", [System.Drawing.Imaging.ImageFormat]::Png)
$rightBranchBmp.Dispose()
Write-Host "Saved assets\tree_branch_right.png"


# -------------------------------------------------------------
# 2. INPAINT BACKGROUND: REMOVE CENTRAL TREE TO EXPOSE SUN & SKY
# -------------------------------------------------------------
$cleanBmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)

# Trunk zone with branches is roughly x: 420..605
$inpaintX1 = 420
$inpaintX2 = 605
$inpaintWidth = $inpaintX2 - $inpaintX1

for ($y = 0; $y -lt $H; $y++) {
    # Sample clean sky/sun pixels just outside the tree on left and right
    $leftSample = $bmp.GetPixel($inpaintX1 - 1, $y)
    $rightSample = $bmp.GetPixel($inpaintX2 + 1, $y)

    for ($x = 0; $x -lt $W; $x++) {
        if ($x -lt $inpaintX1 -or $x -gt $inpaintX2) {
            # Outside tree zone: copy original pixel exactly
            $cleanBmp.SetPixel($x, $y, $bmp.GetPixel($x, $y))
        } else {
            # Inside tree zone: inpaint by smoothly interpolating left and right sky/sun
            $t = ($x - $inpaintX1) / [double]$inpaintWidth
            
            # Smooth S-curve (cosine interpolation)
            $factor = (1.0 - [Math]::Cos($t * [Math]::PI)) / 2.0

            # Calculate curved sun disc glow in the center
            # Sun center is at approx x = 512, y = 470
            $distFromSun = [Math]::Sqrt([Math]::Pow($x - 512, 2) + [Math]::Pow($y - 470, 2))
            $sunBoost = 0
            if ($distFromSun -lt 160 -and $y -gt 240) {
                # Sun disc boost to make the sun complete and round!
                $sunBoost = [int]((160 - $distFromSun) * 0.25)
            }

            $r = [Math]::Min(255, [int]($leftSample.R * (1.0 - $factor) + $rightSample.R * $factor + $sunBoost))
            $g = [Math]::Min(255, [int]($leftSample.G * (1.0 - $factor) + $rightSample.G * $factor + [int]($sunBoost * 0.85)))
            $b = [Math]::Min(255, [int]($leftSample.B * (1.0 - $factor) + $rightSample.B * $factor + [int]($sunBoost * 0.5)))

            $cleanBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($r, $g, $b))
        }
    }
}

# Save clean background image
$cleanBmp.Save("assets\bg_temple_clean.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$cleanBmp.Dispose()
$bmp.Dispose()

Write-Host "Successfully generated assets\bg_temple_clean.jpg (Tree removed!)"
