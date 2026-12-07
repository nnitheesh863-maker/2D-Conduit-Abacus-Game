export class EnergyBridge {
  constructor({ id, colIndex, conduitA, conduitB }) {
    this.id = id;
    this.colIndex = colIndex;
    this.conduitA = conduitA;
    this.conduitB = conduitB;
    this.isStable = false;
    this.isMismatch = false;
    this.pulse = 0;
  }
}
