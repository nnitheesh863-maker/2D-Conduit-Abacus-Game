import { POLARITY } from '../utils/constants.js';

export class Bead {
  constructor({
    id,
    value,
    polarity = POLARITY.POSITIVE,
    conduitIndex = 0,
    colIndex = 0,
    targetCol = null,
    x = 0,
    y = 0,
    radius = 28,
    phaseOffset = 0,
  }) {
    this.id = id;
    this.value = value;
    this.polarity = polarity;
    this.conduitIndex = conduitIndex;
    this.colIndex = colIndex;
    this.targetCol = targetCol;
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius;
    this.isDragging = false;
    this.isMoving = false;
    this.isColliding = false;
    this.isStabilized = false;
    this.scale = 1;
    this.phaseOffset = phaseOffset || Math.random() * Math.PI * 2;
  }

  get signedLabel() {
    return `${this.polarity === POLARITY.POSITIVE ? '+' : '-'}${this.value}`;
  }
}
