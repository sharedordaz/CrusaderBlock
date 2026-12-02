import { COOLDOWN_ENABLED } from "./config.js";

export function getPopupElements(controls) {
  const controlElements = Object.fromEntries(
    Object.keys(controls).map((id) => [id, document.getElementById(id)])
  );

  return {
    controls: controlElements,
    customDomains: document.getElementById("customDomains"),
    customWords: document.getElementById("customWords"),
    customWordsEnabled: document.getElementById("customWordsEnabled"),
    unlockText: document.getElementById("unlockText")
  };
}

export function renderCountdown(unlockTextEl, cooldowns) {
  if (!COOLDOWN_ENABLED) {
    unlockTextEl.textContent = "";
    return;
  }

  const active = Object.entries(cooldowns)
    .filter(([, until]) => until > Date.now())
    .sort((a, b) => a[1] - b[1]);

  if (!active.length) {
    unlockTextEl.textContent = "";
    return;
  }

  const remaining = active[0][1] - Date.now();
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.ceil((remaining % 60000) / 1000);

  unlockTextEl.textContent = remaining < 60000 ? `${seconds}s` : `${hours}h ${minutes}m`;
}

export function renderPopupState(els, controlsConfig, state) {
  const { domainSettings, keywordSettings, customDomains, cooldowns } = state;
  const now = Date.now();

  for (const [id, cfg] of Object.entries(controlsConfig)) {
    const groupData = cfg.group === "domainSettings" ? domainSettings : keywordSettings;
    const isEnabled = cfg.defaultOn
      ? groupData[cfg.key] !== false
      : Boolean(groupData[cfg.key]);

    els.controls[id].checked = isEnabled;
    els.controls[id].disabled = COOLDOWN_ENABLED && (cooldowns[id] || 0) > now;
  }

  if (document.activeElement !== els.customDomains) {
    els.customDomains.value = customDomains.join("\n");
  }
  els.customDomains.disabled = COOLDOWN_ENABLED && (cooldowns.customDomains || 0) > now;

  if (document.activeElement !== els.customWords) {
    const savedWords = Array.isArray(keywordSettings.censorCustom) ? keywordSettings.censorCustom : [];
    els.customWords.value = savedWords.join("\n");
  }
  els.customWordsEnabled.checked = keywordSettings.customWordsEnabled === true;
  els.customWordsEnabled.disabled = COOLDOWN_ENABLED && (cooldowns.customWords || 0) > now;

  renderCountdown(els.unlockText, cooldowns);
}