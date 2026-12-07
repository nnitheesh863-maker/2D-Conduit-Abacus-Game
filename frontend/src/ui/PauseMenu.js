import { createEl, formatTime } from '../utils/helpers.js';

export class PauseMenu {
  constructor({ onResume, onRestart, onSettings, onQuit }) {
    this.onResume = onResume;
    this.onRestart = onRestart;
    this.onSettings = onSettings;
    this.onQuit = onQuit;
  }

  render(container, levelMeta, snapshot = null) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Game Paused' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Grid Stasis — Paused' }));
    header.appendChild(
      createEl('span', {
        className: 'level-code',
        text: levelMeta ? `${levelMeta.code}: ${levelMeta.name}` : '',
      })
    );

    let metrics = null;
    if (snapshot) {
      metrics = createEl('div', { className: 'result-metrics' });
      for (const [label, val] of [
        ['COLUMNS', `${snapshot.columnsSolved}/${snapshot.totalColumns}`],
        ['BRIDGES', `${snapshot.bridgesFormed}/${snapshot.totalBridges}`],
        ['TIME LEFT', formatTime(snapshot.timeRemaining)],
      ]) {
        const box = createEl('div', { className: 'metric-box' });
        box.appendChild(createEl('div', { className: 'metric-label', text: label }));
        box.appendChild(createEl('div', { className: 'metric-value', text: val }));
        metrics.appendChild(box);
      }
    }

    const nav = createEl('div', { className: 'menu-nav' });
    const resumeBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Resume Relay [Esc]',
      attrs: { type: 'button' },
    });
    resumeBtn.addEventListener('click', () => this.onResume());

    const restartBtn = createEl('button', {
      className: 'btn',
      text: 'Restart Sector [R]',
      attrs: { type: 'button' },
    });
    restartBtn.addEventListener('click', () => this.onRestart());

    const settingsBtn = createEl('button', {
      className: 'btn',
      text: 'Audio & Display Settings',
      attrs: { type: 'button' },
    });
    settingsBtn.addEventListener('click', () => this.onSettings());

    const quitBtn = createEl('button', {
      className: 'btn btn-danger',
      text: 'Return to Main Menu',
      attrs: { type: 'button' },
    });
    quitBtn.addEventListener('click', () => this.onQuit());

    nav.append(resumeBtn, restartBtn, settingsBtn, quitBtn);
    if (metrics) {
      panel.append(header, metrics, nav);
    } else {
      panel.append(header, nav);
    }
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    resumeBtn.focus();
  }
}
