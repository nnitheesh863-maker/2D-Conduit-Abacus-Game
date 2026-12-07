import { ASSET_MANIFEST } from '../config/assetConfig.js';
import { createEl } from '../utils/helpers.js';
import { LandingModels3D } from './LandingModels3D.js';

export class MainMenu {
  constructor({ onStart, onLevelSelect, onHowToPlay, onSettings, onCredits, onSkipIntro }) {
    this.onStart = onStart;
    this.onLevelSelect = onLevelSelect;
    this.onHowToPlay = onHowToPlay;
    this.onSettings = onSettings;
    this.onCredits = onCredits;
    this.onSkipIntro = onSkipIntro;
    this.introTimer = null;
    this.models3D = new LandingModels3D();
  }

  stopModels() {
    this.models3D.stop();
  }

  playIntro(container) {
    container.innerHTML = '';
    container.classList.remove('is-hidden');

    const stage = createEl('div', { className: 'intro-stage' });
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 460 120');
    svg.setAttribute('class', 'intro-svg');
    svg.setAttribute('aria-hidden', 'true');

    const paths = [
      { d: 'M10 60 H130 L165 25 H295 L330 60 H450', stroke: '#00E5FF', cls: 'intro-circuit-line' },
      { d: 'M30 92 H150 L185 60 H275 L310 92 H430', stroke: '#3478FF', cls: 'intro-circuit-line delay-1' },
      { d: 'M40 28 H120 L155 60 H305 L340 28 H420', stroke: '#A855F7', cls: 'intro-circuit-line delay-2' },
    ];
    for (const item of paths) {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', item.d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', item.stroke);
      p.setAttribute('stroke-width', '2.5');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('class', item.cls);
      svg.appendChild(p);
    }

    for (const [cx, cy, color] of [
      [165, 60, '#FF6B6B'],
      [230, 60, '#66F2A3'],
      [295, 60, '#39D9FF'],
    ]) {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', String(cx));
      c.setAttribute('cy', String(cy));
      c.setAttribute('r', '7');
      c.setAttribute('fill', color);
      svg.appendChild(c);
    }

    const logoWrap = createEl('div', { className: 'intro-logo-wrap' });
    logoWrap.appendChild(createEl('div', { className: 'intro-code', text: 'SUBSTATION RELAY // G1203' }));
    logoWrap.appendChild(createEl('h1', { className: 'intro-title', text: 'CONDUIT ABACUS' }));
    logoWrap.appendChild(
      createEl('p', {
        className: 'intro-subtitle',
        text: 'RESTORE THE GRID. BALANCE THE ENERGY.',
      })
    );

    const loaderWrap = createEl('div', { className: 'intro-loader' });
    const track = createEl('div', { className: 'intro-loader-track' });
    const fill = createEl('div', { className: 'intro-loader-fill' });
    const label = createEl('div', {
      className: 'intro-loader-label',
      text: 'LOADING SUBSTATION GRAPHICS 0%',
    });
    track.appendChild(fill);
    loaderWrap.append(track, label);
    this.loaderRefs = { fill, label };

    const skipBtn = createEl('button', {
      className: 'btn btn-ghost intro-skip-btn',
      text: 'Skip Intro [Enter]',
      attrs: { type: 'button' },
    });

    const finishIntro = () => {
      if (this.introTimer) {
        clearTimeout(this.introTimer);
        this.introTimer = null;
      }
      container.classList.add('is-hidden');
      this.onSkipIntro?.();
    };

    skipBtn.addEventListener('click', finishIntro);
    stage.append(svg, logoWrap, loaderWrap, skipBtn);
    container.appendChild(stage);
    skipBtn.focus();

