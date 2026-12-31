// Onglet « Ouvertures » : arbre visuel des coups les plus joués pour une plage Elo choisie,
// comparaison avec un niveau cible, flèches sur l'échiquier et bibliothèque des ouvertures.
import { escapeHtml as esc } from '../html.js';
import { Chessground } from 'chessground';
import { Chess } from 'chess.js';
import { explore, peek, isFresh, source, watchSource, retrySource, failureText, candidates, total, scoreFor } from '../explorer.js';
import { legalTable } from '../legal-moves.js';
import { dateText } from '../dates.js';
import { settings, saveSettings, myBands, higherBands, rangeLabel, RATING_BANDS } from '../settings.js';
import { setMine, mineAt } from '../repertoire.js';
import { rangeSlider } from '../components/range-slider.js';
import { OpeningTree } from '../tree-view.js';
import { StudyView } from './study-view.js';
import { findOpening } from '../study.js';
import { OPENINGS, FAMILIES } from '../openings.js';
import { QUALITY, qualityIndex, qualityBrush, prettySan, ACCENT, TARGET } from '../colors.js';
import { START_FEN, moveNumberPrefix, posKey } from '../core.js';

const pct = (x) => (x == null ? '—' : Math.round(x * 100) + '%');
// Une part très faible reste distincte de zéro.
const small = (x) => (x > 0 && x < 0.01 ? '< 1%' : pct(x));
const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : String(n));

