(() => {
  const ns = (globalThis.CrusaderContent = globalThis.CrusaderContent || {});

  ns.startDomObserver = function (getState) {
    const observer = new MutationObserver((mutations) => {
      const {
        wordFilter,
        censorEnabled,
        closeTabsEnabled,
        blockIframesEnabled,
        blockAllIframesEnabled,
        blockImagesEnabled,
        blockVideosEnabled
      } = getState();

      if (ns.checkAndCloseTab(wordFilter, closeTabsEnabled)) return;

      ns.scanIframes(blockIframesEnabled, blockAllIframesEnabled);

      if (blockImagesEnabled || blockVideosEnabled) {
          ns.scanMedia(document, {
          blockImages: blockImagesEnabled,
          blockVideos: blockVideosEnabled
          });
      }
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          ns.censorText(mutation.target.parentElement || mutation.target, wordFilter, censorEnabled);
          continue;
        }

        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.TEXT_NODE) {
            ns.censorText(node.parentElement || node, wordFilter, censorEnabled);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            ns.censorText(node, wordFilter, censorEnabled);
          }
        }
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