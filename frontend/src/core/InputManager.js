export class InputManager {
  constructor(canvas, handlers = {}) {
    this.canvas = canvas;
    this.handlers = handlers;
    this.activePointerId = null;
    this.pointerPos = { x: 0, y: 0 };
    this.isDragging = false;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);

    this.attach();
  }

  attach() {
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);
  }

  destroy() {
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
  }

  _toCanvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  _onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    if (this.activePointerId !== null) return; // Multi-touch guard

    const pt = this._toCanvasPoint(event);
    this.activePointerId = event.pointerId;
    this.pointerPos = pt;
    this.isDragging = true;

    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }

    this.handlers.onPointerDown?.(pt, event);
  }

  _onPointerMove(event) {
    const pt = this._toCanvasPoint(event);
    if (this.activePointerId === null) {
      this.pointerPos = pt;
      this.handlers.onPointerHover?.(pt);
      return;
    }
    if (event.pointerId !== this.activePointerId) return;
    this.pointerPos = pt;
    this.handlers.onPointerMove?.(pt, event);
  }

  _onPointerUp(event) {
    if (event.pointerId !== this.activePointerId) return;
    const pt = this._toCanvasPoint(event);
    this.pointerPos = pt;
    this.isDragging = false;
    this.activePointerId = null;

    try {
      if (this.canvas.hasPointerCapture(event.pointerId)) {
        this.canvas.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore
    }

    this.handlers.onPointerUp?.(pt, event);
  }

  _onKeyDown(event) {
    if (event.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
      return;
    }
    this.handlers.onKeyDown?.(event);
  }
}
