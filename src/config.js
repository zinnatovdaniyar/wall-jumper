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
    GRAVITY: 1400,           
    MAX_FALL_SPEED: 800,      
    WALL_SLIDE_SPEED: 25,     // Очень медленное, едва заметное соскальзывание вниз

    // Прыжки: короткий тап vs удержание (длинный прыжок)
    SHORT_JUMP_SPEED_X: 320,
    SHORT_JUMP_SPEED_Y: 520,
    LONG_JUMP_SPEED_X: 480,
    LONG_JUMP_SPEED_Y: 720,

    // Кувырок в воздухе
    FLIP_IMPULSE_Y: 520,      
    FLIP_IMPULSE_X: 380,      
    MAX_FLIPS: 1,             
    FLIP_ROTATION_SPEED: 14.0,

    SQUASH_RECOVERY: 12.0     
  },

  // Level & Generator Settings
  LEVEL: {
    WALL_WIDTH: 44,
    SAFE_START_HEIGHT: 300,   
    MIN_GAP_X: 190,           
    MAX_GAP_X: 280,
    MIN_WALL_HEIGHT: 130,
    MAX_WALL_HEIGHT: 320,
    VERTICAL_STEP_MIN: 130,   
    VERTICAL_STEP_MAX: 210,
    GENERATE_AHEAD: 1200,     
    DESPAWN_BEHIND: 600       
  },

  // Camera Settings
  CAMERA: {
    SMOOTH_FACTOR: 8.0,       
    TARGET_SCREEN_Y: 0.55,    
    DEATH_BOTTOM_MARGIN: 80   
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
