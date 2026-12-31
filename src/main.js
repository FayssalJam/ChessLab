import './style.css';
import { escapeHtml as esc } from './html.js';
import { GameSession } from './game-session.js';
import { snapshot } from './backup.js';
import { local } from './local-data.js';
import { setupBackups } from './backup-dialog.js';
import { Board } from './board.js';
import { START_FEN, moveNumberPrefix } from './core.js';
import { engine, fmtScore, scoreCp, winChance } from './engine.js';
import { settings, saveSettings, SPEEDS, rangeLabel, RATING_BANDS } from './settings.js';
import { login, logout, handleRedirect, cachedAccount, refreshAccount, mainRating } from './lichess.js';
import { explorerPanel } from './panels/explorer-panel.js';
import { repertoirePanel } from './panels/repertoire-panel.js';
import { analysisPanel } from './panels/analysis-panel.js';
import { lessonsPanel } from './panels/lessons-panel.js';
import { trainingPanel } from './panels/training-panel.js';

const $ = (s) => document.querySelector(s);

class App {
  constructor() {
    this.session = local.session ?? new GameSession();
    this.listeners = { position: new Set(), eval: new Set() };
    this.interceptor = null;
    this.engineOwner = null; // 'analysis' par défaut ; un exercice peut le réserver
    this.lastEval = null;
    this.board = new Board($('#board'), { onMove: (uci) => this.userMove(uci) });
    this.board.setOrientation(local.data.game?.orientation ?? settings.color);
    this.board.onOrientation = () => this.saveGame();
  }

  get line() { return this.session.line; }
  get idx() { return this.session.idx; }
  fen() { return this.session.current.fen; }
  turn() { return this.fen().split(' ')[1]; }
  on(evt, cb) { this.listeners[evt].add(cb); return () => this.listeners[evt].delete(cb); }
  emit(evt, ...a) { for (const cb of this.listeners[evt]) cb(...a); }

  userMove(uci) {
    if (this.interceptor) { this.interceptor(uci); return; }
    if (!this.play(uci)) this.refresh();
  }

  play(move) {
    let m;
    try { m = this.session.play(move); } catch { return null; }
    this.goto(this.idx);
    return m;
  }

  goto(i) {
    this.session.goto(i);
    this.saveGame();
    this.refresh();
    this.emit('position', this.fen());
  }

  saveGame() {
    if (this.engineOwner === 'exercise' || this.engineOwner === 'repertoire') return;
    local.save('game', snapshot(this.session, this.board.orientationColor));
  }

  refreshBoard() {
    const cur = this.session.current;
    this.board.set(cur.fen, {
      lastMove: cur.from ? [cur.from, cur.to] : undefined, san: cur.san,
      status: this.session.status(), interactive: this.boardSide?.(),
    });
  }

  refresh() {
    this.refreshBoard();
    this.renderMoves();
    this.runEval();
  }

  load(fen, moves = []) {
    try { this.session = new GameSession(fen, moves); }
    catch (error) { this.toast(error.message); return false; }
    this.goto(this.idx);
    return true;
  }

  visit(fen, moves) {
    if (this.session.root.fen !== fen) return this.load(fen, moves);
    try { this.session.visit(moves); }
    catch (error) { this.toast(error.message); return false; }
    this.goto(this.idx);
    return true;
  }
  setShapes(s) { this.board.shapes(s); }

