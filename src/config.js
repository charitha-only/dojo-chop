export const CONFIG = {
  CANVAS: {
    W: 360,
    H: 640,
    GY: 540,
    SH: 56,
    TX: 180,
    TW: 56,
    FONT: "'Trebuchet MS', 'Segoe UI', Arial, sans-serif"
  },
  
  SKINS: [
    {
      id: 'crimson_shinobi',
      name: 'Crimson Shinobi',
      title: 'Leaf Shadow Blade',
      desc: 'Spiky-haired rogue ninja with a flowing crimson scarf, headband, and back katana.',
      price: 0,
      element: 'crimson',
      elementName: 'Flame / Leaf',
      avatar: 'assets/avatars/crimson_shinobi.png',
      body: 'assets/avatars/crimson_shinobi_body.png',
      sideSprite: 'assets/characters_side/crimson_shinobi.png',
      colors: { aura: '#ff4d6d', spark: '#ffd23f', text: '#ff4d6d' },
      icon: '🥷'
    },
    {
      id: 'frost_kunoichi',
      name: 'Frost Kunoichi',
      title: 'Ice Lotus Assassin',
      desc: 'Yuki-clan master wielding crystalline ice kunai with freezing blizzard kicks.',
      price: 150,
      element: 'frost',
      elementName: 'Glacial Ice',
      avatar: 'assets/avatars/frost_kunoichi.png',
      body: 'assets/avatars/frost_kunoichi_body.png',
      sideSprite: 'assets/characters_side/frost_kunoichi.png',
      colors: { aura: '#00f5d4', spark: '#a2d2ff', text: '#00f5d4' },
      icon: '❄️'
    },
    {
      id: 'lightning_shinobi',
      name: 'Raikage Lightning',
      title: 'Thunder God Blade',
      desc: 'Golden-haired warrior cloaked in high-voltage plasma sparks and thunder kicks.',
      price: 200,
      element: 'lightning',
      elementName: 'Thunder Sparks',
      avatar: 'assets/avatars/lightning_shinobi.png',
      body: 'assets/avatars/lightning_shinobi_body.png',
      sideSprite: 'assets/characters_side/lightning_shinobi.png',
      colors: { aura: '#ffd23f', spark: '#ffffff', text: '#ffd23f' },
      icon: '⚡'
    },
    {
      id: 'wind_shinobi',
      name: 'Forest Gale Shinobi',
      title: 'Emerald Leaf Warden',
      desc: 'Deep forest guardian with bark-reinforced gauntlets and whirling leaf cyclones.',
      price: 220,
      element: 'wind',
      elementName: 'Gale Winds',
      avatar: 'assets/avatars/wind_shinobi.png',
      body: 'assets/avatars/wind_shinobi_body.png',
      sideSprite: 'assets/characters_side/wind_shinobi.png',
      colors: { aura: '#55a630', spark: '#80b918', text: '#70e000' },
      icon: '🍃'
    },
    {
      id: 'dragon_ronin',
      name: 'White Fang Ronin',
      title: 'Dragon Scarred Master',
      desc: 'Battle-hardened veteran ronin bearing the dragon crest and lethal fist strikes.',
      price: 280,
      element: 'dragon',
      elementName: 'Dragon Fury',
      avatar: 'assets/avatars/dragon_ronin.png',
      body: 'assets/avatars/dragon_ronin_body.png',
      sideSprite: 'assets/characters_side/dragon_ronin.png',
      colors: { aura: '#e63946', spark: '#f1faee', text: '#e63946' },
      icon: '🐉'
    },
    {
      id: 'armored_samurai',
      name: 'Armored Samurai',
      title: 'Clan Blade Guardian',
      desc: 'Heavy lacquered samurai shoulder plates with twin ancestral katanas.',
      price: 300,
      element: 'steel',
      elementName: 'Cherry Steel',
      avatar: 'assets/avatars/armored_samurai.png',
      body: 'assets/avatars/armored_samurai_body.png',
      sideSprite: 'assets/characters_side/armored_samurai.png',
      colors: { aura: '#ff758f', spark: '#ffd166', text: '#ff758f' },
      icon: '🛡️'
    },
    {
      id: 'steampunk_shinobi',
      name: 'Brass Automaton',
      title: 'Clockwork Shinobi',
      desc: 'Ingenious engineer equipped with a pneumatic brass cyber-arm and furnace power.',
      price: 350,
      element: 'steam',
      elementName: 'Clockwork Steam',
      avatar: 'assets/avatars/steampunk_shinobi.png',
      body: 'assets/avatars/steampunk_shinobi_body.png',
      sideSprite: 'assets/characters_side/steampunk_shinobi.png',
      colors: { aura: '#f77f00', spark: '#fcbf49', text: '#f77f00' },
      icon: '⚙️'
    },
    {
      id: 'oni_berserker',
      name: 'Red Demon Oni',
      title: 'Hellfire Berserker',
      desc: 'Towering demon warrior with horned helm, jagged cleaver, and ferocious tiger power.',
      price: 450,
      element: 'hellfire',
      elementName: 'Demonic Hellfire',
      avatar: 'assets/avatars/oni_berserker.png',
      body: 'assets/avatars/oni_berserker_body.png',
      sideSprite: 'assets/characters_side/oni_berserker.png',
      colors: { aura: '#d90429', spark: '#ff5400', text: '#ff0054' },
      icon: '👹'
    },
    {
      id: 'cyber_shinobi',
      name: 'Cyber Neon 2099',
      title: 'Neo-Tokyo Cyber Shinobi',
      desc: 'Futuristic synthetic operative with glowing cyan circuitry and optic combat visor.',
      price: 500,
      element: 'cyber',
      elementName: 'Cyber Plasma',
      avatar: 'assets/avatars/cyber_shinobi.png',
      body: 'assets/avatars/cyber_shinobi_body.png',
      sideSprite: 'assets/characters_side/cyber_shinobi.png',
      colors: { aura: '#00f5d4', spark: '#00bbf9', text: '#00f5d4' },
      icon: '🤖'
    },
    {
      id: 'iron_master',
      name: 'Iron Master',
      title: 'Shadow Wolf Swordsman',
      desc: 'Grizzled master of the dual-blade style with spiked iron vambraces.',
      price: 520,
      element: 'iron',
      elementName: 'Wolf Fang',
      avatar: 'assets/avatars/iron_master.png',
      body: 'assets/avatars/iron_master_body.png',
      sideSprite: 'assets/characters_side/iron_master.png',
      colors: { aura: '#6c757d', spark: '#adb5bd', text: '#ced4da' },
      icon: '⚔️'
    },
    {
      id: 'shadow_rose',
      name: 'Shadow Rose',
      title: 'Crimson Rose Kunoichi',
      desc: 'Graceful yet deadly assassin flowing like black rose petals in the moonlight.',
      price: 550,
      element: 'rose',
      elementName: 'Shadow Rose',
      avatar: 'assets/avatars/shadow_rose.png',
      body: 'assets/avatars/shadow_rose_body.png',
      sideSprite: 'assets/characters_side/shadow_rose.png',
      colors: { aura: '#9b5de5', spark: '#f15bb5', text: '#f15bb5' },
      icon: '🌹'
    },
    {
      id: 'phoenix_shinobi',
      name: 'Blazing Phoenix',
      title: 'Solar Fire Empress',
      desc: 'Fiery kunoichi imbued with the sacred phoenix flame, burning tree trunks to ash.',
      price: 600,
      element: 'phoenix',
      elementName: 'Phoenix Flame',
      avatar: 'assets/avatars/phoenix_shinobi.png',
      body: 'assets/avatars/phoenix_shinobi_body.png',
      sideSprite: 'assets/characters_side/phoenix_shinobi.png',
      colors: { aura: '#ff4800', spark: '#ffb700', text: '#ff4800' },
      icon: '🔥'
    },
    {
      id: 'void_assassin',
      name: 'Cosmic Void',
      title: 'Eclipse Shadow Reaper',
      desc: 'Veiled in abyssal purple mist, warping through dimensions with crescent moon blades.',
      price: 700,
      element: 'void',
      elementName: 'Cosmic Void',
      avatar: 'assets/avatars/void_assassin.png',
      body: 'assets/avatars/void_assassin_body.png',
      sideSprite: 'assets/characters_side/void_assassin.png',
      colors: { aura: '#7209b7', spark: '#b5179e', text: '#b5179e' },
      icon: '🔮'
    },
    {
      id: 'imperial_dragon',
      name: 'Imperial Dynasty Guard',
      title: 'Celestial Dragon Master',
      desc: 'Master of ancient Wuxia Gong Bu stances wielding the celestial dragon spirit.',
      price: 750,
      element: 'celestial',
      elementName: 'Celestial Dragon',
      avatar: 'assets/avatars/imperial_dragon.png',
      body: 'assets/avatars/imperial_dragon_body.png',
      sideSprite: 'assets/characters_side/imperial_dragon.png',
      colors: { aura: '#d4af37', spark: '#f3c68f', text: '#ffd700' },
      icon: '🐲'
    }
  ],

  MAPS: [
    {
      id: 'shrine',
      name: 'Torii Shrine',
      desc: 'The ancestral sacred dojo under golden skies.',
      price: 0,
      palette: [
        [0, '#5db4f0', '#bfe6ff'],
        [40, '#f08a4b', '#ffd27a'],
        [80, '#c4457a', '#ff9a8a'],
        [120, '#6a3fa0', '#d27ab8'],
        [160, '#1a1440', '#4a3a8a']
      ],
      particles: 'leaves',
      farColor: '#a6403a',
      nearColor: '#8f2b24',
      groundColor: '#5a3b2e'
    },
    {
      id: 'bamboo_grove',
      name: 'Emerald Grove',
      desc: 'Misty bamboo stalks lit by glowing jade fireflies.',
      price: 200,
      palette: [
        [0, '#2d6a4f', '#74c69d'],
        [40, '#1b4332', '#52b788'],
        [80, '#081c15', '#40916c'],
        [120, '#051923', '#2d6a4f'],
        [160, '#001219', '#1b4332']
      ],
      particles: 'fireflies',
      farColor: '#2d6a4f',
      nearColor: '#1b4332',
      groundColor: '#1e382b'
    },
    {
      id: 'sakura_temple',
      name: 'Sakura Sunset',
      desc: 'Romantic twilight filled with drifting cherry blossoms.',
      price: 350,
      palette: [
        [0, '#ff758f', '#ffccd5'],
        [40, '#e05780', '#ffb3c6'],
        [80, '#9a031e', '#e36414'],
        [120, '#4a0e2e', '#9b2226'],
        [160, '#1d0c1f', '#4c1130']
      ],
      particles: 'sakura',
      farColor: '#b83253',
      nearColor: '#801a35',
      groundColor: '#4d202d'
    },
    {
      id: 'inferno_dojo',
      name: 'Inferno Forge',
      desc: 'Volcanic dojo forged in molten fire and embers.',
      price: 500,
      palette: [
        [0, '#e85d04', '#faa307'],
        [40, '#dc2f02', '#f48c06'],
        [80, '#9d0208', '#d00000'],
        [120, '#370617', '#6a040f'],
        [160, '#03071e', '#370617']
      ],
      particles: 'embers',
      farColor: '#9d0208',
      nearColor: '#6a040f',
      groundColor: '#2b0908'
    }
  ],

  ACHIEVEMENTS: [
    {
      id: 'first_blood',
      title: 'First Blood',
      desc: 'Chop your very first trunk segment.',
      icon: '🗡️',
      badge: 'Novice',
      reward: 15,
      check: (stats, run) => stats.totalChops >= 1
    },
    {
      id: 'combo_15',
      title: 'Flow State',
      desc: 'Reach a 15x Combo strike.',
      icon: '⚡',
      badge: 'Swift',
      reward: 30,
      check: (stats, run) => stats.highestCombo >= 15 || run.combo >= 15
    },
    {
      id: 'combo_40',
      title: 'Dojo Fury',
      desc: 'Unleash a 40x Combo without missing a beat.',
      icon: '🔥',
      badge: 'Fury',
      reward: 75,
      check: (stats, run) => stats.highestCombo >= 40 || run.combo >= 40
    },
    {
      id: 'coin_50',
      title: 'Coin Collector',
      desc: 'Collect 50 gold coins from your chops.',
      icon: '🪙',
      badge: 'Collector',
      reward: 50,
      check: (stats, run) => stats.totalCoinsCollected >= 50
    },
    {
      id: 'coin_200',
      title: 'Treasury Raider',
      desc: 'Collect 200 total coins throughout all games.',
      icon: '💰',
      badge: 'Tycoon',
      reward: 150,
      check: (stats, run) => stats.totalCoinsCollected >= 200
    },
    {
      id: 'score_100',
      title: 'Master of Edge',
      desc: 'Score over 1,000 points in a single run.',
      icon: '🏆',
      badge: 'Elite',
      reward: 80,
      check: (stats, run) => stats.highScore >= 1000 || run.score >= 1000
    },
    {
      id: 'chops_150',
      title: 'Centurion',
      desc: 'Execute 150 chops in one breathless run.',
      icon: '🪵',
      badge: 'Centurion',
      reward: 100,
      check: (stats, run) => run.chops >= 150
    },
    {
      id: 'nightfall',
      title: 'Night Stalker',
      desc: 'Survive deep into the night sky (120+ chops in a run).',
      icon: '🌙',
      badge: 'Stalker',
      reward: 60,
      check: (stats, run) => run.chops >= 120
    },
    {
      id: 'fashion_icon',
      title: 'Fashion Samurai',
      desc: 'Unlock and own at least 3 character skins.',
      icon: '🥋',
      badge: 'Stylist',
      reward: 120,
      check: (stats) => (stats.unlockedSkins || []).length >= 3
    }
  ],

  // IAP simulation packages for future real money purchases
  COIN_PACKS: [
    { id: 'pack_small', name: 'Pouch of Coins', coins: 200, priceStr: '$0.99', badge: 'Popular' },
    { id: 'pack_medium', name: 'Chest of Gold', coins: 650, priceStr: '$2.99', badge: '+25% Extra' },
    { id: 'pack_large', name: 'Emperor Vault', coins: 1500, priceStr: '$5.99', badge: 'Best Value' }
  ]
};
