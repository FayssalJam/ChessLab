import { escapeHtml as esc } from './html.js';
import { local } from './local-data.js';
import { player, available, changeSession } from './session.js';
import { legacyAccess } from './settings.js';
import { sync, syncNow } from './sync.js';
import { syncSection, bindSync } from './sync-dialog.js';
import { login, logout, handleRedirect, profile, mainRating } from './lichess.js';
import { retrySource } from './explorer.js';

const perfs = [['bullet', 'Bullet'], ['blitz', 'Blitz'], ['rapid', 'Rapide'], ['classical', 'Classique'], ['correspondence', 'Correspondance']];

function accountForm(register) {
  if (player) return `
    <p>Connecté avec <b>${esc(player.username)}</b></p>
    <p class="small muted">Vos données sont chiffrées dans ce navigateur. Déconnectez-vous avant de laisser cet appareil à quelqu’un d’autre.</p>
    <button id="sign-out">Se déconnecter de ChessLab</button>`;
  if (!available) return `
    <p>Mode invité · Comptes indisponibles</p>
    <p class="muted small">Vous pouvez étudier et sauvegarder sur cet appareil. Une session ouverte auparavant peut reprendre au retour du service. Vérifiez la déconnexion avant de partager cet appareil.</p>
    <button id="retry-account">Réessayer</button>`;
  return `
    <p class="small muted">Vous êtes invité. Vos données invitées restent sur cet appareil et sont accessibles à tous ses utilisateurs. Chaque compte a son propre espace. La synchronisation entre appareils se choisit après connexion.</p>
    <form id="chesslab-auth" method="dialog">
      <label for="username">Identifiant ChessLab</label>
      <input id="username" name="username" autocomplete="username" autocapitalize="off" spellcheck="false"
        required pattern="[a-zA-Z0-9_\\-]{3,32}" maxlength="32" aria-describedby="name-hint">
      <div id="name-hint" class="small muted">3 à 32 lettres sans accent, chiffres, tirets ou tirets bas.</div>
      <label for="password">Mot de passe ChessLab</label>
      <input id="password" type="password" name="password" required minlength="15" maxlength="256"
        autocomplete="${register ? 'new-password' : 'current-password'}" aria-describedby="password-hint">
      <div id="password-hint" class="small muted">15 caractères minimum. Utilisez un mot de passe réservé à ChessLab.${register ? ' La récupération de compte est indisponible.' : ''}</div>
      <div class="row">
        <button type="submit" class="primary">${register ? 'Créer mon compte' : 'Se connecter'}</button>
        <button type="button" class="ghost" id="toggle-register">${register ? 'Déjà inscrit ?' : 'Créer un compte'}</button>
      </div>
    </form>`;
}

function linkSection() {
  const rating = profile && mainRating(profile);
  const chips = profile && perfs.map(([speed, name]) => {
    const perf = profile.perfs[speed];
    if (!perf?.games) return '';
    return `<span class="chip">${name} <b>${esc(perf.rating)}${perf.prov ? '?' : ''}</b> <span class="muted">· ${esc(perf.games)} p.</span></span>`;
  }).join('');
  return `<h3>Liaison Lichess</h3>
    <p class="small muted">Pour l’explorateur et les puzzles. Cette autorisation indépendante prend fin ici au rechargement ou au changement de compte.</p>
    ${profile ? `<p>Profil lié · <b>${esc(profile.username)}</b></p>
      <div class="row">${chips}</div>
      ${rating ? `<button id="acc-rating">Utiliser mon Elo ${esc(rating.speed)} (${rating.rating})</button>` : ''}
      <button id="unlink">Révoquer la liaison Lichess</button>`
    : '<button id="link">Lier Lichess</button>'}
    <p class="small muted">${legacyAccess ? 'Ancien accès détecté ou stockage inaccessible. Révoquez tout ancien jeton. ' : ''}
      <a href="https://lichess.org/account/security" rel="noopener noreferrer" target="_blank">Accès autorisés sur Lichess</a>
      · <a href="https://lichess.org/account/oauth/token" rel="noopener noreferrer" target="_blank">Jetons personnels</a></p>`;
}

