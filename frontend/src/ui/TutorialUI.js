import { createEl } from '../utils/helpers.js';

export class TutorialUI {
  constructor({ onBack, onStartGuided }) {
    this.onBack = onBack;
    this.onStartGuided = onStartGuided;
    this.bannerEl = null;
  }

  _buildGuideDiagram(kind) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 260 88');
    svg.setAttribute('class', 'guide-diagram-svg');
    svg.setAttribute('aria-hidden', 'true');

    const rail = (y) => {
      const l = document.createElementNS(svgNS, 'line');
      l.setAttribute('x1', '20');
      l.setAttribute('y1', String(y));
      l.setAttribute('x2', '240');
      l.setAttribute('y2', String(y));
      l.setAttribute('stroke', '#3478FF');
      l.setAttribute('stroke-width', '5');
      l.setAttribute('stroke-linecap', 'round');
      return l;
    };

    if (kind === 'slide') {
      svg.appendChild(rail(52));
      for (const sx of [60, 130, 200]) {
        const sock = document.createElementNS(svgNS, 'circle');
        sock.setAttribute('cx', String(sx));
        sock.setAttribute('cy', '52');
        sock.setAttribute('r', '7');
        sock.setAttribute('fill', '#080D1B');
        sock.setAttribute('stroke', '#00E5FF');
        sock.setAttribute('stroke-width', '2');
        svg.appendChild(sock);
      }
      const arrow = document.createElementNS(svgNS, 'path');
      arrow.setAttribute('d', 'M70 26 Q130 6 192 28');
      arrow.setAttribute('fill', 'none');
      arrow.setAttribute('stroke', '#00E5FF');
      arrow.setAttribute('stroke-width', '3');
      arrow.setAttribute('class', 'guide-flow-arrow');
      svg.appendChild(arrow);

      const head = document.createElementNS(svgNS, 'polygon');
      head.setAttribute('points', '198,32 184,29 191,20');
      head.setAttribute('fill', '#66F2A3');
      svg.appendChild(head);

      const bead = document.createElementNS(svgNS, 'circle');
      bead.setAttribute('cx', '60');
      bead.setAttribute('cy', '52');
      bead.setAttribute('r', '15');
      bead.setAttribute('fill', '#FF6B6B');
      bead.setAttribute('stroke', '#EAF2FF');
      bead.setAttribute('stroke-width', '2');
      bead.setAttribute('class', 'guide-slide-bead');
      svg.appendChild(bead);
    } else if (kind === 'sum') {
      const col = document.createElementNS(svgNS, 'rect');
      col.setAttribute('x', '96');
      col.setAttribute('y', '10');
      col.setAttribute('width', '68');
      col.setAttribute('height', '68');
      col.setAttribute('rx', '10');
      col.setAttribute('fill', 'rgba(102, 242, 163, 0.14)');
      col.setAttribute('stroke', '#66F2A3');
      col.setAttribute('stroke-width', '2');
      svg.appendChild(col);

      for (const [txt, y, colr] of [
        ['REQ 3', 28, '#00E5FF'],
        ['+2  &  -1', 49, '#EAF2FF'],
        ['✓ SUM 3', 68, '#66F2A3'],
      ]) {
        const t = document.createElementNS(svgNS, 'text');
        t.setAttribute('x', '130');
        t.setAttribute('y', String(y));
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('fill', colr);
        t.setAttribute('font-size', '11');
        t.setAttribute('font-family', 'JetBrains Mono, monospace');
        t.setAttribute('font-weight', '700');
        t.textContent = txt;
        svg.appendChild(t);
      }
    } else if (kind === 'polarity') {
      svg.appendChild(rail(26));
      svg.appendChild(rail(64));
      const beam = document.createElementNS(svgNS, 'line');
      beam.setAttribute('x1', '130');
      beam.setAttribute('y1', '26');
      beam.setAttribute('x2', '130');
      beam.setAttribute('y2', '64');
      beam.setAttribute('stroke', '#66F2A3');
      beam.setAttribute('stroke-width', '5');
      beam.setAttribute('class', 'guide-bridge-pulse');
      svg.appendChild(beam);

      for (const [cy, fill, label] of [
        [26, '#FF6B6B', '+'],
        [64, '#39D9FF', '-'],
      ]) {
        const c = document.createElementNS(svgNS, 'circle');
        c.setAttribute('cx', '130');
        c.setAttribute('cy', String(cy));
        c.setAttribute('r', '14');
        c.setAttribute('fill', fill);
        c.setAttribute('stroke', '#66F2A3');
        c.setAttribute('stroke-width', '2.5');
        svg.appendChild(c);

        const t = document.createElementNS(svgNS, 'text');
        t.setAttribute('x', '130');
        t.setAttribute('y', String(cy + 4));
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('fill', '#080D1B');
        t.setAttribute('font-size', '14');
        t.setAttribute('font-weight', '700');
        t.textContent = label;
        svg.appendChild(t);
      }
    } else {
      svg.appendChild(rail(50));
      const zone = document.createElementNS(svgNS, 'rect');
      zone.setAttribute('x', '78');
      zone.setAttribute('y', '24');
      zone.setAttribute('width', '104');
      zone.setAttribute('height', '48');
      zone.setAttribute('rx', '8');
      zone.setAttribute('fill', 'rgba(240, 68, 200, 0.2)');
      zone.setAttribute('stroke', '#FFB547');
      zone.setAttribute('stroke-width', '2');
      zone.setAttribute('stroke-dasharray', '5 4');
      zone.setAttribute('class', 'guide-surge-pulse');
      svg.appendChild(zone);

      const bolt = document.createElementNS(svgNS, 'polyline');
      bolt.setAttribute('points', '94,50 116,40 128,58 148,42 166,50');
      bolt.setAttribute('fill', 'none');
      bolt.setAttribute('stroke', '#F044C8');
      bolt.setAttribute('stroke-width', '3');
      svg.appendChild(bolt);
    }

