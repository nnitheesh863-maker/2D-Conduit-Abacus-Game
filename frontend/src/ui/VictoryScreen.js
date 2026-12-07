import { createEl, formatTime } from '../utils/helpers.js';

export class VictoryScreen {
  constructor({ onNextLevel, onReplay, onMainMenu }) {
    this.onNextLevel = onNextLevel;
    this.onReplay = onReplay;
    this.onMainMenu = onMainMenu;
  }

  render(container, result) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const isFinal = result.levelId >= 5;
    const is3D = result.levelId === 6;

    const panel = createEl('section', {
      className: 'menu-panel',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Level Completed' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(
      createEl('h2', {
        className: 'panel-title',
        text: is3D
          ? '3D REACTOR STABILIZED'
          : isFinal
            ? 'GRID RESTORED'
            : `Sector 0${result.levelId} Stabilized`,
      })
    );
    header.appendChild(
      createEl('span', {
        className: 'level-code',
        text: '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars),
      })
    );

    const msg = createEl('p', {
      className: 'menu-tagline',
      text: is3D
        ? 'TURBINE CAVERN ONLINE. You balanced the 3D Gear Reactor under full plasma overdrive.'
        : isFinal
          ? 'YOU HAVE MASTERED THE CONDUIT ABACUS. All substation relay trenches and central reactor cores are now online.'
          : `${result.levelName} balanced cleanly. Energy bridges locked across all columns.`,
    });

    const metrics = createEl('div', { className: 'result-metrics' });
    const addMetric = (label, value) => {
      const box = createEl('div', { className: 'metric-box' });
      box.appendChild(createEl('div', { className: 'metric-label', text: label }));
      box.appendChild(createEl('div', { className: 'metric-value', text: String(value) }));
      metrics.appendChild(box);
    };
    addMetric('SCORE', result.score);
    addMetric('TIME', formatTime(result.elapsedSeconds));
    addMetric('MOVES', result.moves);

    let breakdownEl = null;
    if (result.breakdown) {
      const b = result.breakdown;
      breakdownEl = createEl('p', {
        className: 'menu-tagline mono',
        text: `Base ${b.base} + Time ${b.timeBonus} + Energy ${b.energyBonus} - Overpar ${b.movePenalty}`,
      });
    }

    const actions = createEl('div', { className: 'action-row' });
    const menuBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Main Menu',
      attrs: { type: 'button' },
    });
    menuBtn.addEventListener('click', () => this.onMainMenu());

    const replayBtn = createEl('button', {
      className: 'btn',
      text: isFinal ? 'Restart Reactor' : 'Replay Sector',
      attrs: { type: 'button' },
    });
    replayBtn.addEventListener('click', () => this.onReplay(result.levelId));

    actions.append(menuBtn, replayBtn);

    let primaryBtn = replayBtn;
    if (result.levelId < 6) {
      const nextBtn = createEl('button', {
        className: 'btn btn-success',
        text: result.levelId === 5 ? 'Enter 3D Gear Reactor' : `Next: Sector 0${result.levelId + 1}`,
        attrs: { type: 'button' },
      });
      nextBtn.addEventListener('click', () => this.onNextLevel(result.levelId + 1));
      actions.appendChild(nextBtn);
      primaryBtn = nextBtn;
    }

    if (breakdownEl) {
      panel.append(header, msg, metrics, breakdownEl, actions);
    } else {
      panel.append(header, msg, metrics, actions);
    }
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    primaryBtn.focus();
  }
}
