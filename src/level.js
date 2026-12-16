import { CONFIG } from './config.js';

export class Wall {
  constructor(x, y, width, height, side) {
    this.x = x;           // Left x coordinate
    this.y = y;           // Top y coordinate
    this.width = width;
    this.height = height;
    this.side = side;     // 'left' or 'right'
  }

  get bounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height
    };
  }
}

export class Level {
  constructor() {
    this.walls = [];
    this.highestGeneratedY = 0;
    this.virtualWidth = CONFIG.VIRTUAL_WIDTH;
  }

  reset() {
    this.walls = [];
    this.highestGeneratedY = 0;
    this.buildInitialWalls();
  }

  buildInitialWalls() {
    const wallW = CONFIG.LEVEL.WALL_WIDTH;

    // Base left wall starting at y = 300 down to y = -200
    const startLeftWall = new Wall(0, -100, wallW, 600, 'left');
    // Base right wall starting at y = 300 down to y = -200 with gap
    const startRightWall = new Wall(this.virtualWidth - wallW, -100, wallW, 600, 'right');

    this.walls.push(startLeftWall, startRightWall);
    this.highestGeneratedY = -100;

    // Generate upcoming walls up to initial buffer height
    this.generateAhead(-1800);
  }

  update(cameraY) {
    // Generate walls ahead of camera top
    const generateTargetY = cameraY - CONFIG.LEVEL.GENERATE_AHEAD;
    if (this.highestGeneratedY > generateTargetY) {
      this.generateAhead(generateTargetY);
    }

    // Despawn walls far below camera bottom
    const despawnThresholdY = cameraY + 900 + CONFIG.LEVEL.DESPAWN_BEHIND;
    this.walls = this.walls.filter(wall => wall.bounds.top < despawnThresholdY);
  }

  generateAhead(targetY) {
    const wallW = CONFIG.LEVEL.WALL_WIDTH;
    let currentY = this.highestGeneratedY;

    // Alternating wall side sequence generator
    let lastSide = Math.random() > 0.5 ? 'left' : 'right';

    while (currentY > targetY) {
      const stepY = CONFIG.LEVEL.VERTICAL_STEP_MIN + Math.random() * (CONFIG.LEVEL.VERTICAL_STEP_MAX - CONFIG.LEVEL.VERTICAL_STEP_MIN);
      currentY -= stepY;

      const wallHeight = CONFIG.LEVEL.MIN_WALL_HEIGHT + Math.random() * (CONFIG.LEVEL.MAX_WALL_HEIGHT - CONFIG.LEVEL.MIN_WALL_HEIGHT);
      
      // Determine gap and position
      const side = Math.random() > 0.3 ? (lastSide === 'left' ? 'right' : 'left') : lastSide;
      lastSide = side;

      let wallX = 0;
      let width = wallW;

      if (side === 'left') {
        // Wall on left side
        wallX = 0;
        // Optionally make wall slightly wider or offset into screen
        width = wallW + Math.floor(Math.random() * 20);
      } else {
        // Wall on right side
        const extraWidth = Math.floor(Math.random() * 20);
        width = wallW + extraWidth;
        wallX = this.virtualWidth - width;
      }

      this.walls.push(new Wall(wallX, currentY - wallHeight, width, wallHeight, side));

      // Occasional double wall section (both left and right walls placed at reachable gap)
      if (Math.random() > 0.65) {
        const oppSide = side === 'left' ? 'right' : 'left';
        const oppWidth = wallW + Math.floor(Math.random() * 15);
        const oppX = oppSide === 'left' ? 0 : this.virtualWidth - oppWidth;
        const oppY = currentY - wallHeight + (Math.random() - 0.5) * 40;
        this.walls.push(new Wall(oppX, oppY, oppWidth, wallHeight * 0.9, oppSide));
      }

      this.highestGeneratedY = currentY - wallHeight;
    }
  }

  checkWallCollision(playerBounds) {
    for (let i = 0; i < this.walls.length; i++) {
      const wall = this.walls[i];
      const wb = wall.bounds;

      // AABB overlap check
      if (
        playerBounds.right > wb.left &&
        playerBounds.left < wb.right &&
        playerBounds.bottom > wb.top &&
        playerBounds.top < wb.bottom
      ) {
        // Calculate overlap depths
        const overlapLeft = playerBounds.right - wb.left;
        const overlapRight = wb.right - playerBounds.left;
        const overlapTop = playerBounds.bottom - wb.top;
        const overlapBottom = wb.bottom - playerBounds.top;

        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

        if (minOverlap === overlapLeft) {
          return { side: 'left', wallBounds: wb };
        } else if (minOverlap === overlapRight) {
          return { side: 'right', wallBounds: wb };
        } else if (minOverlap === overlapTop) {
          return { side: 'top', wallBounds: wb };
        } else {
          return { side: 'bottom', wallBounds: wb };
        }
      }
    }
    return null;
  }
}
