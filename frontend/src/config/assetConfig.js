const IS_VITE = Boolean(typeof import.meta !== 'undefined' && import.meta.env);
export const ASSET_BASE = IS_VITE ? '/assets' : './public/assets';

export const ASSET_MANIFEST = {
  images: {
    vortex3dBackdrop: `${ASSET_BASE}/images/backgrounds/vortex-portal-3d.jpg`,
    lab3dBackdrop: `${ASSET_BASE}/images/backgrounds/lab-3d-substation.jpg`,
    gear3dBackdrop: `${ASSET_BASE}/images/backgrounds/gear-reactor-3d.jpg`,
    substationBackdrop: `${ASSET_BASE}/images/backgrounds/substation-backdrop.svg`,
    reactorSilhouette: `${ASSET_BASE}/images/environments/reactor-silhouette.svg`,
    relayFrame: `${ASSET_BASE}/images/environments/relay-frame.svg`,
    polarityPositive: `${ASSET_BASE}/images/sprites/polarity-positive.svg`,
    polarityNegative: `${ASSET_BASE}/images/sprites/polarity-negative.svg`,
    surgeEmblem: `${ASSET_BASE}/images/sprites/surge-emblem.svg`,
    substationCrest: `${ASSET_BASE}/images/ui/substation-crest.svg`,
  },
};
