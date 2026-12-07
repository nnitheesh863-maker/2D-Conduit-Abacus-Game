import { createEl } from '../utils/helpers.js';

export class GameOverScreen {
  constructor({ onRetry, onMainMenu }) {
    this.onRetry = onRetry;
    this.onMainMenu = onMainMenu;
  }

  render(container, { levelId, reason, columnsSolved, totalColumns, bridgesFormed, totalBridges }) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ledger Locked' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Electrical Ledger Locked' }));
    header.appendChild(createEl('span', { className: 'difficulty-badge is-hard', text: 'OFFLINE' }));

    const msg = createEl('p', {
      className: 'menu-tagline',
      text: reason || 'Substation energy depleted before relay synchronization completed.',
    });

    const metrics = createEl('div', { className: 'result-metrics' });
    const addMetric = (label, value) => {
      const box = createEl('div', { className: 'metric-box' });
      box.appendChild(createEl('div', { className: 'metric-label', text: label }));
      box.appendChild(createEl('div', { className: 'metric-value', text: String(value) }));
      metrics.appendChild(box);
    };
    addMetric('SECTOR', `0${levelId}`);
    addMetric('COLUMNS', `${columnsSolved}/${totalColumns}`);
    addMetric('BRIDGES', `${bridgesFormed}/${totalBridges}`);

    const actions = createEl('div', { className: 'action-row' });
    const menuBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Main Menu',
      attrs: { type: 'button' },
    });
    menuBtn.addEventListener('click', () => this.onMainMenu());

    const retryBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Retry Sector [R]',
      attrs: { type: 'button' },
    });
    retryBtn.addEventListener('click', () => this.onRetry(levelId));

    actions.append(menuBtn, retryBtn);
    panel.append(header, msg, metrics, actions);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    retryBtn.focus();
  }
}
