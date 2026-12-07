import { createEl } from '../utils/helpers.js';

export class SettingsMenu {
  constructor({ onUpdateSettings, onUpdateCallsign, onResetProgress, onBack }) {
    this.onUpdateSettings = onUpdateSettings;
    this.onUpdateCallsign = onUpdateCallsign;
    this.onResetProgress = onResetProgress;
    this.onBack = onBack;
  }

  render(container, { settings, callsign }) {
    container.innerHTML = '';
    const backdrop = createEl('div', { className: 'menu-backdrop' });
    const panel = createEl('section', {
      className: 'menu-panel',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' },
    });

    const header = createEl('div', { className: 'panel-header' });
    header.appendChild(createEl('h2', { className: 'panel-title', text: 'System Settings' }));
    const backBtn = createEl('button', {
      className: 'btn btn-ghost',
      text: 'Back',
      attrs: { type: 'button' },
    });
    backBtn.addEventListener('click', () => this.onBack());
    header.appendChild(backBtn);

    const group = createEl('div', { className: 'settings-group' });

    const callsignRow = createEl('label', { className: 'setting-row' });
    callsignRow.appendChild(createEl('span', { text: 'Operator Callsign' }));
    const callsignInput = createEl('input', {
      attrs: { type: 'text', maxlength: '18', value: callsign || 'OP-1000' },
    });
    callsignInput.addEventListener('change', () => {
      const cleaned = callsignInput.value.trim().slice(0, 18) || 'OP-1000';
      callsignInput.value = cleaned;
      this.onUpdateCallsign(cleaned);
    });
    callsignRow.appendChild(callsignInput);
    group.appendChild(callsignRow);

    const makeRangeRow = (label, key, value) => {
      const row = createEl('label', { className: 'setting-row' });
      row.appendChild(createEl('span', { text: label }));
      const input = createEl('input', {
        attrs: { type: 'range', min: '0', max: '1', step: '0.05', value: String(value) },
      });
      input.addEventListener('input', () => {
        this.onUpdateSettings({ [key]: Number(input.value) });
      });
      row.appendChild(input);
      return row;
    };

    group.appendChild(makeRangeRow('Master Volume', 'masterVolume', settings.masterVolume));
    group.appendChild(makeRangeRow('Effects Volume', 'sfxVolume', settings.sfxVolume));
    group.appendChild(makeRangeRow('Substation Ambience', 'musicVolume', settings.musicVolume));

    const makeToggleRow = (label, key, checked) => {
      const row = createEl('label', { className: 'setting-row' });
      row.appendChild(createEl('span', { text: label }));
      const input = createEl('input', { attrs: { type: 'checkbox' } });
      input.checked = Boolean(checked);
      input.addEventListener('change', () => {
        this.onUpdateSettings({ [key]: input.checked });
      });
      row.appendChild(input);
      return row;
    };

    group.appendChild(makeToggleRow('Mute All Audio', 'muted', settings.muted));
    group.appendChild(makeToggleRow('Reduced Motion Effects', 'reducedMotion', settings.reducedMotion));
    group.appendChild(makeToggleRow('Show Tutorial Hints', 'showHints', settings.showHints));

    const footer = createEl('div', { className: 'action-row' });
    const resetBtn = createEl('button', {
      className: 'btn btn-danger',
      text: 'Reset Local Save',
      attrs: { type: 'button' },
    });
    resetBtn.addEventListener('click', () => this.onResetProgress());

    const doneBtn = createEl('button', {
      className: 'btn btn-primary',
      text: 'Apply & Return',
      attrs: { type: 'button' },
    });
    doneBtn.addEventListener('click', () => this.onBack());

    footer.append(resetBtn, doneBtn);
    panel.append(header, group, footer);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
    doneBtn.focus();
  }
}
