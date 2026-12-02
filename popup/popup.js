import { DEBUG_COOLDOWN, SHUTDOWN_COOLDOWN } from "./config.js";
import {
  loadAndSyncState,
  updateControlSetting,
  updateCustomDomains,
  updateCustomWordsList,
  toggleCustomWordsEnabled,
  storageRemove,
  notifySettingsChanged
} from "./storage-service.js";
import { getPopupElements, renderPopupState } from "./ui-renderer.js";

const CONTROLS = globalThis.CONTROLS;
const els = getPopupElements(CONTROLS);

async function refreshUI() {
  try {
    const state = await loadAndSyncState(CONTROLS);
    renderPopupState(els, CONTROLS, state);
  } catch (error) {
    console.error("Could not load Crusader Block popup settings:", error);
  }
}

for (const [id, cfg] of Object.entries(CONTROLS)) {
  els.controls[id].addEventListener("change", async () => {
    await updateControlSetting(id, cfg, els.controls[id].checked);
    await refreshUI();
  });
}

els.customDomains.addEventListener("change", async () => {
  await updateCustomDomains(els.customDomains.value);
  await refreshUI();
});

els.customWords.addEventListener("change", async () => {
  await updateCustomWordsList(els.customWords.value);
});

els.customWordsEnabled.addEventListener("change", async (event) => {
  await toggleCustomWordsEnabled(event.target.checked);
  await refreshUI();
});

if (SHUTDOWN_COOLDOWN) {
  globalThis.resetCooldowns = async () => {
    await storageRemove(["cooldowns", "pendingCustomDomains"]);
    notifySettingsChanged();
    await refreshUI();
    console.log("Cooldowns cleared!");
  };
}

refreshUI();
setInterval(refreshUI, DEBUG_COOLDOWN ? 1000 : 60000);