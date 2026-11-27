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
      price: 0, // Unlocked as special featured character!
      colors: {
        robe: '#242938',
        belt: '#a72633',
        scarf: '#b52424',
        accent: '#1e2230',
        blade: '#e8e8e8',
        glow: '#ff4d6d'
      },
      icon: '🥷'
    },
    {
      id: 'ronin',
      name: 'Classic Ronin',
      title: 'Wandering Swordsman',
      desc: 'Traditional crimson gi with a sharp iron katana.',
      price: 0,
      colors: {
        robe: '#d62f2f',
        belt: '#ffffff',
        accent: '#b52424',
        blade: '#e0e0e0',
        glow: '#ff4d4d'
      },
      icon: '🥋'
    },
    {
      id: 'shadow_ninja',
      name: 'Shadow Ninja',
      title: 'Silent Assassin',
      desc: 'Jet black shinobi garb with twin obsidian kunai.',
      price: 150,
      colors: {
        robe: '#1c1b24',
        belt: '#9b5de5',
        accent: '#5a189a',
        blade: '#7b2cbf',
        glow: '#c77dff'
      },
      icon: '🥷'
    },
    {
      id: 'sakura_monk',
      name: 'Sakura Monk',
      title: 'Zen Wanderer',
      desc: 'Graceful white and cherry robes blessed by sacred spirits.',
      price: 250,
      colors: {
        robe: '#f8edeb',
        belt: '#ff758f',
        accent: '#ff4d6d',
        blade: '#ffb3c1',
        glow: '#ff85a1'
      },
      icon: '🌸'
    },
    {
      id: 'golden_shogun',
      name: 'Golden Shogun',
      title: 'Warlord of the Sun',
      desc: 'Ornate gold-lacquered armor wielded by legendary lords.',
      price: 400,
      colors: {
        robe: '#ffd23f',
        belt: '#3a2e39',
        accent: '#ffb703',
        blade: '#ffe49e',
        glow: '#ffea00'
      },
      icon: '👑'
    },
    {
      id: 'cyber_blade',
      name: 'Cyber Blade',
      title: 'Neon Ronin 2099',
      desc: 'High-tech cybernetic chassis with a plasma edge.',
      price: 600,
      colors: {
        robe: '#00f5d4',
        belt: '#7b2cbf',
        accent: '#00bbf9',
        blade: '#00f5d4',
        glow: '#70e000'
      },
      icon: '⚡'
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
