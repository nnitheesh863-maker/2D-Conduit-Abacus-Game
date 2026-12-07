import { createEl } from '../utils/helpers.js';

export class TutorialUI {
  constructor({ onBack }) {
    this.onBack = onBack;
    this.bannerEl = null;
  }

  renderHowToPlay(container) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel is-wide',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'How to Play' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Substation Manual' }));
    const backBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Back to Menu',
      attrs: { type: 'button' },
    });
    backBtn.addEventListener('click', () => this.onBack());
    header.appendChild(backBtn);

    const steps = createEl('div', { className: 'tutorial-steps' });
    const entries = [
      {
        title: '1. Slide Plasma Beads Horizontally',
        body: 'Drag any bead with mouse or touch along its horizontal plasma conduit. On keyboard, use ArrowUp / ArrowDown (or Tab) to select a bead, then ArrowLeft / ArrowRight (or A / D) to slide it between relay columns.',
      },
      {
        title: '2. Balance Every Column Sum',
        body: 'Each vertical relay column displays a Target Sum at the top and its Current Sum at the bottom. Beads resting in a column add their numeric values together. Match all column targets simultaneously.',
      },
      {
        title: '3. Pair Opposite Polarities to Form Bridges',
        body: 'Red (+) Positive beads and Cyan (-) Negative beads aligned vertically across designated bridge sockets generate a glowing green Stable Electrical Bridge. Same-polarity pairs (+/+ or -/-) trigger a mismatch and will not conduct.',
      },
      {
        title: '4. Evade Electrical Surges & Obstacles',
        body: 'High-voltage surges always display an amber warning phase before discharging in magenta. Keep beads clear of active surge zones and moving arc dampers to preserve Substation Energy before the countdown expires.',
      },
    ];

    for (const entry of entries) {
      const card = createEl('div', { className: 'tutorial-step' });
      card.appendChild(createEl('h3', { text: entry.title }));
      card.appendChild(createEl('p', { text: entry.body }));
      steps.appendChild(card);
    }

    panel.append(header, steps);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    backBtn.focus();
  }

  renderCredits(container, leaderboard = []) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Credits and Leaderboard' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Grid Telemetry & Credits' }));
    const backBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Close',
      attrs: { type: 'button' },
    });
    backBtn.addEventListener('click', () => this.onBack());
    header.appendChild(backBtn);

    const about = createEl('div', { className: 'tutorial-step' });
    about.appendChild(createEl('h3', { text: 'G1203: Conduit Abacus' }));
    about.appendChild(
      createEl('p', {
        text: 'Built with HTML5 Canvas 2D, custom physics & collision simulation, Web Audio API synthesis, Express REST API, MongoDB persistence, and optional Socket.IO telemetry.',
      })
    );

    const lbTitle = createEl('h3', {
      text: 'Top Substation Operators',
      attrs: { style: 'margin-top: 16px; color: var(--cyan); font-size: 0.95rem;' },
    });
    const list = createEl('div', { className: 'leaderboard-list' });
    if (leaderboard.length === 0) {
      list.appendChild(
        createEl('div', {
          className: 'leaderboard-item',
          text: 'No remote records synced yet — play sectors to set records.',
        })
      );
    } else {
      leaderboard.slice(0, 6).forEach((entry, idx) => {
        const row = createEl('div', { className: 'leaderboard-item' });
        row.appendChild(
          createEl('span', { text: `#${idx + 1} ${entry.callsign || 'Operator'}` })
        );
        row.appendChild(createEl('span', { text: `${entry.totalScore || entry.score || 0} pts` }));
        list.appendChild(row);
      });
    }

    panel.append(header, about, lbTitle, list);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    backBtn.focus();
  }

  showLiveHint(message, stepIndex = 0, totalSteps = 4) {
    this.hideLiveHint();
    if (!message) return;
    const banner = createEl('div', { className: 'tutorial-banner' });
    const step = createEl('strong', {
      text: `GUIDE ${Math.min(stepIndex + 1, totalSteps)}/${totalSteps}: `,
    });
    banner.append(step, document.createTextNode(message));
    document.body.appendChild(banner);
    this.bannerEl = banner;
  }

  hideLiveHint() {
    if (this.bannerEl) {
      this.bannerEl.remove();
      this.bannerEl = null;
    }
  }
}
