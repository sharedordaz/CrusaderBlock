export const browserApi = globalThis.browser || globalThis.chrome;
const storage = browserApi.storage.local;

export function storageGet(keys) {
  return storage.get(keys)
    .then((result) => result || {})
    .catch((error) => {
      console.error("Could not read Crusader Block storage:", error);
      return {};
    });
}

export function storageSet(values) {
  return storage.set(values).catch((error) => {
    console.error("Could not save Crusader Block settings:", error);
  });
}

export function storageRemove(keys) {
  return storage.remove(keys).catch(() => {});
}

/** Revisa si hay cooldowns expirados y actualiza los objetos de configuración. */
export async function processExpiredCooldowns(saved) {
  const domainSettings = { adult: true, ...(saved.domainSettings || {}) };
  const keywordSettings = { ...(saved.keywordSettings || {}) };
  let customDomains = saved.customDomains || [];
  const cooldowns = { ...(saved.cooldowns || {}) };
  const now = Date.now();

  let needsSave = false;
  let clearPendingDomains = false;

  for (const id of Object.keys(cooldowns)) {
    if (cooldowns[id] <= now) {
      if (id === "customDomains" && Array.isArray(saved.pendingCustomDomains)) {
        customDomains = saved.pendingCustomDomains;
        clearPendingDomains = true;
      } else if (id === "customWords") {
        keywordSettings.customWordsEnabled = false;
      } else if (id === "keywordCensor") {
        keywordSettings.censor = false;
      } else if (id === "closeTabs") {
        keywordSettings.closeTab = false;
      } else {
        domainSettings[id] = false;
      }
      delete cooldowns[id];
      needsSave = true;
    }
  }

  if (needsSave) {
    await storageSet({ domainSettings, keywordSettings, customDomains, cooldowns });
    if (clearPendingDomains) {
      await storageRemove("pendingCustomDomains");
    }
  }

  return { domainSettings, keywordSettings, customDomains };
}