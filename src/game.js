import { CONFIG } from './config.js';
import { storage } from './storage.js';
import { Camera } from './camera.js';
import { ParticleSystem } from './particles.js';
import { Player } from './player.js';
import { Level } from './level.js';
import { Renderer } from './renderer.js';
import { InputManager } from './input.js';

export const GAME_STATE = {
  START: 'START',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER'
};

export class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new Renderer(this.canvas);
    this.input = new InputManager(this.canvas);
    this.camera = new Camera();
    this.particles = new ParticleSystem();
    this.player = new Player(this.particles);
    this.level = new Level();

    this.state = GAME_STATE.START;
    this.lastTime = 0;
    this.score = 0;
    this.highScore = storage.getHighScore();

    // DOM UI elements
    this.currentScoreEl = document.getElementById('current-score');
    this.bestScoreEl = document.getElementById('best-score');
    this.startPromptEl = document.getElementById('start-prompt');

    this.updateUI();
    this.resetGame();

    // Bind loop
    this.loop = this.loop.bind(this);
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  resetGame() {
    this.particles.reset();
    this.level.reset();

    // Place player attached to starting left wall
    const startX = CONFIG.LEVEL.WALL_WIDTH + CONFIG.PLAYER.WIDTH / 2;
    const startY = 100;
    this.player.reset(startX, startY);
    this.player.state = 'ON_WALL_LEFT';

    // Camera initial position centered around player
    this.camera.updateViewport(CONFIG.VIRTUAL_WIDTH, this.renderer.currentVirtualHeight);
    this.camera.reset(startY);

    this.score = 0;
    this.state = GAME_STATE.START;

    if (this.startPromptEl) {
      this.startPromptEl.classList.remove('hidden');
    }
    this.updateUI();
  }

  restartRun() {
    // Instant restart on falling off screen or manual reset
    this.particles.reset();
    this.level.reset();

    const startX = CONFIG.LEVEL.WALL_WIDTH + CONFIG.PLAYER.WIDTH / 2;
    const startY = 100;
    this.player.reset(startX, startY);
    this.player.state = 'ON_WALL_LEFT';
    this.camera.reset(startY);

    this.score = 0;
    this.state = GAME_STATE.PLAYING;
    this.updateUI();
  }

  loop(currentTime) {
    // Calculate dt in seconds
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Protection against tab switching or frame drops (clamp dt at 0.05s / 20fps equivalent)
    dt = Math.min(dt, 0.05);

    // Update viewport height if screen resized
    this.camera.updateViewport(CONFIG.VIRTUAL_WIDTH, this.renderer.currentVirtualHeight);

    // Check manual reset request from UI button
    if (this.input.consumeResetRequest()) {
      this.resetGame();
    }

    // Main logic update
    this.update(dt);

    // Render frame
    this.renderer.render(this);

    // Flush input frame state
    this.input.postUpdate();

    requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.input.update(dt);

    switch (this.state) {
      case GAME_STATE.START:
        if (this.input.justPressed || this.input.justReleased) {
          this.state = GAME_STATE.PLAYING;
          if (this.startPromptEl) {
            this.startPromptEl.classList.add('hidden');
          }
        }
        break;

      case GAME_STATE.PLAYING:
        // Update player physics & collision
        this.player.update(dt, this.input, this.level);

        // Update camera position tracking highest altitude
        this.camera.update(this.player.y, dt);

        // Update procedural level generation & wall cleanup
        this.level.update(this.camera.y);

        // Update particles
        this.particles.update(dt);

        // Calculate score in meters (10 virtual units = 1 meter)
        const currentMeters = Math.max(0, Math.floor((100 - this.player.minY) / 10));
        if (currentMeters > this.score) {
          this.score = currentMeters;
          if (this.score > this.highScore) {
            this.highScore = this.score;
            storage.saveHighScore(this.highScore);
          }
          this.updateUI();
        }

        // Death condition: player falls below camera bottom bound
        if (this.player.y > this.camera.bottomBound) {
          this.triggerDeath();
        }
        break;
    }
  }

  triggerDeath() {
    // Save highscore and instantly restart for seamless gameplay
    storage.saveHighScore(this.score);
    this.restartRun();
  }

  updateUI() {
    if (this.currentScoreEl) {
      this.currentScoreEl.textContent = `${this.score} m`;
    }
    if (this.bestScoreEl) {
      this.bestScoreEl.textContent = `${this.highScore} m`;
    }
  }
}
