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
    this.minY = y; // Lower numerical value = higher elevation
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
    // Track highest altitude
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
    this.facingLeft = isLeftWall ? false : true; // Facing away from wall
    this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
    this.isFlipping = false;

    // Wall slide behavior with initial brief stick pause
    if (this.wallStickTimer > 0) {
      this.wallStickTimer -= dt;
      this.vy = 0;
    } else {
      this.vy = Math.min(this.vy + CONFIG.PLAYER.GRAVITY * dt * 0.4, CONFIG.PLAYER.WALL_SLIDE_SPEED);
      const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
      this.particles.emitWallSlideDust(contactX, this.y, isLeftWall ? -1 : 1);
    }

    // Check jump execution: release of hold or max charge reached
    const isChargeComplete = input.holdTime >= CONFIG.PLAYER.MAX_CHARGE_TIME;
    if (input.justReleased || (input.isPressed && isChargeComplete)) {
      this.executeWallJump(input.holdTime, isLeftWall);
    }
  }

  executeWallJump(holdDuration, isLeftWall) {
    const chargeRatio = Math.min(holdDuration / CONFIG.PLAYER.MAX_CHARGE_TIME, 1.0);
    const jumpX = CONFIG.PLAYER.MIN_JUMP_SPEED_X + (CONFIG.PLAYER.MAX_JUMP_SPEED_X - CONFIG.PLAYER.MIN_JUMP_SPEED_X) * chargeRatio;
    const jumpY = CONFIG.PLAYER.MIN_JUMP_SPEED_Y + (CONFIG.PLAYER.MAX_JUMP_SPEED_Y - CONFIG.PLAYER.MIN_JUMP_SPEED_Y) * chargeRatio;

    // Normal direction: from left wall jump right (+1), from right wall jump left (-1)
    const normalX = isLeftWall ? 1 : -1;
    this.vx = normalX * jumpX;
    this.vy = -jumpY;
    this.state = PLAYER_STATE.IN_AIR;

    // Squash & Stretch visual feedback
    this.scaleX = 0.7;
    this.scaleY = 1.35;

    // Emit particle burst
    const contactX = isLeftWall ? this.bounds.left : this.bounds.right;
    this.particles.emitWallJump(contactX, this.y, normalX);
  }

  updateInAir(dt, input) {
    // Gravity application
    this.vy = Math.min(this.vy + CONFIG.PLAYER.GRAVITY * dt, CONFIG.PLAYER.MAX_FALL_SPEED);

    // Trail particles
    this.particles.emitTrail(this.x, this.y);

    // Air flip trigger: tap while airborne with remaining flips
    if (input.justPressed && this.flipsLeft > 0) {
      this.executeAirFlip();
    }
  }

  executeAirFlip() {
    this.flipsLeft--;
    
    // Reverse or redirect horizontal velocity
    let targetDir = -Math.sign(this.vx);
    if (targetDir === 0) targetDir = this.facingLeft ? 1 : -1;

    this.vx = targetDir * CONFIG.PLAYER.FLIP_IMPULSE_X;
    this.vy = -CONFIG.PLAYER.FLIP_IMPULSE_Y;
    this.facingLeft = this.vx < 0;

    // Rotation & particles
    this.isFlipping = true;
    this.flipProgress = 0;
    this.scaleX = 1.25;
    this.scaleY = 0.75;

    this.particles.emitAirFlip(this.x, this.y);
  }

  moveAndCollide(dt, level) {
    // Move X first
    this.x += this.vx * dt;
    let collision = level.checkWallCollision(this.bounds);

    if (collision) {
      if (this.vx > 0 && collision.side === 'left') {
        // Hitting left side of a right wall
        this.x = collision.wallBounds.left - this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_RIGHT;
        this.wallStickTimer = CONFIG.PLAYER.WALL_STICK_TIME;
        this.scaleX = 0.75;
        this.scaleY = 1.25;
      } else if (this.vx < 0 && collision.side === 'right') {
        // Hitting right side of a left wall
        this.x = collision.wallBounds.right + this.width / 2;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_LEFT;
        this.wallStickTimer = CONFIG.PLAYER.WALL_STICK_TIME;
        this.scaleX = 0.75;
        this.scaleY = 1.25;
      }
    } else {
      // If was on wall but no longer touching wall, transition to IN_AIR
      if (this.state === PLAYER_STATE.ON_WALL_LEFT || this.state === PLAYER_STATE.ON_WALL_RIGHT) {
        this.state = PLAYER_STATE.IN_AIR;
      }
    }

    // Move Y
    this.y += this.vy * dt;
    collision = level.checkWallCollision(this.bounds);

    if (collision) {
      if (this.vy > 0 && collision.side === 'top') {
        // Landing on top of a platform/wall
        this.y = collision.wallBounds.top - this.height / 2;
        this.vy = 0;
        this.vx = 0;
        this.state = PLAYER_STATE.ON_WALL_LEFT; // Treat top as safe wall stick
        this.flipsLeft = CONFIG.PLAYER.MAX_FLIPS;
        this.scaleX = 1.3;
        this.scaleY = 0.7;
      } else if (this.vy < 0 && collision.side === 'bottom') {
        // Bumping ceiling
        this.y = collision.wallBounds.bottom + this.height / 2;
        this.vy = 0;
      }
    }
  }
}
