export class Obstacle {
  constructor({
    id,
    type = 'barrier',
    conduitIndex = 0,
    afterCol = 0,
    startCol = 1,
    endCol = 2,
    speed = 1.2,
    phase = 0,
  }) {
    this.id = id;
    this.type = type; // 'barrier' | 'mover'
    this.conduitIndex = conduitIndex;
    this.afterCol = afterCol;
    this.startCol = startCol;
    this.endCol = endCol;
    this.speed = speed;
    this.phase = phase;
    this.x = 0;
    this.y = 0;
    this.width = 16;
    this.height = 46;
    this.radius = 16;
    this.cooldown = 0;
    this.elapsed = phase;
  }

  syncLayout(conduits, board) {
    const conduit = conduits[this.conduitIndex];
    if (!conduit) return;
    this.y = conduit.y;
    if (this.type === 'barrier') {
      const leftX = conduit.slotXPositions[this.afterCol] ?? conduit.minX;
      const rightX = conduit.slotXPositions[this.afterCol + 1] ?? conduit.maxX;
      this.x = (leftX + rightX) * 0.5;
      this.height = Math.max(38, (board?.beadRadius || 24) * 1.9);
    } else {
      this._updateMoverPosition(conduit);
    }
  }

  update(dt, conduits, board) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
    if (this.type !== 'mover') return;
    this.elapsed += dt * this.speed;
    const conduit = conduits[this.conduitIndex];
    if (!conduit) return;
    this.y = conduit.y;
    this.radius = Math.max(13, (board?.beadRadius || 24) * 0.62);
    this._updateMoverPosition(conduit);
  }

  _updateMoverPosition(conduit) {
    const x1 = conduit.slotXPositions[this.startCol] ?? conduit.minX;
    const x2 = conduit.slotXPositions[this.endCol] ?? conduit.maxX;
    const t = (Math.sin(this.elapsed) + 1) * 0.5;
    this.x = x1 + (x2 - x1) * t;
  }
}
