import { CONFIG } from './config.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.maxY = 0; // Highest Y (lowest numerical value, since Y decreases going up)
    this.viewportWidth = CONFIG.VIRTUAL_WIDTH;
    this.viewportHeight = 800;
  }

  reset(startY = 0) {
    this.x = 0;
    this.y = startY - this.viewportHeight * CONFIG.CAMERA.TARGET_SCREEN_Y;
    this.maxY = this.y;
  }

  updateViewport(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  update(playerY, dt) {
    // In Canvas screen space: Y decreases as player goes HIGHER up.
    // Target camera Y keeps player around TARGET_SCREEN_Y (e.g. 55% from screen top)
    const targetY = playerY - this.viewportHeight * CONFIG.CAMERA.TARGET_SCREEN_Y;

    // Camera ONLY moves UP (i.e. targetY becomes smaller numerical value)
    if (targetY < this.maxY) {
      this.maxY = targetY;
    }

    // Smoothly lerp towards the highest Y achieved
    const lerpRate = CONFIG.CAMERA.SMOOTH_FACTOR * dt;
    this.y += (this.maxY - this.y) * Math.min(lerpRate, 1.0);
  }

  get bottomBound() {
    return this.y + this.viewportHeight + CONFIG.CAMERA.DEATH_BOTTOM_MARGIN;
  }

  get topBound() {
    return this.y - 100;
  }

  // World to screen Y transformation
  worldToScreenY(worldY) {
    return worldY - this.y;
  }
}
