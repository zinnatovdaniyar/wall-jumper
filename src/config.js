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
    GRAVITY: 1600,           // Moderate gravity
    MAX_FALL_SPEED: 850,      // Controlled max fall speed
    WALL_SLIDE_SPEED: 65,     // Very slow, barely noticeable slide down wall (as requested)
    WALL_STICK_TIME: 0.05,    // Brief stick delay upon hitting wall

    // Jump Speeds (Simple tap/hold control without rushing or insane speeds)
    JUMP_SPEED_X: 380,
    JUMP_SPEED_Y: 620,
    HOLD_BOOST_Y: 280,        // Additional upward boost when holding screen (up to max charge time)
    MAX_CHARGE_TIME: 0.35,    // Duration for max hold boost

    // Mid-air Flip Mechanics
    FLIP_IMPULSE_Y: 580,      
    FLIP_IMPULSE_X: 400,      
    MAX_FLIPS: 1,             
    FLIP_ROTATION_SPEED: 14.0,

    // Visual Squash & Stretch
    SQUASH_RECOVERY: 12.0     
  },

  // Level & Generator Settings
  LEVEL: {
    WALL_WIDTH: 44,
    SAFE_START_HEIGHT: 300,   
    MIN_GAP_X: 180,           
    MAX_GAP_X: 270,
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
