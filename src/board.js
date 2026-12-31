// Plateau interactif (chessground) piloté par chess.js.
import { Chessground } from 'chessground';
import { Chess } from 'chess.js';
import { gameStatus } from './game-session.js';
import { BoardGrid } from './board-grid.js';
import { legalDests, matchingMoves, playableMoves, positionLabel } from './board-input.js';
import { QUALITY, TARGET } from './colors.js';
import 'chessground/assets/chessground.base.css';
import 'chessground/assets/chessground.cburnett.css';

const COLOR = { w: 'white', b: 'black' };

export class Board {
  constructor(el, { onMove }) {
    this.onMove = onMove;
    const root = el.closest('.board-col');
    this.grid = new BoardGrid(root.querySelector('#board-grid'), square => this.activate(square), () => this.cancel());
    this.status = root.querySelector('#board-status');
    this.input = root.querySelector('#move-input');
    this.submit = root.querySelector('#move-form button[type=submit]');
    this.dialog = document.getElementById('promo-dlg');
    this.input.form.onsubmit = e => {
      e.preventDefault();
      if (!this.play(this.input.value)) {
        this.input.setAttribute('aria-invalid', 'true');
        this.input.select();
      }
    };
    this.input.oninput = () => this.input.removeAttribute('aria-invalid');
    const help = root.querySelector('#board-help');
    help.onclick = () => {
      help.focus();
      document.getElementById('board-help-dlg').showModal();
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.cg = Chessground(el, {
      orientation: 'white',
      animation: { enabled: !reduced.matches, duration: 160 },
      highlight: { lastMove: true, check: true },
      premovable: { enabled: false },
      drawable: {
        enabled: true,
        brushes: {
          green: { key: 'g', color: '#15781B', opacity: 0.85, lineWidth: 10 },
          red: { key: 'r', color: '#d32f2f', opacity: 0.85, lineWidth: 10 },
          blue: { key: 'b', color: '#1565c0', opacity: 0.85, lineWidth: 10 },
          yellow: { key: 'y', color: '#e6a100', opacity: 0.9, lineWidth: 10 },
          paleBlue: { key: 'pb', color: '#003088', opacity: 0.4, lineWidth: 15 },
          paleGreen: { key: 'pg', color: '#15781B', opacity: 0.4, lineWidth: 15 },
          paleRed: { key: 'pr', color: '#d32f2f', opacity: 0.35, lineWidth: 15 },
          paleGrey: { key: 'pgr', color: '#4a4a4a', opacity: 0.35, lineWidth: 15 },
          target: { key: 'tg', color: TARGET, opacity: 0.85, lineWidth: 9 },
          // Une brosse par niveau de qualité (rouge → vert) pour les flèches de l'explorateur
          ...Object.fromEntries(QUALITY.map((c, i) => ['q' + i, { key: 'q' + i, color: c, opacity: 0.88, lineWidth: 10 }])),
        },
      },
      movable: { free: false, showDests: true },
      events: {
        // Les événements des boutons remontent au damier natif, qui conserve
        // le glisser, le toucher et les annotations. Éviter la double lecture des coordonnées.
        insert: ({ board, container }) => {
          board.append(this.grid.el);
          for (const child of container.children) {
            if (child !== board) child.setAttribute('aria-hidden', 'true');
          }
        },
      },
    });
    reduced.addEventListener('change', () => this.cg.set({ animation: { enabled: !reduced.matches } }));

    // Le clic et le glisser restent gérés par Chessground. Relire sa sélection
    // après ses gestionnaires, y compris si un glisser finit hors du plateau.
    const sync = () => {
      if (!this.chess || this.selected === this.cg.state.selected) return;
      this.updateSelection();
      if (this.selected) this.grid.current.focus({ preventScroll: true });
    };
    el.addEventListener('mousedown', sync);
    el.addEventListener('touchstart', sync, { passive: true });
    document.addEventListener('mouseup', sync);
    document.addEventListener('touchend', sync);
    el.addEventListener('touchcancel', () => this.cancel());
  }

  /** interactive: false (lecture seule), 'turn' (camp au trait), 'w' ou 'b'. */
  set(fen, options = {}) {
    if (this.dialog.open) this.dialog.close();
    this.cg.cancelMove();
    this.fen = fen;
    this.options = options;
    this.chess = new Chess(fen);
    const status = options.status ?? gameStatus([{ fen }], 0);
    this.moves = playableMoves(this.chess, { interactive: options.interactive, over: options.over ?? status.over });
    this.dests = legalDests(this.moves);
    this.label = positionLabel(this.chess, { ...options, status });
    if (!this.moves.length && !status.over) this.label += ' · Lecture seule';
    this.input.readOnly = !this.moves.length;
    this.submit.disabled = this.input.readOnly;
    this.input.value = '';
    this.input.removeAttribute('aria-invalid');
    this.draw();
    this.cg.setAutoShapes([]);
  }

  draw() {
    const turn = COLOR[this.chess.turn()];
    const moves = this.moves;
    this.cg.set({
      fen: this.fen, turnColor: turn,
      check: this.chess.inCheck() ? turn : false,
      lastMove: this.options.lastMove,
      movable: {
        color: moves.length ? turn : undefined,
        dests: this.dests,
        // Chessground diffère ce rappel. Un changement de position l'invalide,
        // même si la nouvelle partie commence sur une FEN identique.
        events: { after: (from, to) => { if (moves === this.moves) this.play(from + to); } },
      },
    });
    this.updateSelection();
  }

  updateSelection(message) {
    this.selected = this.cg.state.selected;
    if (this.selected) this.grid.moveCursor(this.selected);
    this.grid.render(this.chess, this.orientationColor, this.selected, this.dests, !this.moves.length);
    const text = message || (this.selected ? this.selected + ' sélectionnée' : this.label);
    if (this.status.textContent !== text) this.status.textContent = text;
  }

  cancel() {
    this.cg.cancelMove();
    this.updateSelection();
  }

  activate(square) {
    if (!this.moves.length) return this.updateSelection();
    if (this.selected === square) return this.cancel();
    if (this.chess.get(square)?.color === this.chess.turn()) {
      this.cg.cancelMove();
      this.cg.selectSquare(square);
      this.updateSelection();
    } else if (this.selected) this.play(this.selected + square);
    else this.updateSelection('Sélectionnez une pièce · ' + this.label);
  }

  play(text) {
    const choices = matchingMoves(this.moves, text);
    if (!choices.length) {
      this.updateSelection(this.moves.length ? 'Coup interdit ou notation incorrecte · ' + this.label : this.label);
      return false;
    }
    this.cg.cancelMove();
    this.grid.moveCursor(choices[0].to);
    if (choices.length === 1) this.commit(choices[0]);
    else {
      // Annuler le déplacement visuel anticipé de Chessground. La session
      // reste intacte tant que la pièce n'a pas été choisie.
      this.draw();
      this.choosePromotion(choices);
    }
    return true;
  }

  commit(move) {
    const moves = this.moves;
    this.onMove(move.lan);
    // Un exercice peut attendre Stockfish avant de valider le coup.
    if (this.moves === moves) this.set(this.fen, { ...this.options, interactive: false });
  }

  choosePromotion(choices) {
    const dlg = this.dialog;
    const glyphs = choices[0].color === 'w' ? '♕♖♗♘' : '♛♜♝♞';
    dlg.querySelector('h2').textContent = 'Promotion en ' + choices[0].to;
    dlg.querySelector('.promo-row').replaceChildren(...['Dame', 'Tour', 'Fou', 'Cavalier'].map((name, i) => {
      const button = document.createElement('button');
      const move = choices.find(m => m.promotion === 'qrbn'[i]);
      // WebKit sur Mac peut sinon sauter les quatre choix avec Tab.
      button.tabIndex = 0;
      button.dataset.p = move.promotion;
      button.innerHTML = '<span aria-hidden="true">' + glyphs[i] + '</span>' + name;
      button.onclick = () => {
        if (!dlg.open || !this.moves.includes(move)) return;
        dlg.close();
        this.commit(move);
      };
      return button;
    }));
    const cancel = () => {
      dlg.close();
      this.updateSelection('Promotion annulée · ' + this.label);
    };
    dlg.querySelector('#promo-cancel').onclick = cancel;
    dlg.oncancel = e => { e.preventDefault(); cancel(); };
    dlg.showModal();
  }

  shapes(list) { this.cg.setAutoShapes(list || []); }
  flip() { this.setOrientation(this.orientationColor === 'w' ? 'b' : 'w'); }
  setOrientation(color) {
    const orientation = COLOR[color] || color;
    if (this.cg.state.orientation === orientation) return;
    this.cg.cancelMove();
    const restoreFocus = this.grid.el.contains(document.activeElement);
    this.cg.set({ orientation });
    this.onOrientation?.();
    if (this.chess) this.updateSelection((this.orientationColor === 'w' ? 'Blancs' : 'Noirs') + ' en bas · ' + this.label);
    if (restoreFocus) this.grid.current.focus();
  }
  get orientationColor() { return this.cg.state.orientation === 'white' ? 'w' : 'b'; }
}
