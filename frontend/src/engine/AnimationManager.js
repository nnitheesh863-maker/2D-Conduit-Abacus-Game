import { easeOutCubic } from '../utils/math.js';

export class AnimationManager {
  constructor() {
    this.tweens = [];
  }

  add({ duration = 0.3, onUpdate, onComplete, easing = easeOutCubic }) {
    const tween = {
      elapsed: 0,
      duration: Math.max(0.001, duration),
      onUpdate,
      onComplete,
      easing,
      done: false,
    };
    this.tweens.push(tween);
    return tween;
  }

  update(dt) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      tw.elapsed += dt;
      const progress = Math.min(1, tw.elapsed / tw.duration);
      const eased = tw.easing(progress);
      tw.onUpdate?.(eased, progress);

      if (progress >= 1) {
        tw.done = true;
        tw.onComplete?.();
        this.tweens.splice(i, 1);
      }
    }
  }

  clear() {
    this.tweens.length = 0;
  }
}
