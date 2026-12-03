(() => {
  const ns = (globalThis.CrusaderContent = globalThis.CrusaderContent || {});
  const browserApi = globalThis.browser || globalThis.chrome;

  const iframePlaceholders = new Map();
  let blockedFrameTemplatePromise = null;

  function loadBlockedFrameTemplate() {
    if (!blockedFrameTemplatePromise) {
      blockedFrameTemplatePromise = Promise.all([
        fetch(browserApi.runtime.getURL("iframe/iframe_blocked.html")).then((res) => {
          if (!res.ok) throw new Error(`Blocked iframe HTML failed: ${res.status}`);
          return res.text();
        }),
        fetch(browserApi.runtime.getURL("iframe/iframe_blocked.css")).then((res) => {
          if (!res.ok) throw new Error(`Blocked iframe CSS failed: ${res.status}`);
          return res.text();
        })
      ]).catch((error) => {
        console.error("Could not load the blocked iframe template:", error);
        return [null, null];
      });
    }
    return blockedFrameTemplatePromise;
  }

  function createFallbackBlockedFrame(host) {
    const card = document.createElement("div");
    card.style.cssText =
      "width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "padding:16px;text-align:center;background:#181c24;color:#f3f4f6;font-family:system-ui,sans-serif;" +
      "border:1px solid #ef4444;border-radius:10px;box-sizing:border-box;overflow:hidden";

    const heading = document.createElement("strong");
    heading.textContent = "Iframe blocked";
    const detail = document.createElement("div");
    detail.textContent = host ? `Blocked domain: ${host}` : "Blocked by Crusader Block";
    detail.style.marginTop = "8px";

    card.append(heading, detail);
    return card;
  }

  function getIframeHost(iframe) {
    try {
      const src = iframe.currentSrc || iframe.src;
      return src ? new URL(src, document.baseURI).hostname : "";
    } catch {
      return "";
    }
  }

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

  /** Mide el tamaño real en pantalla del iframe antes de quitarlo del DOM. */
  function copyIframeDimensions(iframe, placeholder) {
    const rect = iframe.getBoundingClientRect();
    const computed = getComputedStyle(iframe);

    const width =
      rect.width > 0
        ? `${rect.width}px`
        : iframe.style.width || (iframe.width ? `${iframe.width}px` : "100%");

    const height =
      rect.height > 0
        ? `${rect.height}px`
        : iframe.style.height || (iframe.height ? `${iframe.height}px` : "240px");

    placeholder.style.width = width;
    placeholder.style.height = height;
    placeholder.style.minWidth = width;
    placeholder.style.minHeight = height;
    placeholder.style.maxWidth = "100%";
    placeholder.style.display =
      computed.display === "inline" ? "inline-block" : computed.display || "block";
    placeholder.style.boxSizing = "border-box";
    placeholder.style.overflow = "hidden";
    placeholder.style.margin = computed.margin;
  }

  function replaceIframe(iframe) {
    if (!iframe?.isConnected || iframe.dataset?.crusaderBlocked === "true") return;

    const placeholder = document.createElement("div");
    placeholder.dataset.crusaderBlocked = "true";
    placeholder.setAttribute("role", "alert");

    copyIframeDimensions(iframe, placeholder);

    const host = getIframeHost(iframe);
    const shadow = placeholder.attachShadow({ mode: "open" });
    shadow.appendChild(createFallbackBlockedFrame(host));

    iframe.dataset.crusaderBlocked = "true";
    iframePlaceholders.set(iframe, placeholder);
    iframe.replaceWith(placeholder);

    loadBlockedFrameTemplate().then(([html, css]) => {
      if (!placeholder.isConnected) return;

      shadow.replaceChildren();

      const baseStyle = document.createElement("style");
      baseStyle.textContent = `
        :host { display: block; width: 100%; height: 100%; }
        main { width: 100% !important; height: 100% !important; max-width: none !important; box-sizing: border-box; }
      `;
      shadow.appendChild(baseStyle);

      if (css) {
        const style = document.createElement("style");
        style.textContent = css;
        shadow.appendChild(style);
      }

      if (html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const card = doc.querySelector("main")?.cloneNode(true);
        if (card) {
          card.querySelectorAll("img").forEach((img) => {
            const relative = img.getAttribute("src");
            if (relative) {
              img.src = browserApi.runtime.getURL(relative.replace(/^\.\.\//, ""));
            }
          });
          const hostText = card.querySelector("#host");
          if (hostText) {
            hostText.textContent = host ? `Blocked domain: ${host}` : "Blocked by Crusader Block";
          }
          shadow.appendChild(card);
          return;
        }
      }

      shadow.appendChild(createFallbackBlockedFrame(host));
    });
  }

  ns.restoreBlockedIframes = function () {
    for (const [iframe, placeholder] of iframePlaceholders.entries()) {
      if (placeholder.isConnected) placeholder.replaceWith(iframe);
      delete iframe.dataset.crusaderBlocked;
      iframePlaceholders.delete(iframe);
    }
  };

  ns.scanIframes = function (blockIframesEnabled, blockAllIframesEnabled, root = document) {
    if (!root?.querySelectorAll) return;

    const iframes = root.tagName === "IFRAME"
      ? [root]
      : Array.from(root.querySelectorAll("iframe"));

    if (blockAllIframesEnabled) {
      iframes.forEach(replaceIframe);
    } else if (blockIframesEnabled) {
      iframes.forEach(async (iframe) => {
        if (await iframeTargetsBlockedDomain(iframe)) replaceIframe(iframe);
      });
    }
  };
})();