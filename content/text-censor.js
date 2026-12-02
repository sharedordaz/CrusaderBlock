(() => {
  const ns = (globalThis.CrusaderContent = globalThis.CrusaderContent || {});
  const browserApi = globalThis.browser || globalThis.chrome;

  const IGNORED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"]);

  /** Revisa el título y el texto visible en busca de palabras que deban cerrar la pestaña. */
  ns.checkAndCloseTab = function (wordFilter, closeTabsEnabled) {
    if (!closeTabsEnabled || !wordFilter) return false;

    const matchedTitle = wordFilter.findMatch(document.title);
    if (matchedTitle) {
      browserApi.runtime.sendMessage({ type: "CLOSE_TAB", reason: matchedTitle });
      return true;
    }

    const matchedBody = wordFilter.findMatch(document.body?.innerText || "");
    if (matchedBody) {
      browserApi.runtime.sendMessage({ type: "CLOSE_TAB", reason: matchedBody });
      return true;
    }

    return false;
  };

  /** Reemplaza coincidencias en los nodos de texto dentro de `root`. */
  ns.censorText = function (root, wordFilter, censorEnabled) {
    if (!root || !censorEnabled || !wordFilter) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.parentElement) return NodeFilter.FILTER_REJECT;
        return IGNORED_TAGS.has(node.parentElement.tagName)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    for (const node of nodes) {
      const censored = wordFilter.process(node.nodeValue);
      if (censored !== node.nodeValue) node.nodeValue = censored;
    }
  };
})();