// Namespaced browser storage. Every key is vedhiq.carnatic.<module>.<key>, so modules
// never read or overwrite each other's settings (AGENTS.md section 3).

export const NAMESPACE = 'vedhiq.carnatic';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function storageKey(module, key) {
  if (!SLUG.test(module)) throw new Error(`Invalid module name for storage: "${module}"`);
  if (!SLUG.test(key)) throw new Error(`Invalid storage key: "${key}"`);
  return `${NAMESPACE}.${module}.${key}`;
}

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // storage blocked (privacy mode): settings last for this visit only
  }
}

export function createStore(module, storage = defaultStorage()) {
  storageKey(module, 'probe'); // validate the module name once
  return {
    get(key, fallback = null) {
      try {
        const raw = storage?.getItem(storageKey(module, key));
        return raw === null || raw === undefined ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage?.setItem(storageKey(module, key), JSON.stringify(value));
      } catch {
        /* quota or privacy mode: ignore */
      }
    },
    remove(key) {
      try {
        storage?.removeItem(storageKey(module, key));
      } catch {
        /* ignore */
      }
    },
  };
}
