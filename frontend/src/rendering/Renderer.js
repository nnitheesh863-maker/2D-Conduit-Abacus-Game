import { GAME_CONFIG } from '../config/gameConfig.js';

export class Renderer {
  constructor(canvas, { backgroundRenderer, entityRenderer, effectsRenderer, camera }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.backgroundRenderer = backgroundRenderer;
    this.entityRenderer = entityRenderer;
    this.effectsRenderer = effectsRenderer;
    this.camera = camera;
    this.width = 1280;
    this.height = 720;
    this.dpr = 1;
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    this.dpr = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.MAX_DPR);
    this.width = Math.max(320, rect.width);
    this.height = Math.max(320, rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    return { width: this.width, height: this.height };
  }

  render(scene, time) {
    const ctx = this.ctx;
    const { width, height } = this;

    ctx.clearRect(0, 0, width, height);

    ctx.save();
    if (this.camera) {
      const swayX = scene.is3D && !scene.reducedMotion ? this.camera.tiltX : 0;
      const swayY = scene.is3D && !scene.reducedMotion ? this.camera.tiltY : 0;
      ctx.translate(this.camera.offsetX + swayX, this.camera.offsetY + swayY);
    }

    this.backgroundRenderer?.render(ctx, width, height, time, {
      pointerOffset: scene.pointerOffset,
      reactorLit: scene.reactorLit || 0,
      themeAccent: scene.themeAccent || GAME_CONFIG.COLORS.CYAN,
      environmentTheme: scene.environmentTheme || 'lab',
    });

    if (scene.showBoard && scene.board) {
      this.entityRenderer.drawBoardChassis(ctx, scene.board, scene.is3D);
      this.entityRenderer.drawRelayColumns(ctx, scene.columns, scene.board, time);
      this.entityRenderer.drawSurges(ctx, scene.surges, scene.conduits, scene.board, time);
      this.entityRenderer.drawConduits(ctx, scene.conduits, time);
      this.entityRenderer.drawBridges(ctx, scene.bridges, scene.conduits, time);
      this.entityRenderer.drawObstacles(ctx, scene.obstacles, time);
      this.entityRenderer.drawBeads(
        ctx,
        scene.beads,
        scene.selectedBeadId,
        scene.hoveredBeadId,
        time,
        scene.reducedMotion
      );
      this.effectsRenderer?.render(ctx, scene, time);
    }

    ctx.restore();

    if (this.camera && this.camera.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.camera.flashAlpha;
      ctx.fillStyle = this.camera.flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }
}
