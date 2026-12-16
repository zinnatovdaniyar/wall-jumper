import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;

    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.virtualWidth = CONFIG.VIRTUAL_WIDTH;
    this.virtualHeight = 800;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.dpr = window.devicePixelRatio || 1;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Set canvas dimensions according to DPR
    this.canvas.width = windowWidth * this.dpr;
    this.canvas.height = windowHeight * this.dpr;

    // Calculate scale factor to map virtual resolution to screen
    this.scale = (windowWidth * this.dpr) / this.virtualWidth;
    this.virtualHeight = (windowHeight * this.dpr) / this.scale;

    // Reset transform matrix
    this.ctx.resetTransform();
    this.ctx.scale(this.scale, this.scale);
  }

  get currentVirtualHeight() {
    return this.virtualHeight;
  }

  clear() {
    // Fill background gradient
    const grad = this.ctx.createLinearGradient(0, 0, 0, this.virtualHeight);
    grad.addColorStop(0, CONFIG.COLORS.BG_TOP);
    grad.addColorStop(1, CONFIG.COLORS.BG_BOTTOM);
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.virtualWidth, this.virtualHeight);

    // Subtle vertical grid lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    this.ctx.lineWidth = 1;
    const gridStep = 45;
    for (let x = gridStep; x < this.virtualWidth; x += gridStep) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.virtualHeight);
      this.ctx.stroke();
    }
  }

  render(game) {
    this.clear();

    const camera = game.camera;
    const player = game.player;
    const level = game.level;
    const particles = game.particles;

    // 1. Render Height Background Markers
    this.renderHeightMarkers(camera);

    // 2. Render Walls
    this.renderWalls(level.walls, camera);

    // 3. Render Charge Indicator when holding jump
    if (game.input.isPressed && (player.state === 'ON_WALL_LEFT' || player.state === 'ON_WALL_RIGHT')) {
      this.renderJumpChargeArc(player, game.input.holdTime, camera);
    }

    // 4. Render Particles
    particles.draw(this.ctx, camera);

    // 5. Render Player
    this.renderPlayer(player, camera);
  }

  renderHeightMarkers(camera) {
    const step = 200; // Meters marker every 200 virtual units
    const startY = Math.floor(camera.y / step) * step;
    const endY = startY + this.virtualHeight + step;

    this.ctx.save();
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.font = '700 12px system-ui, sans-serif';
    this.ctx.textAlign = 'center';

    for (let y = startY; y < endY; y += step) {
      if (y > 100) continue; // Don't draw height markers below ground start
      const screenY = camera.worldToScreenY(y);
      const meters = Math.floor(-y / 10);

      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      this.ctx.beginPath();
      this.ctx.setLineDash([4, 8]);
      this.ctx.moveTo(0, screenY);
      this.ctx.lineTo(this.virtualWidth, screenY);
      this.ctx.stroke();

      this.ctx.fillText(`${meters}m`, this.virtualWidth / 2, screenY - 4);
    }
    this.ctx.restore();
  }

  renderWalls(walls, camera) {
    this.ctx.save();
    for (let i = 0; i < walls.length; i++) {
      const wall = walls[i];
      const screenY = camera.worldToScreenY(wall.y);

      // Skip walls off screen
      if (screenY + wall.height < -50 || screenY > this.virtualHeight + 50) continue;

      // Draw Wall Body
      this.ctx.fillStyle = CONFIG.COLORS.WALL_FILL;
      this.ctx.strokeStyle = CONFIG.COLORS.WALL_STROKE;
      this.ctx.lineWidth = 3;

      this.ctx.beginPath();
      this.ctx.roundRect(wall.x, screenY, wall.width, wall.height, 8);
      this.ctx.fill();
      this.ctx.stroke();

      // Inner Highlight Line along active edge
      this.ctx.strokeStyle = CONFIG.COLORS.WALL_INNER_LINE;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      if (wall.side === 'left') {
        // Highlight on right face
        this.ctx.moveTo(wall.x + wall.width - 2, screenY + 4);
        this.ctx.lineTo(wall.x + wall.width - 2, screenY + wall.height - 4);
      } else {
        // Highlight on left face
        this.ctx.moveTo(wall.x + 2, screenY + 4);
        this.ctx.lineTo(wall.x + 2, screenY + wall.height - 4);
      }
      this.ctx.stroke();
    }
    this.ctx.restore();
  }

  renderJumpChargeArc(player, holdTime, camera) {
    const chargeRatio = Math.min(holdDurationToRatio(holdTime), 1.0);
    const screenY = camera.worldToScreenY(player.y);

    this.ctx.save();
    this.ctx.strokeStyle = CONFIG.COLORS.FLIP_INDICATOR;
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.arc(player.x, screenY, player.width * 0.9, -Math.PI / 2, -Math.PI / 2 + chargeRatio * Math.PI * 2);
    this.ctx.stroke();
    this.ctx.restore();

    function holdDurationToRatio(t) {
      return t / CONFIG.PLAYER.MAX_CHARGE_TIME;
    }
  }

  renderPlayer(player, camera) {
    const screenY = camera.worldToScreenY(player.y);

    this.ctx.save();
    this.ctx.translate(player.x, screenY);
    this.ctx.rotate(player.rotation);
    this.ctx.scale(player.scaleX, player.scaleY);

    const halfW = player.width / 2;
    const halfH = player.height / 2;

    // Glowing aura behind player
    this.ctx.shadowColor = CONFIG.COLORS.PLAYER_GLOW;
    this.ctx.shadowBlur = 12;

    // Body Gradient Fill
    const bodyGrad = this.ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
    bodyGrad.addColorStop(0, CONFIG.COLORS.PLAYER_PRIMARY);
    bodyGrad.addColorStop(1, CONFIG.COLORS.PLAYER_SECONDARY);

    this.ctx.fillStyle = bodyGrad;
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2.5;

    this.ctx.beginPath();
    this.ctx.roundRect(-halfW, -halfH, player.width, player.height, CONFIG.PLAYER.CORNER_RADIUS);
    this.ctx.fill();
    this.ctx.stroke();

    // Reset shadow blur for crisp eye rendering
    this.ctx.shadowBlur = 0;

    // Visor / Band
    this.ctx.fillStyle = '#101424';
    this.ctx.fillRect(-halfW + 3, -halfH + 8, player.width - 6, 9);

    // Glowing Eye pointing in facing direction
    const eyeOffsetX = player.facingLeft ? -4 : 4;
    this.ctx.fillStyle = CONFIG.COLORS.PLAYER_EYE;
    this.ctx.beginPath();
    this.ctx.arc(eyeOffsetX, -halfH + 12.5, 3.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(eyeOffsetX + (player.facingLeft ? -1 : 1), -halfH + 12.5, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    // Air Flip Availability Badge / Indicator Orb over head
    if (player.flipsLeft > 0) {
      this.ctx.fillStyle = CONFIG.COLORS.FLIP_INDICATOR;
      this.ctx.shadowColor = CONFIG.COLORS.FLIP_INDICATOR;
      this.ctx.shadowBlur = 8;
      this.ctx.beginPath();
      this.ctx.arc(0, -halfH - 10, 4.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }
}