    return svg;
  }

  renderHowToPlay(container) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel is-wide',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'How to Play' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'Game Guidelines & Visual Guide' }));
    const backBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Main Menu',
      attrs: { type: 'button' },
    });
    backBtn.addEventListener('click', () => this.onBack());
    header.appendChild(backBtn);

    const guidelinesBanner = createEl('div', { className: 'guidelines-banner' });
    for (const [title, desc] of [
      ['GOAL', 'Balance every column sum (REQ) and ignite all opposite-polarity bridges before time or energy hits 0.'],
      ['COLLISION', 'Beads slide only on their own horizontal conduit and cannot pass other beads or amber barriers.'],
      ['CONTROLS', 'Drag with mouse/touch, or press Tab/Arrows/WASD to slide · M mute · H hint · R restart.'],
    ]) {
      const chip = createEl('div', { className: 'guideline-chip' });
      chip.appendChild(createEl('strong', { text: title }));
      chip.appendChild(document.createTextNode(desc));
      guidelinesBanner.appendChild(chip);
    }

    const steps = createEl('div', { className: 'tutorial-steps guide-grid' });
    const entries = [
      {
        kind: 'slide',
        title: '1. Follow the Guide Arrow & Slide Beads',
        body: 'Drag beads horizontally along their glowing plasma conduit—or use Arrow / WASD keys. In Sector 01, animated energy arrows point directly to each target slot.',
      },
      {
        kind: 'sum',
        title: '2. Balance Every Column Sum',
        body: 'Each vertical relay channel displays REQ (target sum) above and SUM below. Align beads so every column equals its target simultaneously.',
      },
      {
        kind: 'polarity',
        title: '3. Pair Opposite Polarities (+ & -)',
        body: 'Align a Red (+) Positive bead with a Cyan (-) Negative bead on bridge sockets to ignite a green Stable Electrical Bridge.',
      },
      {
        kind: 'surge',
        title: '4. Evade Surges & Insulator Barriers',
        body: 'Amber warning zones count down before magenta surges discharge. Keep unstabilized beads out of active surges and plan around ceramic barriers.',
      },
    ];

    for (const entry of entries) {
      const card = createEl('div', { className: 'tutorial-step guide-card' });
      card.appendChild(this._buildGuideDiagram(entry.kind));
      card.appendChild(createEl('h3', { text: entry.title }));
      card.appendChild(createEl('p', { text: entry.body }));
      steps.appendChild(card);
    }

    const actions = createEl('div', { className: 'action-row' });
    const playBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Play Guided Sector 01 →',
      attrs: { type: 'button' },
    });
    playBtn.addEventListener('click', () => this.onStartGuided?.());
    actions.append(playBtn);

    panel.append(header, guidelinesBanner, steps, actions);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    playBtn.focus();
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
