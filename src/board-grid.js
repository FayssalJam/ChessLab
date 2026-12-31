import { SQUARES } from 'chess.js';
import { squareLabel } from './board-input.js';

// Les mêmes boutons sont réutilisés à chaque changement d’orientation.
// Un seul bouton dans l'ordre de tabulation, les flèches suivent l'écran.
export class BoardGrid {
  constructor(el, activate, cancel) {
    this.el = el;
    this.buttons = [];
    this.cursor = 'e2';
    for (let row = 0; row < 8; row++) {
      const line = document.createElement('div');
      line.setAttribute('role', 'row');
      el.append(line);
      for (let col = 0; col < 8; col++) {
        const cell = document.createElement('div');
        cell.setAttribute('role', 'gridcell');
        const button = document.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.onclick = e => {
          // Un clic physique a déjà été traité sur mousedown ou touchstart.
          if (!e.detail || !e.isTrusted) activate(button.dataset.square);
        };
        button.onfocus = () => this.moveCursor(button.dataset.square);
        cell.append(button);
        line.append(cell);
        this.buttons.push(button);
      }
    }
    el.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const i = this.buttons.indexOf(e.target);
      const col = i % 8;
      const steps = {
        ArrowLeft: col ? -1 : 0, ArrowRight: col < 7 ? 1 : 0,
        ArrowUp: -8, ArrowDown: 8, Home: -col, End: 7 - col,
      };
      if (e.key === 'Escape') cancel();
      else if (Object.hasOwn(steps, e.key)) this.buttons[i + steps[e.key]]?.focus();
      else if (!(e.repeat && (e.key === 'Enter' || e.key === ' '))) return;
      e.preventDefault();
    });
  }

  moveCursor(square) {
    this.cursor = square;
    const target = this.buttons.find(b => b.dataset.square === square);
    if (!target || target === this.current) return;
    if (this.current) this.current.tabIndex = -1;
    target.tabIndex = 0;
    this.current = target;
    if (this.el.contains(document.activeElement)) target.focus();
  }

  render(chess, orientation, selected, dests, readOnly) {
    const white = orientation === 'w';
    this.el.setAttribute('aria-label', 'Échiquier, ' + (white ? 'Blancs' : 'Noirs') + ' en bas');
    this.el.setAttribute('aria-readonly', String(readOnly));
    const targets = dests.get(selected) || [];
    this.buttons.forEach((button, i) => {
      const square = SQUARES[white ? i : 63 - i];
      button.dataset.square = square;
      button.setAttribute('aria-label', squareLabel(square, chess.get(square)) +
        (targets.includes(square) ? ', destination possible' : ''));
      button.setAttribute('aria-disabled', String(readOnly));
      button.setAttribute('aria-pressed', String(square === selected));
    });
    this.moveCursor(this.cursor);
  }
}
