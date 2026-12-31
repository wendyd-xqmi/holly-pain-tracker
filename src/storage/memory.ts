import type { Entry, Settings } from '../model/types';
import type { Storage } from './diary';

/** Used in a browser and in Expo Go, which can't encrypt. Nothing is written to the device. */
export function memoryStorage(): Storage {
  const entries = new Map<string, Entry>();
  let settings: Partial<Settings> = {};
  return {
    kind: 'demo',
    load: async () => ({ entries: [...entries.values()], settings }),
    put: async (list) => list.forEach((e) => entries.set(e.id, e)),
    remove: async (id) => void entries.delete(id),
    saveSettings: async (s) => void (settings = s),
    wipe: async () => { entries.clear(); settings = {}; },
  };
}
