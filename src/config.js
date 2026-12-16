export const CONFIG = {
  // World & Resolution
  VIRTUAL_WIDTH: 450,
  DESIRED_ASPECT_RATIO: 9 / 16,

  // Storage Keys
  STORAGE_HIGHSCORE_KEY: 'wall_jumper_highscore',

  // Player Physics & Dimensions (Super smooth, floaty glider physics)
  PLAYER: {
    WIDTH: 32,
    HEIGHT: 32,
    CORNER_RADIUS: 8,
    GRAVITY: 650,             // Very low, floaty gravity like a glider
    MAX_FALL_SPEED: 400,      // Slow terminal fall speed
    WALL_SLIDE_SPEED: 0.0,    // ZERO slide: completely stuck/frozen on wall until jump!

    // Gentle, floaty glider jump speeds
    SHORT_JUMP_SPEED_X: 250,
    SHORT_JUMP_SPEED_Y: 380,
    LONG_JUMP_SPEED_X: 350,
    LONG_JUMP_SPEED_Y: 480,

    // Air flip
    FLIP_IMPULSE_Y: 380,      
    FLIP_IMPULSE_X: 300,      
    MAX_FLIPS: 1,             
    FLIP_ROTATION_SPEED: 8.0,

    SQUASH_RECOVERY: 12.0     
  },

  // Level & Generator Settings (Generous gaps for easy gliding)
  LEVEL: {
    WALL_WIDTH: 44,
    SAFE_START_HEIGHT: 300,   
    MIN_GAP_X: 180,           
    MAX_GAP_X: 250,
    MIN_WALL_HEIGHT: 160,
    MAX_WALL_HEIGHT: 340,
    VERTICAL_STEP_MIN: 120,   
    VERTICAL_STEP_MAX: 180,
    GENERATE_AHEAD: 1200,     
    DESPAWN_BEHIND: 600       
  },

  // Camera Settings
  CAMERA: {
    SMOOTH_FACTOR: 5.0,       
    TARGET_SCREEN_Y: 0.55,    
    DEATH_BOTTOM_MARGIN: 80   
  },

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
