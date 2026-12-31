import { storage } from './storage.js';
import { domains, labels, previewBackup, validateDomain } from './backup.js';
import { blankWork } from './merge.js';

const key = name => 'cc.' + name + '.v1';
const journal = 'cc.restore.v1';
const full = 'Espace insuffisant ou stockage bloqué. Libérez de l’espace et réessayez, ou téléchargez une copie avant de fermer.';
const conflict = 'Données modifiées dans un autre onglet. Téléchargez votre copie avant de recharger la page.';

// Le cache de l'explorateur se télécharge à nouveau, pas le travail du joueur.
const disposable = 'cc.explorer.cache.v1';
function put(store, name, raw) {
  try { store.setItem(name, raw); } catch (error) {
    if (store.getItem(disposable) === null) throw error;
    store.removeItem(disposable);
    store.setItem(name, raw);
  }
}
function write(store, name, raw) {
  if (raw === null) store.removeItem(key(name));
  else put(store, key(name), raw);
}

// Seule la restauration remplace plusieurs clés. Le retrait du journal valide
// le lot. S’il reste présent au démarrage, annuler les écritures interrompues.
function rollback(store) {
  const raw = store.getItem(journal);
  if (raw === null) return;
  const before = JSON.parse(raw);
  if (!before || Array.isArray(before) || typeof before !== 'object' ||
      !Object.entries(before).every(([name, v]) => domains.includes(name) && (v === null || typeof v === 'string'))) {
    throw new Error('Journal illisible.');
  }
  for (const [name, old] of Object.entries(before).reverse()) {
    if (store.getItem(key(name)) !== old) write(store, name, old);
  }
  store.removeItem(journal);
}

export class LocalData {
  constructor(store) {
    this.store = store;
    this.load();
  }

  // Appelé une seconde fois avant le montage des panneaux si la synchronisation
  // apporte des données. Ensuite, les modules gardent des références à `data`.
  load() {
    this.data = blankWork();
    this.session = undefined;
    this.previous = {};
    this.invalid = new Set();
    this.pending = new Set();
    this.error = '';
    try {
      this.store ??= storage;
      rollback(this.store);
      for (const name of domains) {
        const raw = this.previous[name] = this.store.getItem(key(name));
        if (raw === null) continue;
        try {
          const value = JSON.parse(raw);
          const result = validateDomain(name, value);
          if (name === 'game') this.session = result;
          this.data[name] = value;
        } catch { this.invalid.add(name); }
      }
    } catch { this.error = 'Stockage inaccessible ou restauration interrompue. Téléchargez une copie puis rechargez la page.'; }
  }

  get warning() {
    const bad = [...this.invalid].map(n => labels[n]).join(', ');
    if (this.error) return this.error;
    const warning = bad ? bad + ' · données illisibles exclues de la copie. Restaurez un fichier valide.' : '';
    return [warning, this.canRetry ? full : ''].filter(Boolean).join(' ');
  }

  get canRetry() {
    return !this.error && [...this.pending].some(name => !this.invalid.has(name));
  }

  // Valeur écrite, y compris par un autre onglet.
  stored(name) {
    const raw = this.store.getItem(key(name));
    return raw === null ? blankWork()[name] : JSON.parse(raw);
  }

  unchanged(name) {
    return this.store.getItem(journal) === null && this.store.getItem(key(name)) === this.previous[name];
  }

  save(name, value) {
    this.data[name] = value;
    this.pending.add(name);
    if (!this.invalid.has(name) && !this.error) {
      try {
        if (!this.unchanged(name)) this.error = conflict;
        else {
          const raw = JSON.stringify(value);
          write(this.store, name, raw);
          this.previous[name] = raw;
          this.pending.delete(name);
          this.onSaved?.();
        }
      } catch { /* La valeur en mémoire reste exportable. */ }
    }
    this.onChange?.();
  }

  retry() {
    for (const name of [...this.pending]) if (!this.invalid.has(name)) this.save(name, this.data[name]);
  }

  preview() {
    return previewBackup(JSON.stringify({ format: 'ChessLab', version: 1, ...this.data }));
  }

  exportFile() {
    return JSON.stringify(this.preview().data);
  }

  replace(file) {
    const { data } = previewBackup(JSON.stringify(file));
    if (this.error) throw new Error(this.error);
    const before = {}, after = {};
    for (const name of domains) {
      if (!this.unchanged(name)) throw new Error(conflict);
      const raw = JSON.stringify(data[name]);
      if (raw === this.previous[name]) continue;
      before[name] = this.previous[name];
      after[name] = raw;
    }
    if (!Object.keys(after).length) return;
    let started = false;
    try {
      put(this.store, journal, JSON.stringify(before));
      started = true;
      for (const [name, raw] of Object.entries(after)) write(this.store, name, raw);
      this.store.removeItem(journal);
    } catch {
      try { if (started) rollback(this.store); }
      catch {
        this.error = 'Restauration interrompue. Libérez de l’espace et rechargez pour récupérer les données précédentes.';
        this.onChange?.();
        throw new Error(this.error);
      }
      throw new Error('Restauration annulée. ' + full);
    }
    // La page va redémarrer. Les anciens traitements ne doivent plus écrire.
    this.error = 'Restauration terminée. Rechargez la page.';
  }
}

export const local = new LocalData();
