import { EVENTS } from '../utils/constants.js';
import { createEl, formatTime } from '../utils/helpers.js';

export class GameHUD {
  constructor(container, eventBus, { onHint, onPause, onRestart, onToggleMute }) {
    this.container = container;
    this.eventBus = eventBus;
    this.onHint = onHint;
    this.onPause = onPause;
    this.onRestart = onRestart;
    this.onToggleMute = onToggleMute;

    this.visible = false;
    this.lastValues = {};
    this.refs = {};

    this._build();
    this._bindEvents();
  }

  _build() {
    this.container.innerHTML = '';

    // Top HUD bar
    const topBar = createEl('header', { className: 'hud-bar' });
    const topLeft = createEl('div', { className: 'hud-group' });

    const sectorBox = createEl('div', { className: 'hud-sector' });
    this.refs.sectorCode = createEl('span', { className: 'hud-sector-code', text: 'SECTOR 01' });
    this.refs.sectorName = createEl('span', { className: 'hud-sector-name', text: 'First Spark' });
    this.refs.modeBadge = createEl('span', { className: 'hud-mode-badge', text: '3D CAVERN' });
    this.refs.modeBadge.style.display = 'none';
    sectorBox.append(this.refs.sectorCode, this.refs.sectorName, this.refs.modeBadge);

    const diffStat = createEl('div', { className: 'hud-stat' });
    diffStat.appendChild(createEl('span', { className: 'hud-stat-label', text: 'DIFFICULTY' }));
    this.refs.difficulty = createEl('span', { className: 'hud-stat-value', text: 'Easy' });
    diffStat.appendChild(this.refs.difficulty);

    topLeft.append(sectorBox, diffStat);

    const topRight = createEl('div', { className: 'hud-group' });

    const timerStat = createEl('div', { className: 'hud-stat' });
    timerStat.appendChild(createEl('span', { className: 'hud-stat-label', text: 'LEDGER LOCK' }));
    this.refs.timer = createEl('span', { className: 'hud-stat-value', text: '03:00' });
    timerStat.appendChild(this.refs.timer);

    const energyStat = createEl('div', { className: 'hud-stat' });
    energyStat.appendChild(createEl('span', { className: 'hud-stat-label', text: 'GRID ENERGY' }));
    this.refs.energyText = createEl('span', { className: 'hud-stat-value', text: '100%' });
    const meter = createEl('div', { className: 'energy-meter' });
    this.refs.energyFill = createEl('div', { className: 'energy-meter-fill' });
    meter.appendChild(this.refs.energyFill);
    energyStat.append(this.refs.energyText, meter);

    topRight.append(timerStat, energyStat);
    topBar.append(topLeft, topRight);

    // Bottom HUD bar
    const botBar = createEl('footer', { className: 'hud-bar' });
    const botLeft = createEl('div', { className: 'hud-group' });

    const movesStat = createEl('div', { className: 'hud-stat' });
    movesStat.appendChild(createEl('span', { className: 'hud-stat-label', text: 'MOVES' }));
    this.refs.moves = createEl('span', { className: 'hud-stat-value', text: '0' });
    movesStat.appendChild(this.refs.moves);

    const colPill = createEl('div', { className: 'hud-objective-pill' });
    colPill.appendChild(createEl('span', { text: 'Columns' }));
    this.refs.colsProgress = createEl('strong', { text: '0/3' });
    colPill.appendChild(this.refs.colsProgress);

    const brPill = createEl('div', { className: 'hud-objective-pill' });
    brPill.appendChild(createEl('span', { text: 'Bridges' }));
    this.refs.bridgesProgress = createEl('strong', { text: '0/1' });
    brPill.appendChild(this.refs.bridgesProgress);

    botLeft.append(movesStat, colPill, brPill);

    const actions = createEl('div', { className: 'hud-actions' });
    this.refs.muteBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Audio [M]',
      attrs: { type: 'button', 'aria-pressed': 'false' },
    });
    this.refs.muteBtn.addEventListener('click', () => this.onToggleMute?.());

    const hintBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Hint [H]',
      attrs: { type: 'button' },
    });
    hintBtn.addEventListener('click', () => this.onHint?.());

    const restartBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Restart [R]',
      attrs: { type: 'button' },
    });
    restartBtn.addEventListener('click', () => this.onRestart?.());

    const pauseBtn = createEl('button', {
      className: 'btn',
      text: 'Pause [Esc]',
      attrs: { type: 'button' },
    });
    pauseBtn.addEventListener('click', () => this.onPause?.());

    actions.append(this.refs.muteBtn, hintBtn, restartBtn, pauseBtn);
    botBar.append(botLeft, actions);

    this.container.append(topBar, botBar);
    this.hide();
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.LEVEL_LOADED, (snap) => this.update(snap));
    this.eventBus.on(EVENTS.HUD_UPDATE, (snap) => this.update(snap));
    this.eventBus.on(EVENTS.SETTINGS_CHANGED, (settings) => this.setMuted(Boolean(settings?.muted)));
  }

  setMuted(muted) {
    if (!this.refs.muteBtn) return;
    this.refs.muteBtn.textContent = muted ? 'Muted [M]' : 'Audio [M]';
    this.refs.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  show() {
    this.visible = true;
    this.container.style.display = 'flex';
    this.container.setAttribute('aria-hidden', 'false');
  }

  hide() {
    this.visible = false;
    this.container.style.display = 'none';
    this.container.setAttribute('aria-hidden', 'true');
  }

  update(snap) {
    if (!snap) return;

    if (this.lastValues.sectorCode !== snap.levelCode) {
      this.refs.sectorCode.textContent = snap.levelCode;
      this.lastValues.sectorCode = snap.levelCode;
    }
    if (this.lastValues.sectorName !== snap.levelName) {
      this.refs.sectorName.textContent = snap.levelName;
      this.lastValues.sectorName = snap.levelName;
    }
    if (this.lastValues.difficulty !== snap.difficulty) {
      this.refs.difficulty.textContent = snap.difficulty;
      this.lastValues.difficulty = snap.difficulty;
    }
    if (this.refs.modeBadge) {
      this.refs.modeBadge.style.display = snap.is3D ? 'inline-block' : 'none';
    }

    const formattedTime = formatTime(snap.timeRemaining);
    if (this.lastValues.time !== formattedTime) {
      this.refs.timer.textContent = formattedTime;
      this.refs.timer.classList.toggle('is-danger', snap.timeRemaining <= 20);
      this.refs.timer.classList.toggle(
        'is-warning',
        snap.timeRemaining > 20 && snap.timeRemaining <= 45
      );
      this.lastValues.time = formattedTime;
    }

    const pct = Math.max(0, Math.round((snap.energy / Math.max(1, snap.maxEnergy)) * 100));
    if (this.lastValues.energy !== pct) {
      this.refs.energyText.textContent = `${pct}%`;
      this.refs.energyFill.style.width = `${pct}%`;
      this.refs.energyFill.classList.toggle('is-low', pct <= 35);
      this.refs.energyText.classList.toggle('is-danger', pct <= 25);
      this.lastValues.energy = pct;
    }

    if (this.lastValues.moves !== snap.moves) {
      this.refs.moves.textContent = String(snap.moves);
      this.lastValues.moves = snap.moves;
    }

    const colStr = `${snap.columnsSolved}/${snap.totalColumns}`;
    if (this.lastValues.cols !== colStr) {
      this.refs.colsProgress.textContent = colStr;
      this.lastValues.cols = colStr;
    }

    const brStr = `${snap.bridgesFormed}/${snap.totalBridges}`;
    if (this.lastValues.bridges !== brStr) {
      this.refs.bridgesProgress.textContent = brStr;
      this.lastValues.bridges = brStr;
    }
  }
}
