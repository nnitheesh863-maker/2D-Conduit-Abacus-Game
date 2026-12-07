import { LEVEL_METADATA } from '../config/levelConfig.js';
import { createEl } from '../utils/helpers.js';

export class LevelSelection {
  constructor({ onSelectLevel, onBack }) {
    this.onSelectLevel = onSelectLevel;
    this.onBack = onBack;
  }

  render(container, progress) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel is-wide',
      attrs: { role: 'dialog', 'aria-label': 'Level Selection' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Select Substation Sector' }));
    const backBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Back',
      attrs: { type: 'button' },
    });
    backBtn.addEventListener('click', () => this.onBack());
    header.appendChild(backBtn);

    const grid = createEl('div', { className: 'levels-grid' });
    let focusTarget = null;

    for (const level of LEVEL_METADATA) {
      const unlocked = Boolean(level.is3D) || level.id <= (progress.unlockedLevel || 1);
      const record = progress.completedLevels?.[level.id];

      const card = createEl('button', {
        className: `level-card ${record ? 'is-cleared' : ''} ${unlocked ? '' : 'is-locked'}`,
        attrs: { type: 'button' },
      });
      if (!unlocked) {
        card.disabled = true;
      }

      const top = createEl('div', { className: 'level-card-top' });
      top.appendChild(createEl('span', { className: 'level-code', text: level.code }));

      const diffClass =
        level.difficulty === 'Hard'
          ? 'is-hard'
          : level.difficulty.includes('Medium')
            ? 'is-medium'
            : '';
      top.appendChild(
        createEl('span', {
          className: `difficulty-badge ${diffClass}`,
          text: level.difficulty,
        })
      );

      const title = createEl('h3', { className: 'level-card-title', text: level.name });
      const desc = createEl('p', { className: 'level-card-desc', text: level.description });

      const stats = createEl('div', { className: 'level-card-stats' });
      if (!unlocked) {
        stats.textContent = 'LOCKED — Clear previous sector';
      } else if (record) {
        const stars = '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars);
        stats.textContent = `${stars} · Best ${record.score} pts`;
      } else {
        stats.textContent = `READY · ${level.columns} Cols · ${level.timeLimit}s`;
      }

      card.append(top, title, desc, stats);
      if (unlocked) {
        card.addEventListener('click', () => this.onSelectLevel(level.id));
        if (!focusTarget) focusTarget = card;
      }
      grid.appendChild(card);
    }

    panel.append(header, grid);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    (focusTarget || backBtn).focus();
  }
}
