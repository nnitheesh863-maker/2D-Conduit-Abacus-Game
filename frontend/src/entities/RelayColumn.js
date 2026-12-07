export class RelayColumn {
  constructor({ index, targetSum, x = 0 }) {
    this.index = index;
    this.targetSum = targetSum;
    this.x = x;
    this.currentSum = 0;
    this.beadValues = [];
    this.isSatisfied = false;
  }
}
