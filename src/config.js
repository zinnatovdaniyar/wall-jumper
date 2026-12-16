export const CONFIG = {
  // World & Resolution
  VIRTUAL_WIDTH: 450,
  DESIRED_ASPECT_RATIO: 9 / 16,

  // Storage Keys
  STORAGE_HIGHSCORE_KEY: 'wall_jumper_highscore',

  // Player Physics & Dimensions
  PLAYER: {
    WIDTH: 32,
    HEIGHT: 32,
    CORNER_RADIUS: 8,
    GRAVITY: 2000,           // px/s^2 downward acceleration
    MAX_FALL_SPEED: 1100,      // Max vertical fall speed in air
    WALL_SLIDE_SPEED: 180,    // Terminal sliding speed down wall
    WALL_STICK_TIME: 0.08,    // Brief stick delay upon hitting wall (seconds)
    
    // Jump Speeds (min on tap, max on hold)
    MIN_JUMP_SPEED_X: 400,
    MAX_JUMP_SPEED_X: 620,
    MIN_JUMP_SPEED_Y: 580,
    MAX_JUMP_SPEED_Y: 900,
    MAX_CHARGE_TIME: 0.28,    // Time (seconds) to reach max jump power

    // Mid-air Flip Mechanics
    FLIP_IMPULSE_Y: 720,      // Vertical kick during mid-air flip
    FLIP_IMPULSE_X: 480,      // Horizontal kick during flip
    MAX_FLIPS: 1,             // Number of flips allowed per air time
    FLIP_ROTATION_SPEED: 16.0, // Radians per second visual rotation

    // Visual Squash & Stretch
    SQUASH_RECOVERY: 12.0     // Speed at which player box returns to 1.0 scale
  },

  // Level & Generator Settings
  LEVEL: {
    WALL_WIDTH: 44,
    SAFE_START_HEIGHT: 300,   // Clear starting space
    MIN_GAP_X: 180,           // Distance between left and right walls
    MAX_GAP_X: 270,
    MIN_WALL_HEIGHT: 120,
    MAX_WALL_HEIGHT: 320,
    VERTICAL_STEP_MIN: 130,   // Vertical distance between wall segments
    VERTICAL_STEP_MAX: 220,
    GENERATE_AHEAD: 1200,     // Height ahead of camera to generate walls
    DESPAWN_BEHIND: 600       // Distance below camera to cleanup walls
  },

  // Camera Settings
  CAMERA: {
    SMOOTH_FACTOR: 10.0,      // Camera acceleration lerp factor
    TARGET_SCREEN_Y: 0.55,    // Where player sits vertically on screen (0 = top, 1 = bottom)
    DEATH_BOTTOM_MARGIN: 60   // Pixels below screen bottom triggering instant death
  },

  // Visual Theme & Colors
  COLORS: {
    BG_TOP: '#14192d',
    BG_BOTTOM: '#080a12',
    WALL_FILL: '#222b45',
    WALL_STROKE: '#3b4970',
    WALL_INNER_LINE: '#54689b',
    PLAYER_PRIMARY: '#ff3366',
    PLAYER_SECONDARY: '#ff6b3d',
    PLAYER_GLOW: '#ff3366',
    PLAYER_EYE: '#00f0ff',
    FLIP_INDICATOR: '#00f0ff',
    PARTICLE_JUMP: '#00f0ff',
    PARTICLE_FLIP: '#ffaa00',
    PARTICLE_DUST: '#ffffff',
    HUD_TEXT: '#ffffff'
  }
};
