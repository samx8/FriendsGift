// src/storage.js — ÚNICA puerta a localStorage del proyecto. Nadie más accede a localStorage directo.
// Claves namespaced + versionadas: `punk:v1:<key>`. Jamás lanza: JSON corrupto → fallback; quota → false.
const PREFIX = 'punk:v1';

export function storageAvailable() { // patrón MDN
  try {
    const k = '__punk_test__';
    localStorage.setItem(k, k);
    localStorage.removeItem(k);
    return true;
  } catch { return false; }
}

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`${PREFIX}:${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) ?? fallback; // JSON corrupto → catch → fallback (Pitfall 4)
  } catch { return fallback; }
}

export function save(key, value) {
  try {
    localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
    return true;
  } catch { return false; } // QuotaExceeded → degradar, no romper (Pitfall 4)
}

export function remove(key) {
  try { localStorage.removeItem(`${PREFIX}:${key}`); } catch { /* noop */ }
}