export function setupAccount({ app, applyRating, query, busy }) {
  const dialog = document.querySelector('#account-dlg');
  const button = document.querySelector('#account-btn');
  const find = id => dialog.querySelector('#' + id);
  button.textContent = 'Compte · ' + (player?.username ?? 'Invité');
  let pending = false;
  function show(register = false, notice = '') {
    dialog.innerHTML = `
      <div class="row"><h2 id="account-title">Compte ChessLab</h2><button class="ghost" id="account-close">Fermer</button></div>
      ${accountForm(register)}
      <p class="err" role="alert" id="account-error"></p>
      ${player ? `<section>${syncSection()}</section>` : ''}
      <section>${linkSection()}</section>
      <p role="status" id="link-status"></p>`;
    if (!dialog.open) dialog.showModal();
    find('link-status').textContent = notice;
    find('account-close').onclick = () => dialog.close();
    find('toggle-register')?.addEventListener('click', () => {
      show(!register);
      find('username').focus();
    });
    find('retry-account')?.addEventListener('click', () => { if (canLeave()) location.reload(); });
    find('chesslab-auth')?.addEventListener('submit', event => {
      event.preventDefault();
      if (!canLeave()) return;
      const credentials = Object.fromEntries(new FormData(event.currentTarget));
      find('password').value = '';
      run(() => changeSession(register ? 'accounts' : 'sessions', credentials));
    });
    find('sign-out')?.addEventListener('click', () => {
      if (canLeave()) run(async () => {
        // Une panne de synchronisation laisse les données dans l’espace chiffré du compte.
        if (sync.status === 'pending') await syncNow();
        await changeSession('sessions/current');
      });
    });
    if (player) bindSync(dialog, run, () => show(register));
    find('link')?.addEventListener('click', () => {
      if (canLeave()) run(async () => {
        try { await login(); }
        catch { throw new Error('Liaison impossible. Vérifiez le stockage temporaire et la connexion sécurisée.'); }
      });
    });
    find('unlink')?.addEventListener('click', () => run(async () => {
      try { await logout(); show(false, 'Liaison Lichess révoquée.'); }
      catch (error) { show(false, error.message); }
    }));
    find('acc-rating')?.addEventListener('click', () => {
      const rating = profile && mainRating(profile);
      if (rating) applyRating(rating.rating);
      dialog.close();
    });
  }
  function canLeave() {
    return !(local.pending.size || busy()) ||
      confirm('Une activité ou une sauvegarde est en cours. Les modifications non enregistrées seront perdues. Continuer ?');
  }
  async function run(action) {
    if (pending) return;
    pending = true;
    const controls = dialog.querySelectorAll('button, input');
    controls.forEach(control => { control.disabled = true; });
    find('account-error').textContent = '';
    try { await action(); }
    catch (error) { find('account-error').textContent = error.message; }
    finally {
      controls.forEach(control => { control.disabled = false; });
      pending = false;
    }
  }
  dialog.oncancel = event => { if (pending) event.preventDefault(); };
  // L’événement est différé. Une fenêtre déjà rouverte garde son contenu.
  dialog.onclose = () => { if (!dialog.open) dialog.replaceChildren(); };
  button.onclick = () => show();
  addEventListener('lichess-expired', () => {
    if (dialog.open) show(false, 'Liaison Lichess expirée.');
    else app.toast('Liaison Lichess expirée. Rouvrez Compte pour la renouveler.', 5000);
  });
  if (legacyAccess) app.toast('Vérifiez vos anciens accès Lichess dans Compte.', 6000);
  if (query.has('code') || query.has('error')) {
    handleRedirect(query).then(() => {
      show(false, 'Lichess est lié pour cet onglet.');
      retrySource(); // l'explorateur a pu être refusé avant la fin de la liaison
      app.emit('position', app.fen());
    })
      .catch(error => show(false, error.message));
  }
}