  renderMoves() {
    const moves = $('#moves'), branches = $('#branches');
    moves.replaceChildren();
    branches.replaceChildren();
    const base = this.session.root.fen;
    const locked = Boolean(this.interceptor || this.engineOwner);
    for (const button of document.querySelectorAll('.controls [id^="nav-"]')) button.disabled = Boolean(this.interceptor);
    $('#export-btn').disabled = locked;
    $('#load-btn').disabled = locked;
    for (let i = 0; i < this.line.length; i++) {
      const node = this.line[i];
      if (i > 0) {
        const number = moveNumberPrefix(base, i - 1);
        if (number) {
          const label = document.createElement('span');
          label.className = 'num';
          label.textContent = number;
          moves.append(label);
        }
        const move = document.createElement('button');
        move.className = 'mv' + (i === this.idx ? ' cur' : '');
        move.textContent = node.san;
        move.disabled = locked;
        move.onclick = () => { if (!this.interceptor) this.goto(i); };
        moves.append(move);
      }
      if (node.children.length < 2 || locked) continue;
      const group = document.createElement('div');
      group.className = 'branch-group';
      group.textContent = moveNumberPrefix(base, i, true);
      for (const [j, child] of node.children.entries()) {
        const choice = document.createElement('button');
        choice.textContent = child.san;
        choice.setAttribute('aria-pressed', String(child === this.line[i + 1]));
        choice.onclick = () => {
          if (this.interceptor) return;
          this.session.select(i, j);
          this.goto(this.idx);
        };
        group.append(choice);
      }
      branches.append(group);
    }
    $('#line-comment').textContent = locked ? '' : this.session.current.comment || '';
    const cur = moves.querySelector('.cur');
    if (cur) moves.scrollTop = cur.offsetTop - moves.clientHeight / 2;
  }
  // Évaluation continue (barre d'éval + lignes pour le panneau Analyse)
  runEval() {
    const revision = this.evalRevision = (this.evalRevision || 0) + 1;
    const status = this.session.status();
    const fen = this.fen();
    const label = $('#eval-text');
    const fill = $('#eval-fill');
    const clear = message => {
      this.lastEval = null;
      this.evalMessage = message;
      label.textContent = '';
      $('#eval-bar').style.visibility = 'hidden';
      fill.hidden = true;
      fill.style.removeProperty('width');
      this.emit('eval', fen, []);
    };
    const display = width => {
      fill.style.width = width;
      fill.hidden = false;
      $('#eval-bar').style.visibility = 'visible';
    };
    if (this.engineOwner) {
      clear(this.engineOwner === 'review' ? 'Revue en cours…' : '');
      return;
    }
    if (status.over) {
      engine.stop();
      clear('Partie terminée');
      if (status.mate) display(this.turn() === 'w' ? '0%' : '100%');
      label.textContent = status.mate ? 'Mat' : 'Nulle' + (status.reason ? ' · ' + status.reason : '');
      return;
    }
    const prefix = status.claimable ? `Nulle réclamable · ${status.reason} · ` : '';
    clear('Analyse…');
    label.textContent = prefix + 'Analyse…';
    engine.analyze(fen, { depth: settings.engineDepth, multipv: 3, ...this.session.history() }, (lines) => {
      if (revision !== this.evalRevision || this.engineOwner || !lines.length) return;
      this.lastEval = { fen, lines };
      const { score, depth } = lines[0];
      display((winChance(scoreCp(score)) * 100).toFixed(1) + '%');
      label.textContent = prefix + `${fmtScore(score)}  (prof. ${depth})`;
      this.emit('eval', fen, lines);
    }).catch(() => {
      if (revision !== this.evalRevision || this.engineOwner) return;
      clear('Stockfish indisponible');
      label.textContent = prefix + this.evalMessage + ' ';
      const retry = document.createElement('button');
      retry.textContent = 'Relancer l’analyse';
      retry.onclick = () => { if (revision === this.evalRevision) this.runEval(); };
      label.append(retry);
    });
  }
  /** Réserve le moteur (exercices, partie contre l'ordinateur) ; null pour le rendre à l'analyse. */
  claimEngine(owner, side) {
    this.engineOwner = owner;
    if (this.boardSide !== side) {
      this.boardSide = side;
      this.refreshBoard();
    }
    if (owner) engine.stop();
    this.runEval();
    this.renderMoves();
  }

  toast(msg, ms = 2600) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toast);
    this._toast = setTimeout(() => t.classList.remove('show'), ms);
  }
}

const app = new App();
setupBackups(() => Boolean(app.interceptor || app.engineOwner || repertoirePanel.ctrl));
window.app = app; // pratique pour déboguer dans la console

// --- Panneaux ---
const panels = {
  explorer: explorerPanel, repertoire: repertoirePanel, analysis: analysisPanel, lessons: lessonsPanel, training: trainingPanel,
};
for (const [id, p] of Object.entries(panels)) p.mount($('#panel-' + id), app);
let active = 'explorer';
function showTab(id) {
  if (panels[active].hide) panels[active].hide();
  active = id;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + id));
  app.setShapes([]);
  if (panels[id].show) panels[id].show();
  try { localStorage.setItem('cc.tab', id); } catch { /* ignore */ }
}
app.showTab = showTab;
document.querySelectorAll('#tabs button').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
app.on('position', (fen) => { if (panels[active].position) panels[active].position(fen); });
app.on('eval', (fen, lines) => { if (panels[active].eval) panels[active].eval(fen, lines); });

