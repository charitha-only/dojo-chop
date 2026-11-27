# 🥋 DOJO CHOP — Martial Arcade (Web & Android)

A high-performance, modular arcade game built with **HTML5 Canvas 2D**, **Web Audio API synthesis**, **PWA offline support**, and ready for **Android native APK packaging via Capacitor**.

---

## ✨ Features Implemented

### 1. ⚔️ Enhanced Gameplay & Mechanics
- **Dynamic Chopping Action:** Fast-paced left/right action with collision detection and tree branch randomization.
- **Combo & Fury System:** Fast chopping builds up a combo multiplier (up to 3X points) with dynamic on-screen popups and pitch-shifting chimes.
- **2X Coin Drops & Speed Rush:** Collect gold coins (+3 coins) from tree segments to trigger double score speed for 8 seconds.
- **Haptic Vibration:** Built-in mobile vibration patterns for chop impact, coin collection, combo streaks, and defeat.

### 2. 🥋 Dojo Shop (In-Game Economy)
- **Character Skins:**
  - `Classic Ronin`: Traditional crimson gi with an iron katana (Starter).
  - `Shadow Ninja`: Stealth dark garb with twin obsidian kunai.
  - `Sakura Monk`: Graceful white and pink robes with sacred flower petals.
  - `Golden Shogun`: Imperial gold armor with dragon crest horns.
  - `Cyber Blade`: Neon cyan/magenta futuristic cybernetic chassis with plasma blade.
- **Environment Maps / Arenas:**
  - `Torii Shrine`: Ancestral sacred dojo under golden skies.
  - `Emerald Grove`: Misty bamboo forest with floating jade fireflies.
  - `Sakura Sunset`: Romantic twilight with drifting pink cherry blossom petals.
  - `Inferno Forge`: Volcanic dojo filled with molten embers and obsidian tree.
- **Coin Packs:** Simulated In-App Purchase packages ready to bridge with Google Play In-App Billing or Stripe.

### 3. 🏆 Global Leaderboard & Rankings
- **Rank Lists by Category:**
  - 🏆 **High Score** (Global high scores)
  - 🪙 **Top Collectors** (Total gold coins collected)
  - ⚡ **Max Combo** (Highest combo streaks)
- **Offline / Online Pluggable Architecture:**
  - Comes pre-populated with simulated samurai opponents and dynamically places the player in their rank.
  - Ready to connect to **Firebase**, **Supabase**, or a **REST API** simply by setting `leaderboard.apiEndpoint`.

### 4. 🎖️ Badges & Achievements
- Integrated achievement tracking system that monitors runs in real time:
  - *First Blood*, *Flow State*, *Dojo Fury*, *Coin Collector*, *Treasury Raider*, *Master of Edge*, *Centurion*, *Night Stalker*, *Fashion Samurai*.
- Real-time toast notifications when achievements unlock.
- Claimable coin rewards in the Achievements screen.

### 5. 📱 Web + Android Ready
- **PWA (Progressive Web App):** Includes `manifest.json`, high-resolution icons (`icon-192.png`, `icon-512.png`), and `sw.js` (Service Worker) for 100% offline play and home screen installation.
- **Capacitor Configuration:** Includes `capacitor.config.json` configured for Android APK compilation.
- **Notch Safe & Responsive:** Responsive 9:16 layout adapting automatically from mobile phones to desktop displays.

---

## 🚀 How to Run and Test

### 1. Web Local Test
You can run a local server using Node.js:
```bash
npm start
```
Then open `http://localhost:3000` in your web browser or mobile browser.

### 2. Android PWA (Quickest Mobile Install)
1. Open the game URL in **Chrome** or your Android browser.
2. Tap the browser menu (`⋮`) -> **"Install App"** or **"Add to Home screen"**.
3. The game will install as a standalone full-screen mobile app with offline support.

### 3. Native Android APK (Google Play / Android Studio)
To compile a native `.apk` or `.aab`:
```bash
# 1. Install Capacitor and add Android platform
npm run android:setup

# 2. Sync web assets into Android project
npm run android:sync

# 3. Open in Android Studio to build APK or run on phone/emulator
npm run android:open
```

---

## 🌐 Connecting to an Online Database (Firebase / Supabase / REST)

The game's data layer is completely abstracted:
1. **Leaderboard (`src/services/leaderboard.js`):**
   ```js
   leaderboard.apiEndpoint = 'https://your-api.com/api';
   ```
2. **Player Profile & Cloud Save (`src/storage.js`):**
   ```js
   await storage.syncOnline('https://your-api.com/api/sync', userAuthToken);
   ```

---

## 📁 Project Structure

```
GAme/
├── assets/                  # High-res PWA & Android app icons
├── css/
│   └── style.css            # Glassmorphism UI, modals, notch support
├── src/
│   ├── config.js            # Skins, Maps, Achievements & Game Constants
│   ├── storage.js           # LocalStorage profile & cloud sync interface
│   ├── audio.js             # Synthesizer audio engine (Web Audio API)
│   ├── haptics.js           # Mobile vibration manager
│   ├── services/
│   │   ├── economy.js       # Skin & map purchasing logic
│   │   ├── leaderboard.js   # Rank lists & score submission
│   │   └── achievements.js  # Badge conditions & reward claims
│   ├── graphics/
│   │   ├── renderer.js      # Canvas render pipeline (skybox, weather, trees)
│   │   └── skins.js         # Character skin drawing (Katana, robes, effects)
│   ├── engine/
│   │   └── game.js          # Main game loop, combo & fury, input handling
│   ├── ui/
│   │   └── ui-manager.js    # Modals (Shop, Leaderboard, Badges, Settings)
│   └── main.js              # Application entry point
├── capacitor.config.json    # Android Capacitor app configuration
├── manifest.json            # PWA Web App manifest
├── sw.js                    # Offline service worker
├── index.html               # Main game container & UI overlays
└── package.json             # NPM scripts
```
