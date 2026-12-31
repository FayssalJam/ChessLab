import { gcm } from '@noble/ciphers/aes.js';
import { concatBytes } from '@noble/ciphers/utils.js';

const encoder = new TextEncoder();
const decode = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
function encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

// Interface synchrone de LocalData, y compris pour le journal de restauration.
// Le nom du domaine et le propriétaire font partie des données authentifiées.
export function privateStorage(disk, owner, localKey) {
  const key = decode(localKey);
  if (key.length !== 32) throw new Error('Clé locale invalide.');
  const prefix = 'cc.private.v1.' + owner + '.';
  function cipher(name, nonce) {
    return gcm(key, nonce, encoder.encode(prefix + name));
  }
  return {
    getItem(name) {
      const raw = disk.getItem(prefix + name);
      if (raw === null) return null;
      const bytes = decode(raw);
      const plain = cipher(name, bytes.subarray(0, 12)).decrypt(bytes.subarray(12));
      return new TextDecoder().decode(plain);
    },
    setItem(name, value) {
      const nonce = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = cipher(name, nonce).encrypt(encoder.encode(value));
      disk.setItem(prefix + name, encode(concatBytes(nonce, encrypted)));
    },
    removeItem(name) { disk.removeItem(prefix + name); },
  };
}

// Accès différé pour les navigateurs qui bloquent localStorage.
export const guest = {
  getItem: name => localStorage.getItem(name),
  setItem: (name, value) => localStorage.setItem(name, value),
  removeItem: name => localStorage.removeItem(name),
};
export let storage = guest;
export function openPrivateStorage({ id, localKey }) {
  storage = privateStorage(guest, id, localKey);
}
