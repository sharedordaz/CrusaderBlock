import { browserApi } from "./storage.js";

let lastPopupTime = 0;

export function removeTab(tabId) {
  try {
    const result = browserApi.tabs.remove(tabId);
    if (result && typeof result.catch === "function") {
      result.catch(() => {});
    }
  } catch {
    // La pestaña ya estaba cerrada o no disponible.
  }
}

export function showProtectedPopup(reason = "page", detail = "") {
  const now = Date.now();
  if (now - lastPopupTime < 2000) return;
  lastPopupTime = now;

  if (browserApi.windows?.create) {
    const params = new URLSearchParams({ reason, detail });
    browserApi.windows.create({
      url: `${browserApi.runtime.getURL("protected/protected.html")}?${params.toString()}`,
      type: "popup",
      width: 380,
      height: 480
    });
  }
}