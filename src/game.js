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

    this.currentScoreEl = document.getElementById('current-score');
    this.bestScoreEl = document.getElementById('best-score');
    this.startPromptEl = document.getElementById('start-prompt');

    this.updateUI();
    this.resetGame();

    this.loop = this.loop.bind(this);
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  resetGame() {
    this.particles.reset();
    this.level.reset();

    // Spawn player safely attached to left starting wall
    const startX = CONFIG.LEVEL.WALL_WIDTH + CONFIG.PLAYER.WIDTH / 2;
    const startY = 100;
    this.player.reset(startX, startY);
    this.player.state = 'ON_WALL_LEFT';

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
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    dt = Math.min(dt, 0.05);

    this.camera.updateViewport(CONFIG.VIRTUAL_WIDTH, this.renderer.currentVirtualHeight);

    if (this.input.consumeResetRequest()) {
      this.resetGame();
    }

    this.update(dt);
    this.renderer.render(this);
    this.input.postUpdate();

    requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.input.update(dt);

    switch (this.state) {
      case GAME_STATE.START:
        // Start game on any tap, click, or space press
        if (this.input.justPressed) {
          this.state = GAME_STATE.PLAYING;
          if (this.startPromptEl) {
            this.startPromptEl.classList.add('hidden');
          }
          // Also execute immediate jump on the start tap!
          const isLeftWall = this.player.state === 'ON_WALL_LEFT';
          const isLongJump = this.input.isPressed;
          this.player.executeWallJump(isLeftWall, isLongJump);
        }
        break;

      case GAME_STATE.PLAYING:
        this.player.update(dt, this.input, this.level);
        this.camera.update(this.player.y, dt);
        this.level.update(this.camera.y);
        this.particles.update(dt);

        const currentMeters = Math.max(0, Math.floor((100 - this.player.minY) / 10));
        if (currentMeters > this.score) {
          this.score = currentMeters;
          if (this.score > this.highScore) {
            this.highScore = this.score;
            storage.saveHighScore(this.highScore);
          }
          this.updateUI();
        }

        if (this.player.y > this.camera.bottomBound) {
          this.triggerDeath();
        }
        break;
    }
  }

  triggerDeath() {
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
