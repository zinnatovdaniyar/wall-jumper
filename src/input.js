export class InputManager {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.isPressed = false;
    this.justPressed = false;
    this.justReleased = false;
    this.holdTime = 0;
    this.resetRequested = false;

    this.init();
  }

  init() {
    // Touch Events
    window.addEventListener('touchstart', (e) => this.onPressStart(e), { passive: false });
    window.addEventListener('touchend', (e) => this.onPressEnd(e), { passive: false });
    window.addEventListener('touchcancel', (e) => this.onPressEnd(e), { passive: false });

    // Mouse Events
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.onPressStart(e);
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.onPressEnd(e);
    });

    // Keyboard Events (Space bar & Arrow Up)
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) {
        this.onPressStart(e);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        this.onPressEnd(e);
      }
    });

    // Reset button handler hook
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.resetRequested = true;
      });
      resetBtn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    }
  }

  isEventOverUI(e) {
    // Prevent jump trigger if tapping specific UI elements like the reset button
    const target = e.target;
    if (target && (target.closest('#reset-btn') || target.closest('#hud-top'))) {
      return true;
    }
    return false;
  }

  onPressStart(e) {
    if (this.isEventOverUI(e)) return;
    
    // Prevent default scrolling / zooming
    if (e.cancelable && e.type.startsWith('touch')) {
      e.preventDefault();
    }

    if (!this.isPressed) {
      this.isPressed = true;
      this.justPressed = true;
      this.holdTime = 0;
    }
  }

  onPressEnd(e) {
    if (this.isPressed) {
      this.isPressed = false;
      this.justReleased = true;
    }
  }

  update(dt) {
    if (this.isPressed) {
      this.holdTime += dt;
    }
  }

  postUpdate() {
    // Clear single-frame flags at end of game tick
    this.justPressed = false;
    this.justReleased = false;
  }

  consumeResetRequest() {
    if (this.resetRequested) {
      this.resetRequested = false;
      return true;
    }
    return false;
  }
}
