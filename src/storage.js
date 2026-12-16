import { CONFIG } from './config.js';

class StorageManager {
  constructor() {
    this.isAvailable = this.checkAvailability();
  }

  checkAvailability() {
    try {
      const testKey = '__wall_jumper_test__';
      localStorage.setItem(testKey, '1');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('localStorage is not available:', e);
      return false;
    }
  }

  getHighScore() {
    if (!this.isAvailable) return 0;
    try {
      const val = localStorage.getItem(CONFIG.STORAGE_HIGHSCORE_KEY);
      return val ? parseInt(val, 10) || 0 : 0;
    } catch (e) {
      console.error('Failed to read highscore:', e);
      return 0;
    }
  }

  saveHighScore(score) {
    if (!this.isAvailable) return false;
    try {
      const current = this.getHighScore();
      if (score > current) {
        localStorage.setItem(CONFIG.STORAGE_HIGHSCORE_KEY, Math.floor(score).toString());
        return true; // Return true if new highscore achieved
      }
    } catch (e) {
      console.error('Failed to save highscore:', e);
    }
    return false;
  }
}

export const storage = new StorageManager();
