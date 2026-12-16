import { CONFIG } from './config.js';

class Particle {
  constructor(x, y, vx, vy, radius, color, lifetime, shape = 'circle', rotation = 0, vRot = 0) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.maxRadius = radius;
    this.color = color;
    this.lifetime = lifetime;
    this.maxLifetime = lifetime;
    this.shape = shape;
    this.rotation = rotation;
    this.vRot = vRot;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.vRot * dt;
    this.lifetime -= dt;
    this.radius = this.maxRadius * Math.max(0, this.lifetime / this.maxLifetime);
  }

  draw(ctx, camera) {
    if (this.lifetime <= 0) return;
    const screenY = camera.worldToScreenY(this.y);
    const alpha = Math.max(0, this.lifetime / this.maxLifetime);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.translate(this.x, screenY);
    ctx.rotate(this.rotation);

    if (this.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === 'spark') {
      ctx.fillRect(-this.radius, -this.radius * 0.3, this.radius * 2.5, this.radius * 0.6);
    } else if (this.shape === 'ring') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  reset() {
    this.particles = [];
  }

  emitWallJump(x, y, normalX) {
    // Burst of particles when jumping off wall
    for (let i = 0; i < 12; i++) {
      const angle = (normalX > 0 ? -Math.PI / 4 : (-Math.PI * 3) / 4) + (Math.random() - 0.5) * 1.2;
      const speed = 150 + Math.random() * 350;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 100;
      const radius = 3 + Math.random() * 4;
      const lifetime = 0.25 + Math.random() * 0.25;
      const color = Math.random() > 0.4 ? CONFIG.COLORS.PARTICLE_JUMP : '#ffffff';
      this.particles.push(new Particle(x, y, vx, vy, radius, color, lifetime, 'spark', angle, (Math.random() - 0.5) * 10));
    }
  }

  emitWallSlideDust(x, y, normalX) {
    if (Math.random() > 0.4) return;
    const vx = normalX * (20 + Math.random() * 40);
    const vy = -30 - Math.random() * 50;
    const radius = 2 + Math.random() * 3;
    const lifetime = 0.2 + Math.random() * 0.2;
    this.particles.push(new Particle(x, y, vx, vy, radius, CONFIG.COLORS.PARTICLE_DUST, lifetime, 'circle'));
  }

  emitAirFlip(x, y) {
    // Ring expansion & spark burst for air flip
    this.particles.push(new Particle(x, y, 0, 0, 16, CONFIG.COLORS.FLIP_INDICATOR, 0.3, 'ring'));
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const speed = 200 + Math.random() * 250;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const radius = 3 + Math.random() * 4;
      const lifetime = 0.3 + Math.random() * 0.2;
      this.particles.push(new Particle(x, y, vx, vy, radius, CONFIG.COLORS.PARTICLE_FLIP, lifetime, 'circle'));
    }
  }

  emitTrail(x, y) {
    if (Math.random() > 0.6) return;
    const radius = 2 + Math.random() * 3;
    const lifetime = 0.15 + Math.random() * 0.15;
    this.particles.push(new Particle(x, y, 0, 0, radius, CONFIG.COLORS.PLAYER_PRIMARY, lifetime, 'circle'));
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(dt);
      if (p.lifetime <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx, camera) {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].draw(ctx, camera);
    }
  }
}
