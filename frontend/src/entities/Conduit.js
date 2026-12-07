export class Conduit {
  constructor({ index, y = 0, slotXPositions = [] }) {
    this.index = index;
    this.y = y;
    this.slotXPositions = slotXPositions;
    this.minX = slotXPositions[0] || 0;
    this.maxX = slotXPositions[slotXPositions.length - 1] || 0;
    this.height = 14;
  }

  syncLayout(board) {
    this.y = board.conduitYPositions[this.index] ?? board.y + board.height * 0.5;
    this.slotXPositions = [...board.slotXPositions];
    this.minX = this.slotXPositions[0] ?? board.x;
    this.maxX = this.slotXPositions[this.slotXPositions.length - 1] ?? board.x + board.width;
  }
}
