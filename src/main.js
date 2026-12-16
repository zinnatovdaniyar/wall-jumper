import { Game } from './game.js';

// Initialize Game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.start();

  // Register Service Worker for offline PWA support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then((reg) => {
          console.log('ServiceWorker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('ServiceWorker registration failed:', err);
        });
    });
  }
});
