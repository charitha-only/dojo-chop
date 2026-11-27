import { GameRenderer } from './graphics/renderer.js';
import { GameEngine } from './engine/game.js';
import { UIManager } from './ui/ui-manager.js';
import { audio } from './audio.js';
import { storage } from './storage.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('c');
  const renderer = new GameRenderer(canvas);

  let uiManager;
  const game = new GameEngine(renderer, (state, extra) => {
    if (state === 'over' && extra) {
      uiManager.showGameOver(extra);
    }
  });

  uiManager = new UIManager(game);

  // Auto start render and engine loop
  game.start();

  // Handle mobile app minimize / phone call pause
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'play') {
      // Pause or mute
      if (audio.AC && audio.AC.state === 'running') {
        audio.AC.suspend();
      }
    } else if (!document.hidden) {
      if (audio.AC && audio.AC.state === 'suspended' && storage.profile.settings.sound) {
        audio.AC.resume();
      }
    }
  });

  // Register PWA Service Worker for Offline Play
  if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update();
    }).catch((err) => {
      console.log('SW registration note:', err);
    });
  }
});
