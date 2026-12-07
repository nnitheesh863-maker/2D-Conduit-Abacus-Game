import { createEl } from '../utils/helpers.js';

export class PauseMenu {
  constructor({ onResume, onRestart, onSettings, onQuit }) {
    this.onResume = onResume;
    this.onRestart = onRestart;
    this.onSettings = onSettings;
    this.onQuit = onQuit;
  }

  render(container, levelMeta) {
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
    panel.append(header, nav);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    resumeBtn.focus();
  }
}
