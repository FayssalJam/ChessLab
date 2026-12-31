import { MAX_BYTES, previewBackup } from './backup.js';
import { local } from './local-data.js';

function comparison(current, candidate) {
  const table = document.querySelector('#backup-compare tbody');
  table.replaceChildren();
  const metrics = {
    cursor: 'Curseur', moves: 'Coups, variantes incluses', comments: 'Commentaires',
    positions: 'Positions du répertoire', lines: 'Lignes', notes: 'Notes',
    reminders: 'Échéances', orphans: 'Dont sans ligne', studies: 'Études', exercises: 'Exercices suivis',
  };
  for (const [key, title] of Object.entries(metrics)) {
    const row = table.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = title;
    row.append(label);
    for (const source of [current, candidate]) {
      const value = source && (key === 'cursor' ? source.cursor : source.counts[key]);
      row.insertCell().textContent = value ?? '—';
    }
  }
}

export function setupBackups(busy) {
  const $ = id => document.getElementById(id);
  const dialog = $('backup-dlg'), input = $('backup-file'), confirm = $('backup-restore');
  const error = $('backup-error'), preview = $('backup-preview');
  let current, selected;

  function reset() {
    selected = null;
    comparison(current, null);
    preview.replaceChildren();
    error.textContent = '';
    confirm.hidden = true;
    $('backup-cancel').textContent = 'Fermer';
  }

  function status() {
    const warning = local.warning;
    const label = warning || (local.data.game ? 'Enregistré dans ce navigateur' : 'Sauvegarde locale activée');
    const bar = $('save-status');
    if (bar.textContent !== label) bar.textContent = label;
    bar.classList.toggle('warning', Boolean(warning));
    $('backup-warning').textContent = warning;
    $('backup-retry').hidden = !local.canRetry;
  }
  local.onChange = status;
  status();

  $('backup-btn').onclick = () => {
    current = null;
    input.value = '';
    try { current = local.preview(); }
    catch (e) { $('backup-warning').textContent = e.message; }
    reset();
    dialog.showModal();
  };
  $('backup-retry').onclick = () => {
    local.retry();
    if (!local.warning) $('backup-warning').textContent = 'Sauvegarde effectuée.';
  };
  $('backup-export').onclick = () => {
    try {
      const file = new Blob([local.exportFile()], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'chesslab-' + new Date().toISOString().slice(0, 10) + '.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (e) { error.textContent = e.message; }
  };
  $('backup-cancel').onclick = () => dialog.close();
  input.onchange = async () => {
    reset();
    const file = input.files[0];
    if (!file) return;
    if (file.size > MAX_BYTES) { error.textContent = 'Fichier trop volumineux (16 Mio maximum).'; return; }
    try {
      const raw = await file.text();
      if (file !== input.files[0] || !dialog.open) return;
      const result = previewBackup(raw);
      selected = result.data;
      comparison(current, result);
      preview.textContent = 'Le fichier remplacera les données locales, sans fusion. Téléchargez la copie actuelle pour pouvoir revenir en arrière.';
      confirm.hidden = false;
      $('backup-cancel').textContent = 'Annuler';
    } catch (e) {
      if (file === input.files[0]) error.textContent = e.message;
    }
  };
  confirm.onclick = () => {
    if (!selected) return;
    if (busy()) {
      error.textContent = 'Arrêtez l’activité en cours avant de restaurer la copie.';
      return;
    }
    try {
      local.replace(selected);
      location.reload();
    } catch (e) { error.textContent = e.message; }
  };
}
