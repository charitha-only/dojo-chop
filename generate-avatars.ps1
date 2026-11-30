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
        
        # 1. Avatar (Top-Right headshot, x: 845, y: 15, w: 170, h: 170)
        $avatarCrop = [System.Drawing.Rectangle]::new(845, 15, [Math]::Min(170, $bmp.Width - 845), [Math]::Min(170, $bmp.Height - 15))
        $avatarBmp = $bmp.Clone($avatarCrop, $bmp.PixelFormat)
        $avatarPath = "assets/avatars/$($char.id).png"
        $avatarBmp.Save($avatarPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $avatarBmp.Dispose()

        # 2. Card Body (Front pose, x: 25, y: 25, w: 260, h: 520)
        $bodyCrop = [System.Drawing.Rectangle]::new(25, 25, [Math]::Min(260, $bmp.Width - 25), [Math]::Min(520, $bmp.Height - 25))
        $bodyBmp = $bmp.Clone($bodyCrop, $bmp.PixelFormat)
        $cardPath = "assets/avatars/$($char.id)_body.png"
        $bodyBmp.Save($cardPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $bodyBmp.Dispose()

        $bmp.Dispose()
        Write-Output "Generated avatar and body card for $($char.id)"
    }
}