// --- Navigation ---
$('#nav-start').onclick = () => !app.interceptor && app.goto(0);
$('#nav-prev').onclick = () => !app.interceptor && app.goto(app.idx - 1);
$('#nav-next').onclick = () => !app.interceptor && app.goto(app.idx + 1);
$('#nav-end').onclick = () => !app.interceptor && app.goto(app.line.length - 1);
$('#flip').onclick = () => app.board.flip();
$('#reset').onclick = () => { if (app.interceptor && panels[active].abort) panels[active].abort(); app.load(START_FEN); };
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.isContentEditable ||
      e.target.closest('input, textarea, select, dialog') || app.interceptor) return;
  if (e.key === 'ArrowLeft') app.goto(app.idx - 1);
  else if (e.key === 'ArrowRight') app.goto(app.idx + 1);
  else if (e.key === 'f') app.board.flip();
  else return;
  e.preventDefault();
});

// --- Charger FEN/PGN ---
$('#export-btn').onclick = () => {
  const blob = new Blob([app.session.toPgn()], { type: 'application/x-chess-pgn' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'chesslab-variantes.pgn';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#load-btn').onclick = () => {
  const d = $('#load-dlg');
  d.innerHTML = `<h2>Charger une position ou une partie</h2>
    <label for="load-txt">FEN ou PGN avec variantes (ou suite de coups : 1.e4 e5 2.Nf3…)</label>
    <textarea id="load-txt" rows="7" placeholder="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"></textarea>
    <div id="load-error" class="err" role="alert"></div>
    <p class="small muted">FEN actuel : <code style="user-select:all">${app.fen()}</code></p>
    <div class="row" style="justify-content:flex-end"><button id="load-cancel">Annuler</button><button class="primary" id="load-ok">Charger</button></div>`;
  d.showModal();
  $('#load-cancel').onclick = () => d.close();
  $('#load-ok').onclick = () => {
    const t = $('#load-txt').value.trim();
    if (!t) return;
    try {
      app.session = /^[rnbqkpRNBQKP1-8]+\//.test(t) ? new GameSession(t) : GameSession.fromPgn(t);
    } catch (error) { $('#load-error').textContent = error.message; return; }
    app.goto(app.idx);
    d.close();
  };
};

// --- Réglages ---
$('#settings-btn').onclick = () => {
  const d = $('#settings-dlg');
  d.innerHTML = `<h2>Réglages</h2>
    <p class="small muted">Votre plage Elo (« mon niveau ») et le niveau cible se règlent directement avec les curseurs de l'onglet <b>Ouvertures</b> : actuellement <b>${rangeLabel(settings.myRange)}</b> et <b>${rangeLabel(settings.targetRange)}</b>.</p>
    <label>Cadences prises en compte</label>
    <div class="row">${SPEEDS.map((s) => `<label style="font-weight:400;margin:0"><input type="checkbox" value="${s}" ${settings.speeds.includes(s) ? 'checked' : ''} class="s-speed"> ${s}</label>`).join('')}</div>
    <label>Je joue principalement avec</label>
    <select id="s-color"><option value="w" ${settings.color === 'w' ? 'selected' : ''}>les Blancs</option><option value="b" ${settings.color === 'b' ? 'selected' : ''}>les Noirs</option></select>
    <label>Minimum de parties pour recommander un coup</label><input id="s-min" type="number" min="5" max="1000" value="${settings.minGames}">
    <label>Profondeur d'analyse Stockfish</label><input id="s-depth" type="number" min="8" max="30" value="${settings.engineDepth}">
    <label>Jeton d'API Lichess (avancé)</label><input id="s-token" type="password" value="${settings.token}" placeholder="lip_…" style="width:100%">
    <p class="small muted">Rempli automatiquement par « Se connecter avec Lichess ». Vous pouvez aussi coller un jeton personnel sans permission (lichess.org/account/oauth/token). Il reste dans votre navigateur.</p>
    <div class="row" style="justify-content:flex-end"><button class="primary" id="s-ok">Enregistrer</button></div>`;
  d.showModal();
  $('#s-ok').onclick = () => {
    const depth = settings.engineDepth;
    saveSettings({
      speeds: [...d.querySelectorAll('.s-speed:checked')].map((x) => x.value),
      color: $('#s-color').value,
      minGames: +$('#s-min').value || 30,
      engineDepth: +$('#s-depth').value || 18,
      token: $('#s-token').value.trim(),
    });
    d.close();
    syncAccount();
    app.board.setOrientation(settings.color);
    app.toast('Réglages enregistrés');
    if (!app.engineOwner && settings.engineDepth !== depth) app.runEval();
    app.emit('position', app.fen());
  };
};

// --- Compte Lichess ---
const PERFS = [['bullet', 'Bullet'], ['blitz', 'Blitz'], ['rapid', 'Rapide'], ['classical', 'Classique'], ['correspondence', 'Correspondance']];
let account = cachedAccount();

function renderAccountBtn() {
  const b = $('#account-btn');
  b.textContent = account ? '♞ ' + account.username : 'Se connecter avec Lichess';
  b.classList.toggle('primary', !account && !settings.token);
}

/** Recharge le profil quand un jeton existe (connexion OAuth ou jeton collé à la main). */
async function syncAccount() {
  if (!settings.token) { account = null; renderAccountBtn(); return; }
  try { account = await refreshAccount(); } catch (e) { account = cachedAccount(); if (!settings.token) app.toast(e.message); }
  renderAccountBtn();
}

/** Règle « mon niveau » sur la tranche Elo du joueur, et le niveau cible un peu au-dessus. */
function applyRating(rating) {
  const i = RATING_BANDS.reduce((acc, b, k) => (rating >= b ? k : acc), 0);
  saveSettings({ myRange: [i, i + 1], targetRange: [Math.min(i + 1, 8), Math.min(i + 3, 9)] });
  app.toast(`Mon niveau : ${rangeLabel(settings.myRange)} · cible : ${rangeLabel(settings.targetRange)}`);
  if (panels[active].show) panels[active].show();
}

function openAccount() {
  if (!account && !settings.token) {
    login().catch(() => app.toast('Connexion impossible dans ce navigateur.'));
    return;
  }
  const d = $('#account-dlg');
  const main = account && mainRating(account);
  d.innerHTML = `<h2>Compte Lichess</h2>
    ${account ? `<p><a href="${esc(account.url)}" target="_blank" rel="noopener"><b>${esc(account.username)}</b></a> est connecté. L'explorateur d'ouvertures et les puzzles utilisent votre compte.</p>
    <div class="row">${PERFS.filter(([k]) => account.perfs[k] && account.perfs[k].games).map(([k, n]) => `<span class="chip">${n} <b>${account.perfs[k].rating}${account.perfs[k].prov ? '?' : ''}</b> <span class="muted">· ${account.perfs[k].games} p.</span></span>`).join('') || '<span class="muted small">Aucune partie classée.</span>'}</div>
    ${main ? `<p><button id="acc-rating">Régler « mon niveau » sur mon Elo ${esc(main.speed)} (${main.rating})</button></p>` : ''}
    <p class="small muted">Les coups les plus joués à chaque niveau sont dans <b>Ouvertures → 📊 Par niveau</b>.</p>` : '<p class="muted">Jeton enregistré, mais le profil est indisponible pour le moment.</p>'}
    <div class="row" style="justify-content:space-between;margin-top:12px"><button id="acc-logout">Se déconnecter</button><button class="primary" id="acc-close">Fermer</button></div>`;
  d.showModal();
  $('#acc-close').onclick = () => d.close();
  $('#acc-logout').onclick = async () => { await logout(); account = null; renderAccountBtn(); d.close(); app.toast('Déconnecté de Lichess'); };
  if (main) $('#acc-rating').onclick = () => applyRating(main.rating);
}
$('#account-btn').onclick = openAccount;
renderAccountBtn();
handleRedirect()
  .then((acc) => {
    if (!acc) return syncAccount();
    account = acc;
    renderAccountBtn();
    const main = mainRating(acc);
    app.toast(`Connecté en tant que ${acc.username}` + (main ? ' — réglez votre niveau depuis votre compte' : ''), 4000);
    if (panels[active].show) panels[active].show();
  })
  .catch((e) => { app.toast(e.message, 4000); renderAccountBtn(); });

let first = 'explorer';
try { first = localStorage.getItem('cc.tab') || 'explorer'; } catch { /* ignore */ }
if (!Object.hasOwn(panels, first)) first = 'explorer';
// Ne pas envoyer les positions restaurées à l'explorateur Lichess au démarrage.
showTab(local.data.game && first === 'explorer' ? 'analysis' : first);
app.refresh();
