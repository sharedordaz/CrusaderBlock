import { COOLDOWN_ENABLED, COOLDOWN_MS } from "./config.js";

const browserApi = globalThis.browser || globalThis.chrome;
const storage = browserApi.storage.local;

export function storageGet(keys) {
  return storage.get(keys).then((result) => result || {});
}

export function storageSet(values) {
  return storage.set(values);
}

export function storageRemove(keys) {
  return storage.remove(keys);
}

export function notifySettingsChanged() {
  try {
    const result = browserApi.runtime.sendMessage({ type: "UPDATE_SETTINGS" });
    if (result && typeof result.catch === "function") result.catch(() => {});
  } catch {
    // El service worker puede estar despertando.
  }
}

/** Carga el estado actual, aplica desactivaciones cuyo cooldown ya venció y persiste si hubo cambios. */
export async function loadAndSyncState(controls) {
  const saved = await storageGet([
    "domainSettings",
    "cooldowns",
    "customDomains",
    "pendingCustomDomains",
    "keywordSettings"
  ]);

  const domainSettings = { ...(saved.domainSettings || {}) };
  const keywordSettings = { ...(saved.keywordSettings || {}) };
  let customDomains = saved.customDomains || [];
  let cooldowns = { ...(saved.cooldowns || {}) };
  const now = Date.now();

  if (!COOLDOWN_ENABLED) {
    if (Object.keys(cooldowns).length || saved.pendingCustomDomains) {
      cooldowns = {};
      await storageRemove(["cooldowns", "pendingCustomDomains"]).catch(() => {});
    }
    return { domainSettings, keywordSettings, customDomains, cooldowns };
  }

  let needsSave = false;
  let clearPendingDomains = false;

  for (const id of Object.keys(cooldowns)) {
    if (cooldowns[id] <= now) {
      if (id === "customDomains" && Array.isArray(saved.pendingCustomDomains)) {
        customDomains = saved.pendingCustomDomains;
        clearPendingDomains = true;
      } else if (id === "customWords") {
        keywordSettings.customWordsEnabled = false;
      } else if (controls[id]) {
        const cfg = controls[id];
        if (cfg.group === "domainSettings") domainSettings[cfg.key] = false;
        if (cfg.group === "keywordSettings") keywordSettings[cfg.key] = false;
      }
      delete cooldowns[id];
      needsSave = true;
    }
  }

  if (needsSave) {
    await storageSet({ domainSettings, keywordSettings, customDomains, cooldowns });
    if (clearPendingDomains) {
      await storageRemove("pendingCustomDomains").catch(() => {});
    }
    notifySettingsChanged();
  }

  return { domainSettings, keywordSettings, customDomains, cooldowns };
}

/** Activa de inmediato; si desactiva con cooldown activo, encola la desactivación. */
export async function updateControlSetting(id, cfg, enabled) {
  const saved = await storageGet([cfg.group, "cooldowns"]);
  const cooldowns = { ...(saved.cooldowns || {}) };
  if (COOLDOWN_ENABLED && (cooldowns[id] || 0) > Date.now()) return;

  if (enabled || !COOLDOWN_ENABLED) {
    const groupData = { ...(saved[cfg.group] || {}) };
    groupData[cfg.key] = enabled;
    delete cooldowns[id];

    await storageSet({ [cfg.group]: groupData, cooldowns });
    notifySettingsChanged();
  } else {
    cooldowns[id] = Date.now() + COOLDOWN_MS;
    await storageSet({ cooldowns });
  }
}

/** Guarda dominios agregados al instante; retrasa eliminaciones si hay cooldown. */
export async function updateCustomDomains(rawText) {
  const saved = await storageGet(["customDomains", "cooldowns"]);
  const cooldowns = { ...(saved.cooldowns || {}) };
  if (COOLDOWN_ENABLED && (cooldowns.customDomains || 0) > Date.now()) return;

  const prevDomains = saved.customDomains || [];
  const nextDomains = rawText
    .split(/\n|,/)
    .map((val) =>
      val.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0]
    )
    .filter(Boolean)
    .filter((val, idx, arr) => arr.indexOf(val) === idx);

  if (JSON.stringify(nextDomains) === JSON.stringify(prevDomains)) return;

  const removedAny = prevDomains.some((domain) => !nextDomains.includes(domain));
  if (removedAny && COOLDOWN_ENABLED) {
    cooldowns.customDomains = Date.now() + COOLDOWN_MS;
    await storageSet({ pendingCustomDomains: nextDomains, cooldowns });
  } else {
    await storageSet({ customDomains: nextDomains });
    notifySettingsChanged();
  }
}

/** Guarda la lista de palabras personalizadas sin tocar los filtros base. */
export async function updateCustomWordsList(rawText) {
  const saved = await storageGet(["keywordSettings"]);
  const keywordSettings = { ...(saved.keywordSettings || {}) };

  keywordSettings.censorCustom = rawText
    .split(/\n|,/)
    .map((val) => val.trim().toLocaleLowerCase())
    .filter(Boolean)
    .filter((val, idx, arr) => arr.indexOf(val) === idx);

  await storageSet({ keywordSettings });
  notifySettingsChanged();
}

/** Activa o desactiva el uso de la lista de palabras personalizadas. */
export async function toggleCustomWordsEnabled(enabled) {
  const saved = await storageGet(["keywordSettings", "cooldowns"]);
  const cooldowns = { ...(saved.cooldowns || {}) };
  if (COOLDOWN_ENABLED && (cooldowns.customWords || 0) > Date.now()) return;

  const keywordSettings = { ...(saved.keywordSettings || {}) };
  if (enabled || !COOLDOWN_ENABLED) {
    keywordSettings.customWordsEnabled = enabled;
    delete cooldowns.customWords;
    await storageSet({ keywordSettings, cooldowns });
    notifySettingsChanged();
  } else {
    keywordSettings.customWordsEnabled = true;
    cooldowns.customWords = Date.now() + COOLDOWN_MS;
    await storageSet({ keywordSettings, cooldowns });
  }
}