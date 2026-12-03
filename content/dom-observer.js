(() => {
  const ns = (globalThis.CrusaderContent = globalThis.CrusaderContent || {});
  const browserApi = globalThis.browser || globalThis.chrome;

  ns.startDomObserver = function (getState) {
    let pendingElements = new Set();
    let pendingTextNodes = new Set();
    let scheduled = false;

    function flushMutations() {
      scheduled = false;

      const {
        wordFilter,
        censorEnabled,
        closeTabsEnabled,
        blockIframesEnabled,
        blockAllIframesEnabled,
        blockImagesEnabled,
        blockVideosEnabled
      } = getState();

      const anyActive =
        censorEnabled ||
        closeTabsEnabled ||
        blockIframesEnabled ||
        blockAllIframesEnabled ||
        blockImagesEnabled ||
        blockVideosEnabled;

      if (!anyActive) {
        pendingElements.clear();
        pendingTextNodes.clear();
        return;
      }

      // 1. Cierre por keyword: revisar solo el título y los elementos recién agregados (nunca todo document.body.innerText)
      if (closeTabsEnabled && wordFilter) {
        const matchedTitle = wordFilter.findMatch(document.title);
        if (matchedTitle) {
          browserApi.runtime.sendMessage({ type: "CLOSE_TAB", reason: matchedTitle });
          return;
        }

        for (const el of pendingElements) {
          if (!el.isConnected) continue;
          const matchedNode = wordFilter.findMatch(el.textContent || "");
          if (matchedNode) {
            browserApi.runtime.sendMessage({ type: "CLOSE_TAB", reason: matchedNode });
            return;
          }
        }
      }

      // 2. Procesar únicamente los subárboles recién insertados
      for (const el of pendingElements) {
        if (!el.isConnected) continue;

        if (blockIframesEnabled || blockAllIframesEnabled) {
          ns.scanIframes(blockIframesEnabled, blockAllIframesEnabled, el);
        }

        if (blockImagesEnabled || blockVideosEnabled) {
          ns.scanMedia(el, {
            blockImages: blockImagesEnabled,
            blockVideos: blockVideosEnabled
          });
        }

        if (censorEnabled && wordFilter) {
          ns.censorText(el, wordFilter, true);
        }
      }

      // 3. Censurar nodos de texto sueltos que hayan mutado
      if (censorEnabled && wordFilter) {
        for (const textNode of pendingTextNodes) {
          if (!textNode.isConnected) continue;
          const parent = textNode.parentElement;
          if (parent) ns.censorText(parent, wordFilter, true);
        }
      }

      pendingElements.clear();
      pendingTextNodes.clear();
    }

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          pendingTextNodes.add(mutation.target);
          continue;
        }

        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            pendingElements.add(node);
          } else if (node.nodeType === Node.TEXT_NODE) {
            pendingTextNodes.add(node);
          }
        }
      }

      if (!scheduled && (pendingElements.size > 0 || pendingTextNodes.size > 0)) {
        scheduled = true;
        setTimeout(flushMutations, 180);
      }
    });

    observer.observe(document.documentElement || document, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return observer;
  };
})();