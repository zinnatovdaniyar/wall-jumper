import { CONFIG } from './config.js';

export const PLAYER_STATE = {
  IDLE: 'IDLE',
  ON_WALL_LEFT: 'ON_WALL_LEFT',   // Attached to wall on player's left (facing right)
  ON_WALL_RIGHT: 'ON_WALL_RIGHT', // Attached to wall on player's right (facing left)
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
    
    // Wall stick timer
    this.wallStickTimer = 0;

    // Visual squash / stretch / rotation
    this.scaleX = 1.0;
    this.scaleY = 1.0;
    this.rotation = 0;
    this.isFlipping = false;
    this.flipProgress = 0;

    // Maximum height record during run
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

    // Recover squash & stretch to 1.0 scale
    this.scaleX += (1.0 - this.scaleX) * Math.min(CONFIG.PLAYER.SQUASH_RECOVERY * dt, 1.0);
    this.scaleY += (1.0 - this.scaleY) * Math.min(CONFIG.PLAYER.SQUASH_RECOVERY * dt, 1.0);

    // State Machine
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

    // Handle mid-air flip visual rotation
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

    // Apply movement & collisions
    this.moveAndCollide(dt, level);
  }

  updateOnWall(dt, input) {
    const isLeftWall = this.state === PLAYER_STATE.ON_WALL_LEFT;
    this.facingLeft = isLeftWall ? false : true; 
    this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
    this.isFlipping = false;

    // Very slow, barely noticeable slide down wall as requested ("едва заметно соскальзывать")
    if (this.wallStickTimer > 0) {
      this.wallStickTimer -= dt;
      this.vy = 0;
    } else {
      this.vy = CONFIG.PLAYER.WALL_SLIDE_SPEED;
      const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
      this.particles.emitWallSlideDust(contactX, this.y, isLeftWall ? -1 : 1);
    }

    // Jump triggers immediately on press (or tap), holding adds gentle extra height smoothly
    if (input.justPressed) {
      this.executeWallJump(isLeftWall, false);
    }
  }

  executeWallJump(isLeftWall, isHeldBoost) {
    const jumpX = CONFIG.PLAYER.JUMP_SPEED_X;
    let jumpY = CONFIG.PLAYER.JUMP_SPEED_Y;

    // If screen is being held down, add smooth gentle boost
    if (isHeldBoost) {
      jumpY += CONFIG.PLAYER.HOLD_BOOST_Y;
    }

    const normalX = isLeftWall ? 1 : -1;
    this.vx = normalX * jumpX;
    this.vy = -jumpY;
    this.state = PLAYER_STATE.IN_AIR;

    // Squash & Stretch visual feedback
    this.scaleX = 0.75;
    this.scaleY = 1.3;

    // Emit particle burst
    const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
    this.particles.emitWallJump(contactX, this.y, normalX);
  }

  updateInAir(dt, input) {
    // Gravity application
    this.vy = Math.min(this.vy + CONFIG.PLAYER.GRAVITY * dt, CONFIG.PLAYER.MAX_FALL_SPEED);

    // Trail particles
    this.particles.emitTrail(this.x, this.y);

    // If holding down screen while in air, apply a subtle floating/extended glide or additional lift up to max charge time
    if (input.isPressed && input.holdTime < CONFIG.PLAYER.MAX_CHARGE_TIME && this.vy > -200) {
      this.vy -= CONFIG.PLAYER.GRAVITY * 0.4 * dt;
    }

    // Air flip: single tap in mid-air performs flip/backflip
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
    // Move X first
    this.x += this.vx * dt;
    let collision = level.checkWallCollision(this.bounds);

    if (collision) {
      if (this.vx > 0 && collision.side === 'left') {
        this.x = collision.wallBounds.left - this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_RIGHT;
        this.wallStickTimer = CONFIG.PLAYER.WALL_STICK_TIME;
        this.scaleX = 0.8;
        this.scaleY = 1.2;
      } else if (this.vx < 0 && collision.side === 'right') {
        this.x = collision.wallBounds.right + this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_LEFT;
        this.wallStickTimer = CONFIG.PLAYER.WALL_STICK_TIME;
        this.scaleX = 0.8;
        this.scaleY = 1.2;
      }
    } else {
      if (this.state === PLAYER_STATE.ON_WALL_LEFT || this.state === PLAYER_STATE.ON_WALL_RIGHT) {
        this.state = PLAYER_STATE.IN_AIR;
      }
    }

    // Move Y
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
