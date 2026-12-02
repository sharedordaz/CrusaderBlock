(() => {
  const browserApi = globalThis.browser || globalThis.chrome;
  const ns = globalThis.CrusaderContent;
  if (!browserApi?.runtime || !ns) return;

  try {
    const protectedUrl = browserApi.runtime.getURL("protected/protected.html");
    if (window.location.href.startsWith(protectedUrl)) return;
  } catch {
    // Continuar si no se puede resolver la URL protegida.
  }

  const state = {
    censorEnabled: true,
    closeTabsEnabled: true,
    blockIframesEnabled: false,
    blockAllIframesEnabled: false,
    blockImagesEnabled: false,
    blockVideosEnabled: false,
    wordFilter: null
  };

  function buildWordFilter(keywordSettings) {
    const baseWords = globalThis.KEYWORDS?.censor || [];
    const customWords =
      keywordSettings.customWordsEnabled === true && Array.isArray(keywordSettings.censorCustom)
        ? keywordSettings.censorCustom
        : [];
    const sourceWords = baseWords.concat(customWords);

    return globalThis.WORD_FILTER
      ? globalThis.WORD_FILTER.create(sourceWords)
      : new globalThis.WordFilterMiddleware(sourceWords);
  }

  function refreshSettings() {
    if (!browserApi.storage?.local) return;

    browserApi.storage.local
      .get(["domainSettings", "keywordSettings"])
      .then((result) => {
        const domainSettings = result.domainSettings || {};
        state.blockIframesEnabled = domainSettings.blockIframes === true;
        state.blockAllIframesEnabled = domainSettings.blockAllIframes === true;

        ns.restoreBlockedIframes();
        ns.scanIframes(state.blockIframesEnabled, state.blockAllIframesEnabled);

        const keywordSettings = result.keywordSettings || {};
        state.censorEnabled = keywordSettings.censor !== false;
        state.closeTabsEnabled = keywordSettings.closeTab !== false;
        state.wordFilter = buildWordFilter(keywordSettings);
        state.blockImagesEnabled = domainSettings.blockImages === true;
        state.blockVideosEnabled = domainSettings.blockVideos === true;

        ns.scanMedia(document, {
          blockImages: state.blockImagesEnabled,
          blockVideos: state.blockVideosEnabled
        });

        if (!ns.checkAndCloseTab(state.wordFilter, state.closeTabsEnabled)) {
          if (state.censorEnabled) {
            ns.censorText(document.body, state.wordFilter, state.censorEnabled);
          }
        }
      })
      .catch((error) => console.error("Could not load Crusader Block settings:", error));
  }

  browserApi.storage?.onChanged?.addListener((changes, area) => {
    if (area === "local" && (changes.keywordSettings || changes.domainSettings)) {
      refreshSettings();
    }
  });

  refreshSettings();
  ns.startDomObserver(() => state);
})();