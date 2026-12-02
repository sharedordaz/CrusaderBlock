(() => {
  const browserApi = globalThis.browser || globalThis.chrome;
  if (!browserApi?.runtime) return;

  try {
    const protectedUrl = browserApi.runtime.getURL("protected/protected.html");
    if (window.location.href.startsWith(protectedUrl)) return;
  } catch {
    // Continue normal keyword processing if the protected URL cannot be detected.
  }

  let censorEnabled = true;
  let closeTabsEnabled = true;
  let blockIframesEnabled = false;
  let blockAllIframesEnabled = false;
  let wordFilter = null;

  /** Reads storage consistently in Chromium and Firefox. */
  function getKeywordSettings() {
      return browserApi.storage.local.get(["keywordSettings"])
        .then((result) => result || {});
    }

  /** Escapes regular-expression characters so keyword text is matched literally. */
  const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /** Loads censor settings and builds the unified multilingual keyword filter. */
  function refreshWords() {
    if (!browserApi.storage?.local) return;

    getKeywordSettings().then((result) => {
      const settings = result.keywordSettings || {};
      censorEnabled = settings.censor !== false;
      closeTabsEnabled = settings.closeTab !== false;

      const sourceWords = (KEYWORDS.censor || []).concat(
        settings.customWordsEnabled === true && Array.isArray(settings.censorCustom)
          ? settings.censorCustom
          : []
      );

      wordFilter = globalThis.WORD_FILTER
        ? globalThis.WORD_FILTER.create(sourceWords)
        : new globalThis.WordFilterMiddleware(sourceWords);

      if (!checkAndCloseTab()) {
        if (censorEnabled) censorText(document.body);
      }
    }).catch((error) => console.error("Could not load Crusader Block keyword settings:", error));
  }

  /** Reports whether a text value contains at least one configured blocked phrase. */
  function containsBlockedPhrase(text, words) {
    if (!text || !words.length) return false;
    const haystack = text.toLocaleLowerCase();
    return words.some((word) => {
      const normalized = String(word).trim().toLocaleLowerCase();
      return normalized && haystack.includes(normalized);
    });
  }

  /** Finds the exact configured keyword matched in text. */
  function findBlockedPhrase(text, words) {
    if (!text) return "";
    const haystack = text.toLocaleLowerCase();
    return words.find((word) => {
      const normalized = String(word).trim().toLocaleLowerCase();
      return normalized && haystack.includes(normalized);
    }) || "";
  }

  /** Checks the page title and body for any unified multilingual blocked word. */
  function checkAndCloseTab() {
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
  }

  /** Replaces matching text nodes inside root with ASCII bricks. */
  function censorText(root) {
    if (!root || !censorEnabled || !wordFilter) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.parentElement) return NodeFilter.FILTER_REJECT;
        const tag = node.parentElement.tagName;
        return ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(tag)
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
  }

  const iframePlaceholders = new Map();
  let blockedFrameTemplatePromise = null;

  /** Loads the packaged blocked-frame HTML and stylesheet once. */
  function loadBlockedFrameTemplate() {
    if (!blockedFrameTemplatePromise) {
      blockedFrameTemplatePromise = Promise.all([
        fetch(browserApi.runtime.getURL("iframe/iframe_blocked.html")).then((response) => {
          if (!response.ok) throw new Error(`Blocked iframe page request failed: ${response.status}`);
          return response.text();
        }),
        fetch(browserApi.runtime.getURL("iframe/iframe_blocked.css")).then((response) => {
          if (!response.ok) throw new Error(`Blocked iframe stylesheet request failed: ${response.status}`);
          return response.text();
        })
      ]).catch((error) => {
        console.error("Could not load the blocked iframe template:", error);
        return [null, null];
      });
    }
    return blockedFrameTemplatePromise;
  }

  /** Builds a hostless fallback if extension resources cannot be loaded. */
  function createFallbackBlockedFrame(host) {
    const card = document.createElement("div");
    card.style.cssText = "width:100%;height:100%;min-height:160px;display:grid;place-items:center;padding:16px;text-align:center;background:#181c24;color:#f3f4f6;font-family:system-ui,sans-serif;border:1px solid #30343d;border-radius:10px;box-sizing:border-box";

    const heading = document.createElement("strong");
    heading.textContent = "Iframe blocked";
    const detail = document.createElement("div");
    detail.textContent = host ? `Blocked domain: ${host}` : "Blocked by Crusader Block";
    detail.style.marginTop = "8px";
    card.append(heading, detail);
    return card;
  }

  /** Replaces one iframe with the contents of iframe_blocked.html. */
  function replaceIframe(iframe) {
    if (!iframe?.isConnected || iframe.dataset?.crusaderBlocked === "true") return;

    const placeholder = document.createElement("div");
    placeholder.dataset.crusaderBlocked = "true";
    placeholder.setAttribute("role", "alert");

    const computed = getComputedStyle(iframe);
    placeholder.style.width = computed.width && computed.width !== "auto" ? computed.width : (iframe.width ? `${iframe.width}px` : "100%");
    placeholder.style.height = computed.height && computed.height !== "auto" ? computed.height : (iframe.height ? `${iframe.height}px` : "240px");
    placeholder.style.maxWidth = "100%";
    placeholder.style.display = "block";
    placeholder.style.overflow = "hidden";

    let host = "";
    try {
      const src = iframe.currentSrc || iframe.src;
      if (src) host = new URL(src, document.baseURI).hostname;
    } catch {
      host = "";
    }

    const shadow = placeholder.attachShadow({ mode: "open" });
    shadow.appendChild(createFallbackBlockedFrame(host));

    iframe.dataset.crusaderBlocked = "true";
    iframePlaceholders.set(iframe, placeholder);
    iframe.replaceWith(placeholder);

    loadBlockedFrameTemplate().then(([html, css]) => {
      if (!placeholder.isConnected) return;

      shadow.replaceChildren();
      if (css) {
        const style = document.createElement("style");
        style.textContent = css;
        shadow.appendChild(style);
      }

      if (html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const card = doc.querySelector("main")?.cloneNode(true);
        if (card) {
          card.querySelectorAll("img").forEach((image) => {
            const relative = image.getAttribute("src");
            if (relative) image.src = browserApi.runtime.getURL(relative.replace(/^\.\.\//, ""));
          });
          const hostText = card.querySelector("#host");
          if (hostText) hostText.textContent = host ? `Blocked domain: ${host}` : "Blocked by Crusader Block";
          shadow.appendChild(card);
        } else {
          shadow.appendChild(createFallbackBlockedFrame(host));
        }
      } else {
        shadow.appendChild(createFallbackBlockedFrame(host));
      }
    });
  }

  /** Restores iframes previously replaced by Crusader Block. */
  function restoreBlockedIframes() {
    for (const [iframe, placeholder] of iframePlaceholders.entries()) {
      if (placeholder.isConnected) placeholder.replaceWith(iframe);
      delete iframe.dataset.crusaderBlocked;
      iframePlaceholders.delete(iframe);
    }
  }

  /** Checks whether one iframe points to an active blocked domain. */
  async function iframeTargetsBlockedDomain(iframe) {
    let url = "";
    try {
      url = iframe.currentSrc || iframe.src;
    } catch {
      return false;
    }
    if (!url) return false;

    try {
      const response = await browserApi.runtime.sendMessage({ type: "CHECK_IFRAME", url });
      return response?.blocked === true;
    } catch {
      return false;
    }
  }

  /** Replaces or restores all iframe elements according to the two settings. */
  function applyIframeBlocking(blockDomainIframes, blockEveryIframe) {
    blockIframesEnabled = blockDomainIframes === true;
    blockAllIframesEnabled = blockEveryIframe === true;

    restoreBlockedIframes();

    if (blockAllIframesEnabled) {
      document.querySelectorAll("iframe").forEach(replaceIframe);
    } else if (blockIframesEnabled) {
      document.querySelectorAll("iframe").forEach(async (iframe) => {
        if (await iframeTargetsBlockedDomain(iframe)) replaceIframe(iframe);
      });
    }
  }

  /** Loads both domain and keyword settings for this frame. */
  function refreshSettings() {
    if (!browserApi.storage?.local) return;

    browserApi.storage.local.get(["domainSettings", "keywordSettings"]).then((result) => {
      const domainSettings = result.domainSettings || {};
      applyIframeBlocking(
        domainSettings.blockIframes === true,
        domainSettings.blockAllIframes === true
      );

      const settings = result.keywordSettings || {};
      censorEnabled = settings.censor !== false;
      closeTabsEnabled = settings.closeTab !== false;

      const sourceWords = (KEYWORDS.censor || []).concat(
        settings.customWordsEnabled === true && Array.isArray(settings.censorCustom)
          ? settings.censorCustom
          : []
      );

      wordFilter = globalThis.WORD_FILTER
        ? globalThis.WORD_FILTER.create(sourceWords)
        : new globalThis.WordFilterMiddleware(sourceWords);

      if (!checkAndCloseTab()) {
        if (censorEnabled) censorText(document.body);
      }
    }).catch((error) => console.error("Could not load Crusader Block settings:", error));
  }

  refreshSettings();

  browserApi.storage?.onChanged?.addListener((changes, area) => {
    if (area === "local" && (changes.keywordSettings || changes.domainSettings)) {
      refreshSettings();
    }
  });

  const observer = new MutationObserver((mutations) => {
    if (checkAndCloseTab()) return;

    if (blockAllIframesEnabled) {
      document.querySelectorAll("iframe").forEach(replaceIframe);
    } else if (blockIframesEnabled) {
      document.querySelectorAll("iframe").forEach(async (iframe) => {
        if (await iframeTargetsBlockedDomain(iframe)) replaceIframe(iframe);
      });
    }

    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        censorText(mutation.target.parentElement || mutation.target);
        continue;
      }

      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          censorText(node.parentElement || node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          censorText(node);
        }
      }
    }
  });

  observer.observe(document.documentElement || document, {
    childList: true,
    subtree: true,
    characterData: true
  });
})();
