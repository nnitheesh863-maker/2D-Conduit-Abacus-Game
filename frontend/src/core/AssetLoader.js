import { ASSET_MANIFEST } from '../config/assetConfig.js';

export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.loaded = false;
    this.progress = 0;
  }

  async loadAll(onProgress = null) {
    if (this.loaded) {
      onProgress?.(1, this.images.size, this.images.size);
      return this.images;
    }

    const entries = Object.entries(ASSET_MANIFEST.images);
    const total = entries.length;
    let completed = 0;

    await Promise.all(
      entries.map(
        ([key, src]) =>
          new Promise((resolve) => {
            const img = new Image();
            let retried = false;
            const finish = () => {
              completed += 1;
              this.progress = total > 0 ? completed / total : 1;
              onProgress?.(this.progress, completed, total, key);
              resolve();
            };

            img.onload = () => {
              this.images.set(key, img);
              finish();
            };
            img.onerror = () => {
              if (!retried && src.startsWith('/assets/')) {
                retried = true;
                img.src = `./public${src}`;
                return;
              }
              finish();
            };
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
