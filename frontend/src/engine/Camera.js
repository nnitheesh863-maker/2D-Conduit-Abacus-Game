import { damp } from '../utils/math.js';

export class Camera {
  constructor() {
    this.shakeIntensity = 0;
    this.shakeDecay = 10;
    this.offsetX = 0;
    this.offsetY = 0;
    this.flashAlpha = 0;
    this.flashColor = '#F044C8';
  }

  shake(intensity = 8) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  flash(color = '#F044C8', alpha = 0.28) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  update(dt, reducedMotion = false) {
    if (reducedMotion) {
      this.shakeIntensity = 0;
      this.offsetX = 0;
      this.offsetY = 0;
      this.flashAlpha = damp(this.flashAlpha, 0, 10, dt);
      return;
    }

    if (this.shakeIntensity > 0.1) {
      this.offsetX = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.offsetY = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.shakeIntensity = damp(this.shakeIntensity, 0, this.shakeDecay, dt);
    } else {
      this.shakeIntensity = 0;
      this.offsetX = 0;
      this.offsetY = 0;
    }

    this.flashAlpha = damp(this.flashAlpha, 0, 7, dt);
  }
}
