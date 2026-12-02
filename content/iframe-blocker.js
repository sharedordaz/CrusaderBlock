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
      "width:100%;height:100%;min-height:160px;display:grid;place-items:center;padding:16px;" +
      "text-align:center;background:#181c24;color:#f3f4f6;font-family:system-ui,sans-serif;" +
      "border:1px solid #30343d;border-radius:10px;box-sizing:border-box";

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

  function replaceIframe(iframe) {
    if (!iframe?.isConnected || iframe.dataset?.crusaderBlocked === "true") return;

    const placeholder = document.createElement("div");
    placeholder.dataset.crusaderBlocked = "true";
    placeholder.setAttribute("role", "alert");

    const computed = getComputedStyle(iframe);
    placeholder.style.width =
      computed.width && computed.width !== "auto" ? computed.width : (iframe.width ? `${iframe.width}px` : "100%");
    placeholder.style.height =
      computed.height && computed.height !== "auto" ? computed.height : (iframe.height ? `${iframe.height}px` : "240px");
    placeholder.style.maxWidth = "100%";
    placeholder.style.display = "block";
    placeholder.style.overflow = "hidden";

    const host = getIframeHost(iframe);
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
          card.querySelectorAll("img").forEach((img) => {
            const relative = img.getAttribute("src");
            if (relative) img.src = browserApi.runtime.getURL(relative.replace(/^\.\.\//, ""));
          });
          const hostText = card.querySelector("#host");
          if (hostText) hostText.textContent = host ? `Blocked domain: ${host}` : "Blocked by Crusader Block";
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

  /** Escanea todos los iframes actuales según las banderas activas (elimina la duplicación). */
  ns.scanIframes = function (blockIframesEnabled, blockAllIframesEnabled) {
    if (blockAllIframesEnabled) {
      document.querySelectorAll("iframe").forEach(replaceIframe);
    } else if (blockIframesEnabled) {
      document.querySelectorAll("iframe").forEach(async (iframe) => {
        if (await iframeTargetsBlockedDomain(iframe)) replaceIframe(iframe);
      });
    }
  };
})();