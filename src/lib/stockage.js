// Demande au navigateur de ne pas effacer les données gardées dans l'appareil s'il manque de place.
export async function demanderStockagePersistant() {
  try {
    const stockage = globalThis.navigator?.storage;
    if (!stockage?.persist) return false;
    if (await stockage.persisted()) return true;
    return await stockage.persist();
  } catch {
    return false;
  }
}
