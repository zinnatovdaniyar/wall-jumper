import { CONFIG } from './config.js';

export const PLAYER_STATE = {
  IDLE: 'IDLE',
  ON_WALL_LEFT: 'ON_WALL_LEFT',
  ON_WALL_RIGHT: 'ON_WALL_RIGHT',
  IN_AIR: 'IN_AIR'
};

export class Player {
  constructor(particleSystem) {
    this.particles = particleSystem;
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.reset(0, 0);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.state = PLAYER_STATE.IDLE;
    this.facingLeft = false;
    this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
    this.wallStickTimer = 0;

    this.scaleX = 1.0;
    this.scaleY = 1.0;
    this.rotation = 0;
    this.isFlipping = false;
    this.flipProgress = 0;
    this.minY = y;
  }

  get bounds() {
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height / 2,
      bottom: this.y + this.height / 2
    };
  }

  update(dt, input, level) {
    if (this.y < this.minY) {
      this.minY = this.y;
    }

    this.scaleX += (1.0 - this.scaleX) * Math.min(CONFIG.PLAYER.SQUASH_RECOVERY * dt, 1.0);
    this.scaleY += (1.0 - this.scaleY) * Math.min(CONFIG.PLAYER.SQUASH_RECOVERY * dt, 1.0);

    switch (this.state) {
      case PLAYER_STATE.ON_WALL_LEFT:
      case PLAYER_STATE.ON_WALL_RIGHT:
        this.updateOnWall(dt, input);
        break;
      case PLAYER_STATE.IN_AIR:
      case PLAYER_STATE.IDLE:
        this.updateInAir(dt, input);
        break;
    }

    if (this.isFlipping) {
      const dir = this.facingLeft ? -1 : 1;
      this.rotation += dir * CONFIG.PLAYER.FLIP_ROTATION_SPEED * dt;
      this.flipProgress += CONFIG.PLAYER.FLIP_ROTATION_SPEED * dt;
      if (this.flipProgress >= Math.PI * 2) {
        this.isFlipping = false;
        this.rotation = 0;
        this.flipProgress = 0;
      }
    } else if (this.state === PLAYER_STATE.ON_WALL_LEFT || this.state === PLAYER_STATE.ON_WALL_RIGHT) {
      this.rotation = 0;
    }

    this.moveAndCollide(dt, level);
  }

  updateOnWall(dt, input) {
    const isLeftWall = this.state === PLAYER_STATE.ON_WALL_LEFT;
    this.facingLeft = isLeftWall ? false : true; 
    this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
    this.isFlipping = false;

    // Очень медленное, еле заметное соскальзывание вниз
    this.vy = CONFIG.PLAYER.WALL_SLIDE_SPEED;
    const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
    this.particles.emitWallSlideDust(contactX, this.y, isLeftWall ? -1 : 1);

    // Прыжок по любому тапу/нажатию (простое нажатие без ожидания отпускания)
    if (input.justPressed) {
      // Проверяем, удерживается ли палец в момент прыжка для более длинного прыжка
      const isLongJump = input.isPressed;
      this.executeWallJump(isLeftWall, isLongJump);
    }
  }

  executeWallJump(isLeftWall, isLongJump) {
    const jumpX = isLongJump ? CONFIG.PLAYER.LONG_JUMP_SPEED_X : CONFIG.PLAYER.SHORT_JUMP_SPEED_X;
    const jumpY = isLongJump ? CONFIG.PLAYER.LONG_JUMP_SPEED_Y : CONFIG.PLAYER.SHORT_JUMP_SPEED_Y;

    const normalX = isLeftWall ? 1 : -1;
    this.vx = normalX * jumpX;
    this.vy = -jumpY;
    this.state = PLAYER_STATE.IN_AIR;

    this.scaleX = 0.75;
    this.scaleY = 1.3;

    const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
    this.particles.emitWallJump(contactX, this.y, normalX);
  }

  updateInAir(dt, input) {
    this.vy = Math.min(this.vy + CONFIG.PLAYER.GRAVITY * dt, CONFIG.PLAYER.MAX_FALL_SPEED);
    this.particles.emitTrail(this.x, this.y);

    // Кувырок по тапу в воздухе
    if (input.justPressed && this.flipsLeft > 0) {
      this.executeAirFlip();
    }
  }

  executeAirFlip() {
    this.flipsLeft--;
    
    let targetDir = -Math.sign(this.vx);
    if (targetDir === 0) targetDir = this.facingLeft ? 1 : -1;

    this.vx = targetDir * CONFIG.PLAYER.FLIP_IMPULSE_X;
    this.vy = -CONFIG.PLAYER.FLIP_IMPULSE_Y;
    this.facingLeft = this.vx < 0;

    this.isFlipping = true;
    this.flipProgress = 0;
    this.scaleX = 1.2;
    this.scaleY = 0.8;

    this.particles.emitAirFlip(this.x, this.y);
  }

  moveAndCollide(dt, level) {
    this.x += this.vx * dt;
    let collision = level.checkWallCollision(this.bounds);

    if (collision) {
      if (this.vx > 0 && collision.side === 'left') {
        this.x = collision.wallBounds.left - this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_RIGHT;
        this.scaleX = 0.8;
        this.scaleY = 1.2;
      } else if (this.vx < 0 && collision.side === 'right') {
        this.x = collision.wallBounds.right + this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_LEFT;
        this.scaleX = 0.8;
        this.scaleY = 1.2;
      }
    } else {
      if (this.state === PLAYER_STATE.ON_WALL_LEFT || this.state === PLAYER_STATE.ON_WALL_RIGHT) {
        this.state = PLAYER_STATE.IN_AIR;
      }
    }

    this.y += this.vy * dt;
    collision = level.checkWallCollision(this.bounds);

    if (collision) {
      if (this.vy > 0 && collision.side === 'top') {
        this.y = collision.wallBounds.top - this.height / 2;
        this.vy = 0;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_LEFT; 
        this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
        this.scaleX = 1.2;
        this.scaleY = 0.8;
      } else if (this.vy < 0 && collision.side === 'bottom') {
        this.y = collision.wallBounds.bottom + this.height / 2;
        this.vy = 0;
      }
    }
  }
}
