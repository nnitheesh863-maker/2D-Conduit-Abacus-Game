export class GameLoop {
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.rafId = null;
    this.running = false;
    this.pausedByVisibility = false;
    this.lastTimestamp = 0;

    this._onFrame = this._onFrame.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    this.rafId = requestAnimationFrame(this._onFrame);
  }

  stop() {
    this.running = false;
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _onVisibilityChange() {
    this.pausedByVisibility = document.hidden;
    if (!document.hidden) {
      this.lastTimestamp = performance.now();
    }
  }

  _onFrame(timestamp) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this._onFrame);

    if (this.pausedByVisibility) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    this.updateFn(dt, timestamp / 1000);
    this.renderFn(timestamp / 1000);
  }
}
