import { DOMAIN_GROUPS } from "../lists/domains.js";
import { browserApi, storageGet, processExpiredCooldowns } from "./storage.js";
import { buildActiveDomains } from "./blocklists.js";
import { isUrlInSet } from "./matcher.js";
import { removeTab, showProtectedPopup } from "./ui-actions.js";

let activeDomains = new Set();
let readyPromise = null;

async function refreshDomains() {
  const saved = await storageGet([
    "domainSettings",
    "keywordSettings",
    "cooldowns",
    "customDomains",
    "pendingCustomDomains"
  ]);

  const { domainSettings, customDomains } = await processExpiredCooldowns(saved);
  activeDomains = await buildActiveDomains(DOMAIN_GROUPS, domainSettings, customDomains);
}

function ensureReady() {
  if (!readyPromise) {
    readyPromise = refreshDomains();
  }
  return readyPromise;
}

async function checkAndBlockTab(tabId, url) {
  if (!url || tabId < 0 || !url.startsWith("http")) return;
  await ensureReady();

  if (isUrlInSet(url, activeDomains)) {
    const hostname = new URL(url).hostname;
    removeTab(tabId);
    showProtectedPopup("page", hostname);
  }
}

// 1. Navegación principal
browserApi.webNavigation?.onBeforeNavigate?.addListener(async (details) => {
  if (details.frameId === 0) {
    await checkAndBlockTab(details.tabId, details.url);
  }
});

// 2. Fallback para SPAs y pestañas ya abiertas
browserApi.tabs?.onUpdated?.addListener((tabId, changeInfo, tab) => {
  const url = changeInfo.url || tab?.url;
  if (url) checkAndBlockTab(tabId, url);
});

// 3. Mensajes desde popup y content scripts
browserApi.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "CHECK_IFRAME") {
    ensureReady()
      .then(() => sendResponse?.({ blocked: isUrlInSet(message.url, activeDomains) }))
      .catch(() => sendResponse?.({ blocked: false }));
    return true;
  }

  if (message?.type === "UPDATE_SETTINGS") {
    readyPromise = refreshDomains();
    sendResponse?.({ ok: true });
  }

  if (message?.type === "CLOSE_TAB" && sender.tab?.id !== undefined) {
    removeTab(sender.tab.id);
    showProtectedPopup("keyword", message.reason || "");
  }
});

// 4. Sincronización ante cambios de storage y alarmas de cooldown
browserApi.storage?.onChanged?.addListener((changes, area) => {
  if (area === "local") readyPromise = refreshDomains();
});

if (browserApi.alarms?.create) {
  browserApi.alarms.create("cruzader-cooldown-check", { periodInMinutes: 5 });
  browserApi.alarms.onAlarm?.addListener((alarm) => {
    if (alarm.name === "cruzader-cooldown-check") {
      readyPromise = refreshDomains();
    }
  });
}

ensureReady();