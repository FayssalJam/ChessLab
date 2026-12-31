import './style.css';
import { initializeSession } from './session.js';

// Nettoyer le retour OAuth avant les appels HTTP et le chargement du plateau.
const callback = new URLSearchParams(location.search);
if (callback.has('code') || callback.has('error')) {
  history.replaceState(null, '', location.pathname + location.hash);
} else {
  try { sessionStorage.removeItem('cc.oauth.pending'); } catch { /* stockage bloqué */ }
}
// L'espace du compte puis les données d'un autre appareil précèdent les panneaux,
// qui lisent le stockage dès leur import.
initializeSession().then(() => import('./sync.js')).then(({ startSync }) => startSync()).then(() => import('./main.js')).then(({ start }) => {
  start(callback);
}).catch(() => {
  document.body.textContent = 'Démarrage impossible. Rechargez ChessLab pour réessayer.';
}).finally(() => { document.body.inert = false; });