export const explorerPanel = {
  mount(el, app) {
    this.el = el;
    this.app = app;
    this.view = 'tree';
    this.libFilter = 'all';
    this.libSearch = '';
    el.innerHTML = `
      <div class="glass xp-head">
        <div class="xp-row">
          <h2 class="xp-h">Explorateur d'ouvertures</h2>
          <div class="seg" id="xp-view">
            <button data-v="tree" class="on">🌳 Arbre</button>
            <button data-v="study">🎯 Étudier</button>
            <button data-v="levels">📊 Par niveau</button>
            <button data-v="lib">📚 Bibliothèque</button>
          </div>
        </div>
        <div class="xp-ranges">
          <div id="rs-my"></div>
          <div class="xp-cmp">
            <label class="switch"><input type="checkbox" id="xp-compare" ${settings.compare ? 'checked' : ''}><span></span></label>
            <span>Comparer</span>
          </div>
          <div id="rs-target" class="${settings.compare ? '' : 'off'}"></div>
        </div>
        <div class="xp-row xp-opts">
          <div class="seg small" id="xp-mode">
            <button data-m="popular">🔥 Les plus joués</button>
            <button data-m="best">★ Les meilleurs</button>
          </div>
          <div class="seg small" id="xp-branches">
            <span class="seg-label">Branches</span>${[2, 3, 4].map((n) => `<button data-b="${n}">${n}</button>`).join('')}
          </div>
        </div>
        <div class="xp-source small" id="xp-source"><b role="status"></b> <span class="muted"></span> <button hidden></button></div>
      </div>

      <div id="xp-tree-view">
        <div id="xp-detect"></div>
        <div class="glass xp-now" id="xp-now"></div>
        <div class="xp-trees" id="xp-trees">
          <div class="xp-tree-col" id="xp-col-target">
            <div class="xp-tree-title" style="--c:${TARGET}"><b id="xp-t-target"></b><span>ELO</span></div>
            <div class="xp-tree" id="xp-tree-target"></div>
          </div>
          <div class="xp-neq" id="xp-neq">≠</div>
          <div class="xp-tree-col" id="xp-col-my">
            <div class="xp-tree-title" style="--c:${ACCENT}"><b id="xp-t-my"></b><span>ELO</span></div>
            <div class="xp-tree" id="xp-tree-my"></div>
          </div>
        </div>
        <div class="xp-legend">
          <span><i class="lg-spine"></i>ligne jouée</span>
          <span><i class="lg-grad"></i>score du coup pour celui qui le joue : faible → excellent</span>
          <span><i class="lg-gold">★</i>meilleur score</span>
          <span>taille = popularité · survol = détails · clic = jouer</span>
        </div>
      </div>

      <div id="xp-study-view" style="display:none"></div>

      <div id="xp-levels-view" class="glass xp-now" style="display:none"></div>

      <div id="xp-lib-view" style="display:none">
        <div class="glass xp-lib-head">
          <div class="seg small" id="xp-lib-filter">
            <button data-f="all" class="on">Toutes</button><button data-f="w">Pour les Blancs</button><button data-f="b">Pour les Noirs</button>
          </div>
          <input id="xp-lib-search" type="search" placeholder="Rechercher (sicilienne, d4, gambit…)">
          <span class="muted small">Popularité et score calculés pour <b id="xp-lib-range"></b></span>
        </div>
        <div id="xp-lib"></div>
      </div>`;

    const $ = (s) => el.querySelector(s);
    this.rsMy = rangeSlider($('#rs-my'), {
      label: 'Mon niveau', value: settings.myRange, accent: ACCENT,
      onChange: (v) => { saveSettings({ myRange: v }); this.refreshAll(); },
    });
    this.rsTarget = rangeSlider($('#rs-target'), {
      label: 'Niveau cible', value: settings.targetRange, accent: TARGET,
      onChange: (v) => { saveSettings({ targetRange: v }); this.refreshAll(); },
    });
    $('#xp-compare').onchange = (e) => {
      saveSettings({ compare: e.target.checked });
      $('#rs-target').classList.toggle('off', !settings.compare);
      this.refreshAll();
    };
    $('#xp-view').onclick = (e) => { const b = e.target.closest('button'); if (b) this.setView(b.dataset.v); };
    $('#xp-mode').onclick = (e) => { const b = e.target.closest('button'); if (b) { saveSettings({ arrowMode: b.dataset.m }); this.refreshAll(); } };
    $('#xp-branches').onclick = (e) => { const b = e.target.closest('button'); if (b) { saveSettings({ branches: +b.dataset.b }); this.refreshAll(); } };
    $('#xp-lib-filter').onclick = (e) => { const b = e.target.closest('button'); if (b) { this.libFilter = b.dataset.f; this.renderLib(); } };
    $('#xp-lib-search').oninput = (e) => { this.libSearch = e.target.value.toLowerCase(); this.renderLib(); };

    const nav = (n) => {
      if (n.idx != null) this.app.goto(n.idx);
      else this.app.visit(this.app.line[0].fen, n.sans);
    };
    this.treeMy = new OpeningTree($('#xp-tree-my'), { ratings: myBands, accent: ACCENT, mirror: false, onNavigate: nav });
    this.treeTarget = new OpeningTree($('#xp-tree-target'), { ratings: higherBands, accent: TARGET, mirror: true, onNavigate: nav });
    this.studyView = new StudyView($('#xp-study-view'), this.app);
    $('#xp-source button').onclick = () => {
      if (source.failure?.code === 'auth') document.querySelector('#account-btn').click();
      else retrySource();
    };
    watchSource((again) => {
      if (!this.visible) return;
      this.renderSource();
      if (again) this.refreshAll();
    });
    $('#xp-detect').onclick = (e) => { if (e.target.closest('#xp-study-go')) this.studyHere(); };
  },

  /** Ouvre la vue « Étudier » sur l'ouverture jouée sur l'échiquier. */
  studyHere() {
    this.setView('study', false);
    this.studyView.openHere(this.lichessOpening);
  },

  /** Bandeau « ouverture reconnue » au-dessus de l'arbre. */
  renderDetect(opening) {
    const box = this.el.querySelector('#xp-detect');
    const { line, idx } = this.app;
    const sans = line.slice(1, idx + 1).map((n) => n.san);
    const o = line[0].fen === START_FEN ? findOpening(sans) : null;
    this.lichessOpening = opening;
    if (!sans.length || (!o && !opening)) { box.innerHTML = ''; return; }
    // Nom français de la bibliothèque si la position est exactement l'ouverture, sinon le nom précis de Lichess.
    const exact = o && o.moves.split(' ').length === sans.length;
    const name = exact || !opening ? o.name : opening.name;
    const eco = exact || !opening ? o.eco : opening.eco;
    box.innerHTML = `<div class="glass xp-detect">
      <div><span class="muted small">📖 Ouverture reconnue</span><div class="now-opening">${eco ? `<span class="eco">${esc(eco)}</span> ` : ''}${esc(name)}</div>
      ${o ? `<div class="small muted">${o.idea}</div>` : ''}</div>
      <button class="primary" id="xp-study-go">🎯 Étudier toutes les branches</button>
    </div>`;
  },

  /** État de la source et date des chiffres affichés, communs aux quatre vues. */
  renderSource(entries = this.shown) {
    this.shown = entries;
    const box = this.el.querySelector('#xp-source');
    const [text, detail, button] = box.children;
    const { failure } = source;
    const known = entries?.filter(Boolean) ?? [];
    const oldest = Math.min(...known.map((e) => e.at ?? 0));
    const put = (node, value) => { if (node.textContent !== value) node.textContent = value; };
    put(text, failure ? failureText(failure) : '');
    put(detail, known.length
      ? failure ? `Chiffres ci-dessous, relevé ${dateText(oldest)}.`
        : `Parties classées sur Lichess, relevé ${dateText(oldest)}${known.every(isFresh) ? '.' : ', actualisation en cours.'}`
      : failure ? 'Les coups légaux restent jouables.' : entries ? 'Lecture des statistiques Lichess…' : '');
    box.classList.toggle('attention', Boolean(failure));
    button.hidden = !failure || failure.code === 'limited';
    put(button, failure?.code === 'auth' ? 'Lier Lichess' : 'Réessayer');
  },

  /** Nom fourni par la source, sinon le dernier coup joué. Une position inconnue n'est pas le départ. */
  positionName(opening) {
    if (opening) return esc(opening.name);
    const { line, idx } = this.app;
    if (idx) return `Après ${moveNumberPrefix(line[0].fen, idx - 1, true)} ${prettySan(line[idx].san)}`;
    return posKey(line[0].fen) === posKey(START_FEN) ? 'Position de départ' : 'Position personnalisée';
  },

  show() {
    this.visible = true;
    // Les plages ont pu changer ailleurs (ex. Elo du compte Lichess).
    this.rsMy.set(settings.myRange);
    this.rsTarget.set(settings.targetRange);
    this.refreshAll();
  },
  hide() {
    this.visible = false;
    this.cancel();
    this.app.setShapes([]);
  },
  /** Abandonne les demandes en attente : leur réponse ne concerne plus l'écran. */
  cancel() {
    this.ctrl?.abort();
    this.treeMy.stop();
    this.treeTarget.stop();
    this.ctrl = new AbortController();
    return this.ctrl.signal;
  },
  position() {
    if (this.view === 'tree') this.refreshTree();
    else if (this.view === 'levels') this.renderLevels();
    else if (this.view === 'study') this.studyView.position();
  },

  setView(v, refresh = true) {
    if (v !== this.view) this.cancel();
    if (this.view === 'study' && v !== 'study') this.studyView.stop();
    this.view = v;
    this.el.querySelector('#xp-study-view').style.display = v === 'study' ? '' : 'none';
    this.el.querySelectorAll('#xp-view button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    this.el.querySelector('#xp-tree-view').style.display = v === 'tree' ? '' : 'none';
    this.el.querySelector('#xp-levels-view').style.display = v === 'levels' ? '' : 'none';
    this.el.querySelector('#xp-lib-view').style.display = v === 'lib' ? '' : 'none';
    if (refresh) this.refreshAll();
  },

  refreshAll() {
    const $ = (s) => this.el.querySelector(s);
    this.el.querySelectorAll('#xp-mode button').forEach((b) => b.classList.toggle('on', b.dataset.m === settings.arrowMode));
    this.el.querySelectorAll('#xp-branches button').forEach((b) => b.classList.toggle('on', +b.dataset.b === settings.branches));
    $('#xp-t-my').textContent = rangeLabel(settings.myRange);
    $('#xp-t-target').textContent = rangeLabel(settings.targetRange);
    $('#xp-lib-range').textContent = rangeLabel(settings.myRange) + ' Elo';
    $('#xp-col-target').style.display = settings.compare ? '' : 'none';
    $('#xp-neq').style.display = settings.compare ? '' : 'none';
    $('#xp-trees').classList.toggle('compare', settings.compare);
    if (this.view === 'tree') this.refreshTree();
    else if (this.view === 'levels') this.renderLevels();
    else if (this.view === 'study') { this.renderSource(null); this.studyView.show(); }
    else { this.app.setShapes([]); this.renderLib(); }
  },

  // --- Vue par niveau : les coups les plus joués dans chaque tranche Elo -------
  async renderLevels() {
    const fen = this.app.fen();
    const signal = this.cancel();
    const paint = () => { if (!signal.aborted) this.paintLevels(fen, RATING_BANDS.map((b) => peek(fen, { ratings: [b] }))); };
    paint();
    await Promise.all(RATING_BANDS.map((b) => explore(fen, { ratings: [b], signal }).then(paint, paint)));
  },

  paintLevels(fen, data) {
    this.renderSource(data);
    const box = this.el.querySelector('#xp-levels-view');
    const color = fen.split(' ')[1];
    const opening = data.find((d) => d && d.opening);
    document.getElementById('opening-name').textContent = opening ? `${opening.opening.eco} · ${opening.opening.name}` : '';
    // Colonnes : les coups qui pèsent le plus, toutes tranches confondues (chaque tranche compte autant).
    const weight = new Map();
    for (const d of data) {
      const n = total(d);
      if (n) for (const m of d.moves) weight.set(m.san, (weight.get(m.san) || 0) + total(m) / n);
    }
    const cols = [...weight.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([san]) => san);
    const inRange = (i, [a, b]) => i >= a && i < b;
    const rows = RATING_BANDS.map((b, i) => {
      const d = data[i];
      const n = total(d);
      const cls = inRange(i, settings.myRange) ? ' lv-my' : settings.compare && inRange(i, settings.targetRange) ? ' lv-target' : '';
      const label = `<th class="lv-band${cls}">${rangeLabel([i, i + 1])}</th>`;
      if (!d) return `<tr>${label}<td colspan="${cols.length + 1}">${source.failure ? '<span class="muted small">statistiques manquantes</span>' : '<div class="lv-wait"></div>'}</td></tr>`;
      const byS = new Map(d.moves.map((m) => [m.san, m]));
      const top = d.moves.reduce((acc, m) => (!acc || total(m) > total(acc) ? m : acc), null);
      return `<tr>${label}${cols.map((san) => {
        const m = byS.get(san);
        if (!m || !n) return '<td class="lv-cell muted">—</td>';
        const share = total(m) / n;
        const score = scoreFor(m, color);
        const c = QUALITY[qualityIndex(score)];
        return `<td class="lv-cell${top && top.san === san ? ' lv-top' : ''}" style="--a:${Math.min(1, share * 1.6).toFixed(2)}" title="${total(m).toLocaleString('fr-FR')} parties · score ${pct(score)}">
          <b>${pct(share)}</b><span style="color:${c}">${pct(score)}</span></td>`;
      }).join('')}<td class="lv-n muted">${n ? fmtN(n) : '0'}</td></tr>`;
    }).join('');
    box.innerHTML = `
      <div class="now-head">
        <div>
          <div class="now-opening">${this.positionName(opening?.opening)}</div>
          <div class="muted small">Coups les plus joués à chaque niveau · trait aux ${color === 'w' ? 'Blancs' : 'Noirs'} · cadences : ${settings.speeds.join(', ')}</div>
        </div>
      </div>
      ${cols.length || data.some((d) => !d) ? `<div class="lv-scroll"><table class="lv-table">
        <thead><tr><th>Elo</th>${cols.map((san) => `<th><button class="lv-move" data-san="${san}">${prettySan(san)}</button></th>`).join('')}<th>Parties</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : '<p class="muted">Aucune partie dans cette position.</p>'}
      <div class="muted small now-hint">Chaque case : part des parties où le coup est joué à ce niveau (gros chiffre) et score obtenu par celui qui le joue (couleur : rouge = faible, vert = excellent). Le coup favori de chaque niveau est encadré. Cliquez un coup pour le jouer.</div>`;
    box.querySelectorAll('.lv-move').forEach((b) => (b.onclick = () => this.app.play(b.dataset.san)));
    this.app.setShapes([]);
  },

  // --- Vue arbre --------------------------------------------------------------
  refreshTree() {
    const { line, idx } = this.app;
    const signal = this.cancel();
    this.treeMy.update(line, idx);
    if (settings.compare) this.treeTarget.update(line, idx);
    this.renderNow(signal);
  },

  async renderNow(signal) {
    const fen = this.app.fen();
    const box = this.el.querySelector('#xp-now');
    const groups = [myBands(), ...(settings.compare ? [higherBands()] : [])];
    // Chaque groupe s'affiche dès qu'il est connu. L'échec de l'un ne masque pas l'autre.
    const paint = () => {
      if (signal.aborted) return;
      const [my, target = null] = groups.map((ratings) => peek(fen, { ratings }));
      this.renderSource([my, target]);
      this.paintNow(box, fen, my, target);
      this.paintArrows(fen, my, target);
    };
    paint();
    await Promise.all(groups.map((ratings) => explore(fen, { ratings, signal }).then(paint, paint)));
  },

  paintNow(box, fen, my, target) {
    const color = fen.split(' ')[1];
    const opening = (my && my.opening) || (target && target.opening);
    document.getElementById('opening-name').textContent = opening ? `${opening.eco} · ${opening.name}` : '';
    this.renderDetect(opening);
    const n = total(my);
    const mode = settings.arrowMode;
    const list = n ? candidates(my, color, mode).slice(0, 6) : [];
    const isMine = color === settings.color;
    const mine = mineAt(settings.color, fen);
    const wdl = n ? `<div class="big-wdl"><i class="w" style="flex:${my.white}"><span>${pct(my.white / n)}</span></i><i class="d" style="flex:${my.draws}"><span>${pct(my.draws / n)}</span></i><i class="b" style="flex:${my.black}"><span>${pct(my.black / n)}</span></i></div>` : '';
    const tTop = target ? candidates(target, color, mode)[0] : null;
    const status = this.app.session.status();
    const table = legalTable(fen, my);
    // Repliée quand les bulles suffisent, ouverte sinon. Le choix du joueur prime.
    if (n || source.failure || my) this.legalAuto = !list.length;
    const open = this.legalOpen ?? this.legalAuto ?? false;
    const focused = box.contains(document.activeElement) ? document.activeElement.dataset.san ?? 'summary' : null;
    box.innerHTML = `
      <div class="now-head">
        <div>
          <div class="now-opening">${this.positionName(opening)}</div>
          <div class="muted small">${n ? fmtN(n) + ' parties à votre niveau' : my ? 'Aucune partie dans ce filtre : hors des sentiers battus' : source.failure ? 'Statistiques indisponibles' : 'Statistiques en attente'} · trait aux ${color === 'w' ? 'Blancs' : 'Noirs'}${isMine ? ' (vous)' : ''}</div>
        </div>
        ${tTop ? `<div class="now-target" style="--c:${TARGET}">🎯 Les ${rangeLabel(settings.targetRange)} jouent surtout <b>${prettySan(tTop.san)}</b> (${pct(tTop.share)})</div>` : ''}
      </div>
      ${wdl}
      ${list.length ? `<div class="bubbles">${list.map((m) => {
        const size = 46 + Math.round(46 * Math.sqrt(m.share));
        const c = QUALITY[qualityIndex(m.score)];
        return `<button class="bubble${m.best ? ' best' : ''}${mine && mine.uci === m.uci ? ' mine' : ''}" data-san="${m.san}" data-uci="${m.uci}" style="--s:${size}px;--c:${c}" title="${m.games.toLocaleString('fr-FR')} parties · score ${pct(m.score)}">
          <span class="b-san">${prettySan(m.san)}</span><span class="b-pct">${pct(m.share)}</span>
          ${m.best ? '<span class="b-star">★</span>' : ''}
          <span class="b-score">${pct(m.score)}</span>
        </button>`;
      }).join('')}</div>
      <div class="muted small now-hint">${isMine
        ? `À vous : ${mode === 'best' ? 'triés par score' : 'triés par popularité'}. ${list.find((m) => m.best) ? `Le meilleur score revient à <b>${prettySan(list.find((m) => m.best).san)}</b>.` : ''} Clic droit sur une bulle = l'ajouter à votre répertoire.`
        : 'Coups que vos adversaires jouent ici : préparez-vous aux plus gros, et punissez ceux qui marquent peu (rouge).'}</div>` : ''}
      ${this.legalHtml(table, status, open, mine)}`;
    const details = box.querySelector('.legal');
    if (details) details.querySelector('summary').onclick = () => { this.legalOpen = !details.open; };
    // Un relevé reçu après coup redessine la zone. Le clavier reste sur le même coup.
    if (focused) (box.querySelector(`.legal [data-san="${focused}"]`) ?? box.querySelector('summary'))?.focus({ preventScroll: true });
    box.querySelectorAll('.bubble, .legal button').forEach((b) => {
      b.onclick = () => this.app.play(b.dataset.san);
      b.oncontextmenu = (e) => {
        e.preventDefault();
        if (!isMine) return;
        setMine(settings.color, fen, b.dataset.uci, b.dataset.san);
        this.app.toast(`${b.dataset.san} ajouté à votre répertoire`);
        this.paintNow(box, fen, my, target);
      };
    });
  },

  /** Tous les coups légaux. Un coup que la source ne détaille pas n'affiche jamais zéro. */
  legalHtml({ rows, total: n, listed, residual, consistent }, status, open, mine) {
    if (status.over || !rows.length) return '<p class="muted small">Partie terminée, aucun coup à jouer.</p>';
    const parts = (x) => x.toLocaleString('fr-FR') + (x > 1 ? ' parties' : ' partie');
    const note = !consistent ? 'Ce relevé contient des coups illisibles ou des totaux incohérents. Les parts ne sont pas calculées.'
      : n && residual ? `Coups détaillés par Lichess : ${listed} sur ${rows.length}. Sans détail : ${parts(residual)} sur ${n.toLocaleString('fr-FR')}.` : '';
    return `<details class="legal" ${open ? 'open' : ''}><summary>Tous les coups légaux (${rows.length})</summary>
      ${note ? `<p class="muted small">${note}</p>` : ''}
      <ul>${rows.map((r) => {
        const info = r.state === 'known' ? (r.games ? `${r.share == null ? '' : small(r.share) + ' · '}${fmtN(r.games)}` : '0 partie') : r.state === 'unlisted' ? 'non communiqué' : '';
        const spoken = r.state === 'known' ? `, ${parts(r.games)}${r.games && r.share != null ? `, ${small(r.share)} des parties` : ''}` : info && ', ' + info;
        return `<li><button data-san="${r.san}" data-uci="${r.uci}" class="${mine?.uci === r.uci ? 'mine' : ''}" aria-label="${r.san}${spoken}"><b>${prettySan(r.san)}</b>${info ? `<span>${info}</span>` : ''}</button></li>`;
      }).join('')}</ul></details>`;
  },

  paintArrows(fen, my, target) {
    if (this.view !== 'tree' || fen !== this.app.fen()) return;
    const color = fen.split(' ')[1];
    const shapes = [];
    if (my) {
      candidates(my, color, settings.arrowMode).slice(0, 3).forEach((m) => {
        shapes.push({
          orig: m.uci.slice(0, 2), dest: m.uci.slice(2, 4), brush: qualityBrush(m.score),
          modifiers: { lineWidth: Math.round(5 + 13 * Math.sqrt(m.share)) },
          label: { text: (m.best ? '★' : '') + pct(m.share), fill: QUALITY[qualityIndex(m.score)] },
        });
      });
    }
    if (target) {
      const t = candidates(target, color, settings.arrowMode)[0];
      if (t && !shapes.some((s) => s.orig + s.dest === t.uci.slice(0, 4))) {
        shapes.push({ orig: t.uci.slice(0, 2), dest: t.uci.slice(2, 4), brush: 'target', label: { text: '🎯', fill: TARGET } });
      }
    }
    this.app.setShapes(shapes);
  },

  // --- Bibliothèque -------------------------------------------------------------
  renderLib() {
    const box = this.el.querySelector('#xp-lib');
    this.el.querySelectorAll('#xp-lib-filter button').forEach((b) => b.classList.toggle('on', b.dataset.f === this.libFilter));
    const list = OPENINGS.filter((o) => (this.libFilter === 'all' || o.side === this.libFilter) &&
      (!this.libSearch || (o.name + ' ' + o.moves + ' ' + o.eco + ' ' + o.family).toLowerCase().includes(this.libSearch)));
    box.innerHTML = FAMILIES.map((f) => {
      const items = list.filter((o) => o.family === f);
      if (!items.length) return '';
      return `<h3 class="lib-family">${f}</h3><div class="lib-grid">${items.map((o) => `
        <article class="lib-card" data-i="${OPENINGS.indexOf(o)}">
          <div class="lib-board"></div>
          <div class="lib-body">
            <div class="lib-top"><span class="eco">${o.eco}</span><span class="side side-${o.side}">${o.side === 'w' ? 'Blancs' : 'Noirs'}</span></div>
            <div class="lib-name">${o.name}</div>
            <div class="lib-moves">${formatMoves(o.moves)}</div>
            <div class="lib-stat"><div class="pop-ring" style="--p:0"><span>…</span></div><div class="lib-stat-txt muted small">chargement…</div></div>
            <p class="lib-idea">${o.idea}</p>
          </div>
        </article>`).join('')}</div>`;
    }).join('') || '<p class="muted">Aucune ouverture ne correspond.</p>';

    for (const card of box.querySelectorAll('.lib-card')) {
      const o = OPENINGS[+card.dataset.i];
      const c = new Chess();
      const moves = o.moves.split(' ');
      let last;
      for (const m of moves) last = c.move(m);
      Chessground(card.querySelector('.lib-board'), {
        fen: c.fen(), viewOnly: true, coordinates: false, orientation: o.side === 'b' ? 'black' : 'white',
        lastMove: [last.from, last.to], drawable: { enabled: false, visible: false },
      });
      card.onclick = () => {
        this.setView('study', false);
        this.studyView.open({ name: o.name, eco: o.eco, idea: o.idea, sans: moves, me: o.side });
      };
    }
    this.loadLibStats(list, box);
  },

  async loadLibStats(list, box) {
    const signal = this.cancel();
    const opts = { ratings: myBands(), signal };
    const shown = [];
    this.renderSource(null);
    let root;
    try { root = await explore(START_FEN, opts); } catch {
      if (signal.aborted) return;
      box.querySelectorAll('.lib-stat-txt').forEach((x) => (x.textContent = 'statistiques indisponibles'));
      return;
    }
    const rootN = total(root);
    for (const o of list) {
      if (signal.aborted) return;
      const c = new Chess();
      for (const m of o.moves.split(' ')) c.move(m);
      const card = box.querySelector(`.lib-card[data-i="${OPENINGS.indexOf(o)}"]`);
      if (!card) continue;
      try {
        const d = await explore(c.fen(), opts);
        if (signal.aborted) return;
        shown.push(d);
        this.renderSource(shown);
        const n = total(d);
        const share = rootN ? n / rootN : 0;
        const score = n ? ((o.side === 'w' ? d.white : d.black) + d.draws / 2) / n : null;
        const ring = card.querySelector('.pop-ring');
        ring.style.setProperty('--p', Math.min(100, share * 100 * 3).toFixed(1)); // ×3 pour rendre les petites parts visibles
        ring.style.setProperty('--c', QUALITY[qualityIndex(score)]);
        ring.querySelector('span').textContent = share >= 0.1 ? Math.round(share * 100) + '%' : (share * 100).toFixed(1) + '%';
        card.querySelector('.lib-stat-txt').innerHTML = `${fmtN(n)} parties · score ${o.side === 'w' ? 'Blancs' : 'Noirs'} <b style="color:${QUALITY[qualityIndex(score)]}">${pct(score)}</b>`;
      } catch {
        if (signal.aborted) return;
        card.querySelector('.lib-stat-txt').textContent = 'indisponible';
      }
    }
  },
};

function formatMoves(moves) {
  return moves.split(' ').map((m, i) => (i % 2 === 0 ? `<b>${i / 2 + 1}.</b>` : '') + prettySan(m)).join(' ');
}
