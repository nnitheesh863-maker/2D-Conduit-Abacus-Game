import { ASSET_MANIFEST } from '../config/assetConfig.js';

export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.loaded = false;
  }

  async loadAll() {
    if (this.loaded) return this.images;
    const entries = Object.entries(ASSET_MANIFEST.images);

    await Promise.all(
      entries.map(
        ([key, src]) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images.set(key, img);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          })
      )
    );

    this.loaded = true;
    return this.images;
  }

  get(key) {
    return this.images.get(key) || null;
  }
}