    this.introTimer = setTimeout(finishIntro, 2400);
    return finishIntro;
  }

  updateLoadProgress(ratio, loadedCount, totalCount) {
    if (!this.loaderRefs) return;
    const pct = Math.min(100, Math.round(ratio * 100));
    this.loaderRefs.fill.style.width = `${pct}%`;
    this.loaderRefs.label.textContent =
      pct >= 100
        ? `GRAPHICS ONLINE (${loadedCount}/${totalCount}) · 100%`
        : `LOADING SUBSTATION GRAPHICS (${loadedCount}/${totalCount}) · ${pct}%`;
  }

  render(container, { unlockedLevel, totalScore, onlineStatus, callsign }) {
    container.innerHTML = '';
    this.models3D.stop();

    const landingStage = createEl('div', { className: 'landing-stage' });
    const shell = createEl('section', {
      className: 'main-menu-shell',
      attrs: { role: 'navigation', 'aria-label': 'Main Menu' },
    });

    const brand = createEl('div', { className: 'menu-brand' });
    const crest = createEl('img', {
      className: 'menu-crest',
      attrs: { src: ASSET_MANIFEST.images.substationCrest, alt: '' },
    });
    const titles = createEl('div');
    titles.appendChild(createEl('div', { className: 'menu-kicker', text: 'SUBSTATION G1203' }));
    titles.appendChild(createEl('h1', { className: 'menu-heading', text: 'Conduit Abacus' }));
    titles.appendChild(
      createEl('p', { className: 'menu-tagline', text: 'Restore the grid. Balance the energy.' })
    );
    brand.append(crest, titles);

    const nav = createEl('div', { className: 'menu-nav' });
    const items = [
      {
        label: unlockedLevel > 1 ? 'Continue Sector' : 'Start Game',
        meta: unlockedLevel > 1 ? `Sector 0${unlockedLevel}` : 'Sector 01 · Guided',
        tone: 'is-cyan',
        primary: true,
        action: () => this.onStart(unlockedLevel),
      },
      {
        label: '3D Gear Reactor',
        meta: 'Featured 3D Level',
        tone: 'is-amber',
        action: () => this.onStart(6),
      },
      {
        label: 'Level Selection',
        meta: `${unlockedLevel}/6 Sectors`,
        tone: 'is-emerald',
        action: () => this.onLevelSelect(),
      },
      {
        label: 'How to Play',
        meta: 'Animated Arrow Guide',
        tone: 'is-violet',
        action: () => this.onHowToPlay(),
      },
      {
        label: 'Settings',
        meta: 'Audio & Operator',
        tone: 'is-ice',
        action: () => this.onSettings(),
      },
      {
        label: 'Credits',
        meta: 'Leaderboard & Info',
        tone: 'is-ice',
        action: () => this.onCredits(),
      },
    ];

    let firstBtn = null;
    for (const item of items) {
      const btn = createEl('button', {
        className: `btn ${item.primary ? 'btn-primary' : ''} menu-item-btn ${item.tone}`,
        attrs: { type: 'button' },
      });
      btn.appendChild(createEl('span', { text: item.label }));
      btn.appendChild(createEl('span', { className: 'menu-btn-meta', text: item.meta }));
      btn.addEventListener('click', item.action);
      nav.appendChild(btn);
      if (!firstBtn) firstBtn = btn;
    }

    const footer = createEl('div', { className: 'menu-footer-bar' });
    const statusWrap = createEl('div');
    const dot = createEl('span', {
      className: `status-dot ${onlineStatus ? 'is-online' : ''}`,
    });
    statusWrap.append(
      dot,
      createEl('span', { text: onlineStatus ? 'Grid Telemetry Online' : 'Offline Solo Mode' })
    );
    const rightMeta = createEl('span', {
      className: 'mono',
      text: `${callsign} · ${totalScore} pts`,
    });
    footer.append(statusWrap, rightMeta);

    shell.append(brand, nav, footer);

    // 3 Live Interactive 3D Models Showcase on the Landing Page
    const showcase = createEl('div', {
      className: 'landing-models-dock',
      attrs: { 'aria-label': 'Interactive 3D Substation Models' },
    });
    const modelDefs = [
      {
        kind: 'pylon',
        code: 'MODEL 01',
        title: 'Vortex Portal',
        tone: 'is-cyan',
        onClick: () => this.onStart(1),
      },
      {
        kind: 'polarity',
        code: 'MODEL 02',
        title: 'Polarity Core',
        tone: 'is-emerald',
        onClick: () => this.onHowToPlay(),
      },
      {
        kind: 'gear',
        code: 'MODEL 03',
        title: '3D Turbine Gear',
        tone: 'is-amber',
        onClick: () => this.onStart(6),
      },
    ];

    const mountSlots = [];
    for (const def of modelDefs) {
      const card = createEl('button', {
        className: `model-pod ${def.tone}`,
        attrs: { type: 'button' },
      });
      const cv = createEl('canvas', { className: 'model-pod-canvas' });
      const meta = createEl('div', { className: 'model-pod-meta' });
      meta.appendChild(createEl('span', { className: 'model-pod-code', text: def.code }));
      meta.appendChild(createEl('span', { className: 'model-pod-title', text: def.title }));
      card.append(cv, meta);
      card.addEventListener('click', def.onClick);
      showcase.appendChild(card);
      mountSlots.push({ canvas: cv, kind: def.kind });
    }

    landingStage.append(shell, showcase);
    container.appendChild(landingStage);
    this.models3D.mount(mountSlots);
    firstBtn?.focus();
  }
}
