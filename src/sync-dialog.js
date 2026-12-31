// Reprise des données invitées, choix en cas de conflit et état de la synchronisation.
import { escapeHtml as esc } from './html.js';
import { domains } from './backup.js';
import { LocalData, local } from './local-data.js';
import { guest } from './storage.js';
import { player, api, reload } from './session.js';
import { blankWork, isBlank, mergeWork } from './merge.js';
import { sync, syncNow, syncState, enableSync, disableSync, previewConflicts, resolveConflicts } from './sync.js';

const rows = { game: 'Partie', repertoire: 'Coups préparés', srs: 'Échéances', study: 'Étude', exstats: 'Exercices suivis' };
export const sideField = (checked, legend = 'J’ai joué') => `
  <fieldset class="choice"><legend>${legend}</legend>
    ${[['w', 'les Blancs'], ['b', 'les Noirs'], ['-', 'Analyse sans camp']].map(([value, label]) =>
      `<label><input type="radio" name="side" value="${value}" ${checked === value ? 'checked' : ''}> ${label}</label>`).join('')}
  </fieldset>`;
const when = date => new Date(date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

/* --- Barre sous l’échiquier --- */

const messages = {
  saved: 'Synchronisé', pending: 'À synchroniser', offline: 'Hors ligne · à synchroniser',
  update: 'Données plus récentes sur un autre appareil', conflict: 'Modifications différentes sur un autre appareil',
  blocked: 'Synchronisation suspendue · vérifiez les sauvegardes',
};
export function setupSyncBar(busy) {
  const bar = document.querySelector('#sync-bar');
  const [text, notice, button] = ['#sync-status', '#sync-notice', '#sync-action'].map(id => bar.querySelector(id));
  function show() {
    const { status } = sync;
    const attention = ['update', 'conflict', 'blocked'].includes(status);
    bar.hidden = status === 'off';
    text.textContent = attention ? '' : messages[status];
    // Seuls les états qui demandent une action sont annoncés au lecteur d’écran.
    if (notice.textContent !== (attention ? messages[status] : '')) notice.textContent = attention ? messages[status] : '';
    button.hidden = !attention || status === 'blocked';
    button.textContent = status === 'conflict' ? 'Choisir' : 'Actualiser';
  }
  button.onclick = () => {
    if (sync.status === 'conflict') openConflicts(busy);
    else if (local.pending.size) syncNow(); // rien à recharger tant qu'une modification n'est pas écrite
    else if (!busy() || confirm('Une activité est en cours et sera interrompue. Continuer ?')) reload();
  };
  sync.listeners.add(show);
  show();
}

/* --- Tableau commun --- */

const dialog = () => document.querySelector('#sync-dlg');
const find = selector => dialog().querySelector(selector);
// L’événement est différé. Une fenêtre déjà rouverte garde son contenu.
const clear = () => { if (!dialog().open) dialog().replaceChildren(); };

function table(report, heads, names, choose) {
  return `<table class="compare"><thead><tr><th scope="col">Contenu</th>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${names.map(name => {
      const { source, added, same, different } = report[name];
      const label = choose ? `<label><input type="checkbox" name="domain" value="${name}" ${choose.includes(name) ? 'checked' : ''}> ${rows[name]}</label>` : rows[name];
      return `<tr><th scope="row">${label}</th>${[source, added, same, different].map(n => `<td>${n}</td>`).join('')}</tr>`;
    }).join('')}</tbody></table>`;
}
const count = (report, key) => domains.reduce((sum, name) => sum + report[name][key], 0);
const preferField = (prefer, account, device) => `
  <fieldset class="choice"><legend>Pour les éléments différents</legend>
    <label><input type="radio" name="prefer" value="account" ${prefer === 'account' ? 'checked' : ''}> ${account}</label>
    <label><input type="radio" name="prefer" value="device" ${prefer === 'device' ? 'checked' : ''}> ${device}</label>
  </fieldset>`;

function frame(title, body, actions) {
  dialog().innerHTML = `<h2 id="sync-title">${title}</h2>${body}
    <p class="err" role="alert" id="sync-error"></p>
    <div class="row backup-actions">${actions}</div>`;
  if (!dialog().open) dialog().showModal();
}
async function run(action) {
  const controls = [...dialog().querySelectorAll('button, input')].filter(c => !c.disabled);
  for (const control of controls) control.disabled = true;
  dialog().oncancel = event => event.preventDefault();
  find('#sync-error').textContent = '';
  try { await action(); }
  catch (error) { find('#sync-error').textContent = error.message; }
  finally {
    dialog().oncancel = null;
    for (const control of controls) control.disabled = false;
  }
}
// Le compte a changé en ligne. Cette page doit relire ses données avant de continuer.
function finish(title, message) {
  frame(title, `<p role="status">${message}</p>`, '<button id="sync-reload" class="primary">Recharger ChessLab</button>');
  dialog().onclose = reload;
  find('#sync-reload').onclick = reload;
}

/* --- Reprise des données invitées --- */

let guestData;
function guestWork() {
  // Lecture seule. Les données illisibles restent en place et hors de la reprise.
  guestData ??= new LocalData(guest);
  return guestData.data;
}
export const hasGuestWork = () => domains.some(name => !isBlank(name, guestWork()[name]));

function sourceId() {
  let id = guest.getItem('cc.source.v1');
  if (!id) guest.setItem('cc.source.v1', id = crypto.randomUUID());
  return id;
}

async function openImport() {
  const work = guestWork();
  const present = domains.filter(name => !isBlank(name, work[name]));
  let chosen = present, prefer = 'account', side = null, mine = false;
  const picked = () => ({ ...blankWork(), ...Object.fromEntries(chosen.map(name => [name, work[name]])) });

  function render() {
    const file = picked(), { report } = mergeWork(local.data, file, prefer === 'device' ? 'incoming' : 'base');
    const full = mergeWork(local.data, work).report;
    for (const name of domains) if (!chosen.includes(name)) report[name] = { ...full[name], added: 0, same: 0, different: 0 };
    const changes = chosen.length && (count(report, 'added') || count(report, 'different'));
    const hasGame = !isBlank('game', file.game);
    frame('Reprendre les données de cet appareil', `
      <p>Voici ce que le mode invité contient dans ce navigateur. <b>Rien n’est encore envoyé.</b> Les données invitées resteront en place après la reprise.</p>
      ${guestData.warning ? `<p class="err">${esc(guestData.warning)}</p>` : ''}
      ${table(report, ['Ici', 'À ajouter', 'Déjà là', 'Différents'], present, chosen)}
      ${count(report, 'different') ? preferField(prefer, 'Garder la version du compte', 'Prendre celle de cet appareil') : ''}
      ${hasGame ? sideField(side, 'Dans cette partie, j’ai joué') : ''}
      ${changes ? `<label class="consent"><input type="checkbox" id="import-mine" ${mine ? 'checked' : ''}> Ces données sont les miennes. Je les ajoute au compte ${esc(player.username)}.</label>`
        : '<p role="status">Votre compte contient déjà tout ce qui est sélectionné.</p>'}`,
    `<button id="sync-cancel">Annuler</button><button id="import-apply" class="primary" ${changes && mine && (side || !hasGame) ? '' : 'disabled'}>Ajouter à mon compte</button>`);
    find('#sync-cancel').onclick = () => dialog().close();
    find('#import-apply').onclick = () => run(() => apply(file));
  }
  async function apply(file) {
    const { status, data } = await api('me/migrations', 'POST', {
      sourceId: sourceId(), side, prefer, space, base, file: { format: 'ChessLab', version: 1, ...file },
    });
    if (data.code === 'ACCOUNT_CHANGED') throw new Error('Votre compte a changé depuis cet aperçu. Fermez, rechargez la page et recommencez.');
    if (status !== 200 && status !== 201) throw new Error('Reprise refusée. Vos données restent inchangées.');
    if (data.repeated) return finish('Déjà repris', `Ces données ont été ajoutées le ${when(data.createdAt)}. Aucun doublon n’a été créé.`);
    finish('Reprise terminée', `${count(data.report, 'added')} éléments ajoutés, ${count(data.report, 'same')} déjà présents, ${count(data.report, 'different')} différents.
      ${data.report.library ? 'La partie est aussi dans « Mes parties ».' : ''} Vous pouvez annuler cette reprise depuis Compte.`);
  }

  await syncNow();
  if (sync.status !== 'saved') throw new Error('Synchronisez d’abord ce compte, puis recommencez.');
  if (!domains.every(name => local.unchanged(name))) throw new Error('Vos données ont changé dans un autre onglet. Rechargez la page, puis recommencez.');
  // Révisions de cet aperçu. Le serveur refuse si le compte change avant la confirmation.
  const { space, docs } = syncState();
  const base = Object.fromEntries(Object.entries(docs).map(([name, { revision }]) => [name, revision]));
  dialog().onclose = clear;
  dialog().onchange = ({ target }) => {
    if (target.name === 'domain') chosen = [...dialog().querySelectorAll('[name=domain]:checked')].map(c => c.value);
    else if (target.name === 'prefer') prefer = target.value;
    else if (target.name === 'side') side = target.value;
    else mine = target.checked;
    render();
    dialog().querySelector(target.id ? '#' + target.id : `[name=${target.name}][value="${target.value}"]`)?.focus();
  };
  render();
}

/* --- Conflit entre deux appareils --- */

function openConflicts(busy) {
  const { conflicts } = sync;
  let prefer = 'account';
  function render() {
    const { report } = previewConflicts(conflicts, prefer);
    frame('Deux appareils ont modifié vos données', `
      <p>Les éléments propres à chaque appareil sont réunis. Pour les autres, choisissez la version à garder.</p>
      ${table(report, ['Ici', 'À réunir', 'Identiques', 'Différents'], Object.keys(conflicts))}
      ${preferField(prefer, 'Garder la version en ligne', 'Garder celle de cet appareil')}
      <p class="small muted">Si la partie en cours diffère, l’autre version rejoint « Mes parties ». Si elle y est déjà, ses nouvelles variantes s’ajoutent et les notes enregistrées restent. Un élément supprimé sur un seul appareil peut réapparaître. Pour conserver l’état exact d’ici, téléchargez d’abord une copie depuis Sauvegardes.</p>`,
    '<button id="sync-cancel">Plus tard</button><button id="conflict-apply" class="primary">Réunir et recharger</button>');
    find('#sync-cancel').onclick = () => dialog().close();
    find('#conflict-apply').onclick = () => run(async () => {
      if (busy()) throw new Error('Arrêtez l’activité en cours avant de réunir les données.');
      await resolveConflicts(conflicts, prefer);
    });
  }
  dialog().onclose = clear;
  dialog().onchange = ({ target }) => {
    prefer = target.value;
    render();
    dialog().querySelector(`[value=${prefer}]`).focus();
  };
  render();
}

/* --- Section du dialogue Compte --- */

export function syncSection() {
  if (sync.status === 'off') return `<h3>Synchronisation</h3>
    <p class="small muted">Désactivée. Vos données restent dans ce navigateur. En l’activant, votre partie en cours, vos notes, votre répertoire et vos progrès sont enregistrés sur le serveur ChessLab, qui peut les lire, pour les retrouver sur vos autres appareils.</p>
    <button id="sync-enable">Activer la synchronisation</button>`;
  return `<h3>Synchronisation</h3>
    <p><b>${messages[sync.status]}</b></p>
    <div class="row"><button id="sync-now">Synchroniser maintenant</button>
    ${hasGuestWork() ? '<button id="sync-import">Reprendre les données invitées</button>' : ''}</div>
    <div id="sync-last"></div>
    <details><summary class="small">Arrêter la synchronisation</summary>
      <p class="small muted">Efface la copie en ligne et l’historique de reprise. Les données de ce navigateur et vos parties enregistrées restent en place.</p>
      <button id="sync-disable">Arrêter et effacer la copie en ligne</button></details>`;
}

export function bindSync(account, act, refresh) {
  const on = (id, action) => account.querySelector(id)?.addEventListener('click', () => act(action));
  on('#sync-enable', async () => { await enableSync(); refresh(); });
  on('#sync-now', async () => { await syncNow(); refresh(); });
  on('#sync-import', async () => { await openImport(); account.close(); });
  on('#sync-disable', async () => {
    if (!confirm('Effacer la copie en ligne de vos données ? Vos autres appareils garderont leur copie locale.')) return;
    await disableSync();
    refresh();
  });
  const last = account.querySelector('#sync-last');
  if (last) api('me/migrations', 'GET').then(({ data }) => {
    const [batch] = data.imports ?? [];
    if (!batch) return;
    last.innerHTML = `<p class="small muted">Dernière reprise le ${esc(when(batch.createdAt))}, ${count(batch.report, 'added')} éléments ajoutés.</p>
      <button id="sync-undo">Annuler cette reprise</button>`;
    on('#sync-undo', async () => {
      await syncNow();
      if (sync.status !== 'saved') throw new Error('Synchronisez d’abord ce compte, puis recommencez.');
      const { status, data: result } = await api('me/migrations/' + batch.id, 'DELETE');
      if (status === 404) { // réponse perdue ou annulation faite sur un autre appareil
        account.close();
        return finish('Reprise déjà annulée', 'Cette reprise n’existe plus. Rechargez pour retrouver l’état de votre compte.');
      }
      if (status !== 200) throw new Error('Annulation refusée. Vos données restent inchangées.');
      const kept = result.kept + result.gamesKept;
      account.close();
      finish('Reprise annulée', `${result.restored} éléments remis dans leur état précédent.${kept
        ? ` ${kept} modifiés depuis la reprise ont été conservés.` : ''} Les données invitées sont toujours sur cet appareil.`);
    });
  }).catch(() => { /* la section reste utilisable sans l’historique */ });
}
