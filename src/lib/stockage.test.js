import { afterEach, expect, test, vi } from 'vitest';
import { demanderStockagePersistant } from './stockage.js';

afterEach(() => vi.unstubAllGlobals());

test('API absente : false', async () => {
  vi.stubGlobal('navigator', {});
  expect(await demanderStockagePersistant()).toBe(false);
});

test('déjà persistant : true, sans redemander', async () => {
  const persist = vi.fn();
  vi.stubGlobal('navigator', { storage: { persisted: async () => true, persist } });
  expect(await demanderStockagePersistant()).toBe(true);
  expect(persist).not.toHaveBeenCalled();
});

test('demande refusée : false', async () => {
  vi.stubGlobal('navigator', { storage: { persisted: async () => false, persist: async () => false } });
  expect(await demanderStockagePersistant()).toBe(false);
});

test('demande acceptée : true', async () => {
  vi.stubGlobal('navigator', { storage: { persisted: async () => false, persist: async () => true } });
  expect(await demanderStockagePersistant()).toBe(true);
});

test("erreur du navigateur : false, jamais d'exception", async () => {
  vi.stubGlobal('navigator', {
    storage: {
      persisted: async () => false,
      persist: async () => {
        throw new Error('refus');
      },
    },
  });
  expect(await demanderStockagePersistant()).toBe(false);
});
