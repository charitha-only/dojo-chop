Add-Type -AssemblyName System.Drawing

$characters = @(
    @{ id = "crimson_shinobi"; file = "assets/shinobi_sheet.jpg" },
    @{ id = "frost_kunoichi"; file = "assets/characters/frost_kunoichi.jpg" },
    @{ id = "lightning_shinobi"; file = "assets/characters/lightning_shinobi.jpg" },
    @{ id = "wind_shinobi"; file = "assets/characters/wind_shinobi.jpg" },
    @{ id = "dragon_ronin"; file = "assets/characters/dragon_ronin.jpg" },
    @{ id = "armored_samurai"; file = "assets/characters/armored_samurai.jpg" },
    @{ id = "steampunk_shinobi"; file = "assets/characters/steampunk_shinobi.jpg" },
    @{ id = "oni_berserker"; file = "assets/characters/oni_berserker.jpg" },
    @{ id = "cyber_shinobi"; file = "assets/characters/cyber_shinobi.jpg" },
    @{ id = "iron_master"; file = "assets/characters/iron_master.jpg" },
    @{ id = "shadow_rose"; file = "assets/characters/shadow_rose.jpg" },
    @{ id = "phoenix_shinobi"; file = "assets/characters/phoenix_shinobi.jpg" },
    @{ id = "void_assassin"; file = "assets/characters/void_assassin.jpg" },
    @{ id = "imperial_dragon"; file = "assets/characters/imperial_dragon.jpg" }
)

foreach ($char in $characters) {
    if (Test-Path $char.file) {
        $bmp = [System.Drawing.Bitmap]::FromFile($char.file)

        # Side Pose: x: 290, y: 35, w: 180, h: 510
        $cropRect = [System.Drawing.Rectangle]::new(290, 35, [Math]::Min(180, $bmp.Width - 290), [Math]::Min(510, $bmp.Height - 35))
        $cropped = $bmp.Clone($cropRect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

        # Make light background transparent (threshold sampling)
        $bgR = 0; $bgG = 0; $bgB = 0
        for ($sampleY = 0; $sampleY -lt 10; $sampleY++) {
            $px = $cropped.GetPixel(5, $sampleY)
            $bgR += $px.R; $bgG += $px.G; $bgB += $px.B
        }
        $bgR = [int]($bgR / 10); $bgG = [int]($bgG / 10); $bgB = [int]($bgB / 10)

        for ($y = 0; $y -lt $cropped.Height; $y++) {
            for ($x = 0; $x -lt $cropped.Width; $x++) {
                $p = $cropped.GetPixel($x, $y)
                $diff = [Math]::Abs($p.R - $bgR) + [Math]::Abs($p.G - $bgG) + [Math]::Abs($p.B - $bgB)
                # If close to background color or very bright off-white
                if ($diff -lt 55 -or ($p.R -gt 240 -and $p.G -gt 240 -and $p.B -gt 240)) {
                    $cropped.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
                }
            }
        }

        $outPath = "assets/characters_side/$($char.id).png"
        $cropped.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $cropped.Dispose()
        $bmp.Dispose()
        Write-Output "Extracted transparent side sprite for $($char.id)"
    }
}
