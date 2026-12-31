// « Mes parties » : bibliothèque privée du compte. Chaque enregistrement est un choix explicite.
import { escapeHtml as esc } from './html.js';
import { readGame, snapshot } from './backup.js';
import { player, available, api } from './session.js';
import { isBlank, sameGame } from './merge.js';
import { sideField } from './sync-dialog.js';

const sides = { w: 'Blancs', b: 'Noirs', '-': 'Analyse' };
const outcomes = {
  created: 'Partie enregistrée.', known: 'Déjà dans votre bibliothèque. Aucun doublon créé.',
  completed: 'Partie déjà connue. Les nouvelles variantes et votre choix de camp ont été ajoutés.',
};

export function setupLibrary({ app, busy }) {
  const dialog = document.querySelector('#library-dlg');
  const find = selector => dialog.querySelector(selector);
  // Dernière version connue du serveur pendant cette visite, et camp confirmé.
  let saved = null, side = null, next = null;
  const current = () => snapshot(app.session, app.board.orientationColor);

  function describe(game) {
    const names = [game.white, game.black].filter(n => n && n !== '?');
    const title = names.length ? `${game.white || '?'} – ${game.black || '?'}` : game.start || 'Position personnalisée';
    const moves = Math.ceil(game.plies / 2), extra = game.moves - game.plies;
    const details = [
      game.date?.includes('?') ? '' : game.date, game.result === '*' ? '' : game.result, `${moves} coup${moves > 1 ? 's' : ''}`,
      extra > 0 && `${extra} en variante`, names.length && game.start, game.side ? 'Camp : ' + sides[game.side] : 'Camp à confirmer',
    ].filter(Boolean).join(' · ');
    return { title, details };
  }
  function item(game) {
    const { title, details } = describe(game), li = document.createElement('li');
    li.innerHTML = `<div><b>${esc(title)}</b><div class="small muted">${esc(details)}</div></div>
      <div class="row"><button data-open>Ouvrir</button><button class="ghost" data-remove>Supprimer</button></div>`;
    for (const [selector, verb] of [['[data-open]', 'Ouvrir'], ['[data-remove]', 'Supprimer']]) {
      li.querySelector(selector).setAttribute('aria-label', `${verb} ${title}`);
    }
    li.querySelector('[data-open]').onclick = () => run(() => open(game));
    li.querySelector('[data-remove]').onclick = () => run(async () => {
      if (!confirm(`Supprimer définitivement « ${title} » de votre bibliothèque ?`)) return;
      const { status } = await api('games/' + game.id, 'DELETE');
      if (status !== 204 && status !== 404) throw new Error('Suppression refusée.');
      saved = null;
      await list();
      say('Partie supprimée de la bibliothèque.');
    });
    return li;
  }
  const say = text => { find('#library-status').textContent = text; };

  async function list(more = false) {
    const { status, data } = await api('games' + (more ? '?after=' + next : ''), 'GET');
    if (status !== 200) throw new Error('Bibliothèque indisponible.');
    const ul = find('#library-list');
    if (!more) ul.replaceChildren();
    ul.append(...data.games.map(item));
    next = data.next;
    find('#library-more').hidden = !next;
    find('#library-empty').hidden = Boolean(ul.children.length);
  }

  async function save() {
    side = find('[name=side]:checked')?.value ?? null;
    if (!side) throw new Error('Indiquez d’abord votre camp.');
    const game = current();
    let { status, data } = await api('games', 'POST', { game, side });
    if (data.code === 'GAME_DIFFERS') {
      if (!confirm('Cette partie est déjà enregistrée avec des annotations différentes. Garder celles du plateau ? Les variantes des deux versions sont réunies.')) return;
      ({ status, data } = await api('games/' + data.id, 'PUT', { game, side, revision: data.revision }));
      if (status === 412) throw new Error('La partie vient de changer sur un autre appareil. Réessayez.');
    }
    if (status !== 200 && status !== 201) throw new Error('Enregistrement refusé. La partie reste sur le plateau.');
    saved = game;
    await list();
    say(outcomes[data.outcome]);
  }

  async function open(game) {
    if (busy()) throw new Error('Arrêtez l’activité en cours avant d’ouvrir une partie.');
    const here = current();
    if (!isBlank('game', here) && !(saved && sameGame(here, saved)) &&
        !confirm('La partie du plateau sera remplacée. Si elle n’est pas dans votre bibliothèque, annulez pour l’enregistrer d’abord. Continuer ?')) return;
    const { status, data } = await api('games/' + game.id, 'GET');
    if (status === 404) {
      await list();
      throw new Error('Cette partie a été supprimée sur un autre appareil.');
    }
    if (status !== 200) throw new Error('Partie indisponible.');
    app.open(readGame(data.content), data.content.orientation);
    saved = data.content;
    side = data.side;
    dialog.close();
    app.toast('Partie ouverte au dernier coup consulté.');
  }

  let pending = false;
  async function run(action) {
    if (pending) return;
    pending = true;
    find('#library-error').textContent = '';
    say('');
    dialog.setAttribute('aria-busy', 'true');
    try { await action(); }
    catch (error) { find('#library-error').textContent = error.message; }
    finally {
      pending = false;
      dialog.removeAttribute('aria-busy');
    }
  }

  document.querySelector('#library-btn').onclick = () => {
    const head = '<div class="row"><h2 id="library-title">Mes parties</h2><button class="ghost" id="library-close">Fermer</button></div>';
    if (!player) {
      dialog.innerHTML = `${head}<p>La bibliothèque conserve plusieurs parties et les retrouve sur vos autres appareils. Elle demande un compte ChessLab.</p>
        <p class="small muted">${available ? 'Ouvrez Compte pour vous connecter ou créer un compte.' : 'Les comptes sont indisponibles pour le moment.'}
        Sans compte, votre dernière partie reste dans ce navigateur. « ↓ PGN » et « Sauvegardes » permettent d’en garder d’autres.</p>`;
    } else {
      const blank = isBlank('game', current());
      dialog.innerHTML = `${head}
        ${blank ? '<p class="muted">Jouez ou chargez une partie pour pouvoir l’enregistrer.</p>' : `
        <form id="library-save">${sideField(side)}<button class="primary">Enregistrer la partie du plateau</button></form>
        <p class="small muted">La partie, ses variantes et ses commentaires sont envoyés au serveur ChessLab.</p>`}
        <p role="status" id="library-status"></p><p class="err" role="alert" id="library-error"></p>
        <p id="library-empty" class="muted" hidden>Aucune partie enregistrée.</p>
        <ul id="library-list" aria-label="Parties enregistrées"></ul>
        <button id="library-more" hidden>Afficher plus</button>`;
      find('#library-more').onclick = () => run(() => list(true));
      find('#library-save')?.addEventListener('submit', event => {
        event.preventDefault();
        run(save);
      });
      run(() => list());
    }
    find('#library-close').onclick = () => dialog.close();
    dialog.showModal();
  };
  // L’événement est différé. Une fenêtre déjà rouverte garde son contenu.
  dialog.onclose = () => { if (!dialog.open) dialog.replaceChildren(); };
}
