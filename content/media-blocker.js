(() => {
  const ns = (globalThis.CrusaderContent = globalThis.CrusaderContent || {});
  const browserApi = globalThis.browser || globalThis.chrome;

  const IMG_STYLE_ID = "crusader-block-images-style";
  const VID_STYLE_ID = "crusader-block-videos-style";
  const MIN_PLACEHOLDER_SIZE = 90;
  const mediaPlaceholders = new Map();
  const hiddenMedia = new Map();

  function syncStyleTag(id, enabled, cssText) {
    let styleEl = document.getElementById(id);
    if (!enabled) {
      styleEl?.remove();
      return;
    }
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = id;
      styleEl.textContent = cssText;
      (document.head || document.documentElement).appendChild(styleEl);
    }
  }

  function createMediaPlaceholder(width, height, labelText) {
    const placeholder = document.createElement("div");
    placeholder.dataset.crusaderMediaPlaceholder = "true";
    placeholder.style.cssText = `
      width: ${width}px;
      height: ${height}px;
      max-width: 100%;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px;
      background: #14161c;
      color: #e5e7eb;
      border: 1px solid #ef4444;
      border-radius: 8px;
      box-sizing: border-box;
      overflow: hidden;
      text-align: center;
      font-family: system-ui, sans-serif;
    `;

    const img = document.createElement("img");
    img.dataset.crusaderSafe = "true";
    img.src = browserApi.runtime.getURL("assets/logo.png");
    img.style.cssText = "max-width: 55%; max-height: 55%; object-fit: contain;";

    const label = document.createElement("span");
    label.textContent = labelText;
    label.style.cssText = "font-size: clamp(10px, 1.5vw, 13px); font-weight: 600; color: #9ca3af;";

    placeholder.append(img, label);
    return placeholder;
  }

  function blockImageElement(el) {
    if (!el || el.dataset?.crusaderImgBlocked === "true" || el.dataset?.crusaderSafe === "true") return;
    el.dataset.crusaderImgBlocked = "true";

    const rect = el.getBoundingClientRect();
    const width = rect.width || Number(el.getAttribute("width")) || 0;
    const height = rect.height || Number(el.getAttribute("height")) || 0;

    if (width < MIN_PLACEHOLDER_SIZE || height < MIN_PLACEHOLDER_SIZE) {
      hiddenMedia.set(el, el.style.visibility);
      el.style.setProperty("visibility", "hidden", "important");
      return;
    }

    const placeholder = createMediaPlaceholder(width, height, "Image blocked");
    mediaPlaceholders.set(placeholder, el);
    el.replaceWith(placeholder);
  }

  function blockVideoElement(video) {
    if (!video || video.dataset?.crusaderVidBlocked === "true") return;
    video.dataset.crusaderVidBlocked = "true";

    const rect = video.getBoundingClientRect();
    const width = rect.width || Number(video.getAttribute("width")) || 0;
    const height = rect.height || Number(video.getAttribute("height")) || 0;

    try {
      video.pause();
    } catch {
      // Ignorar errores en reproductores personalizados.
    }

    if (width < MIN_PLACEHOLDER_SIZE || height < MIN_PLACEHOLDER_SIZE) {
      hiddenMedia.set(video, video.style.display);
      video.style.setProperty("display", "none", "important");
      return;
    }

    const placeholder = createMediaPlaceholder(width, height, "Video blocked");
    mediaPlaceholders.set(placeholder, video);
    video.replaceWith(placeholder);
  }

  ns.restoreMedia = function ({ restoreImages = true, restoreVideos = true } = {}) {
    for (const [placeholder, original] of mediaPlaceholders.entries()) {
      const shouldRestore =
        (restoreImages && original.tagName === "IMG") ||
        (restoreVideos && original.tagName === "VIDEO");
      if (!shouldRestore) continue;

      delete original.dataset.crusaderImgBlocked;
      delete original.dataset.crusaderVidBlocked;
      if (placeholder.isConnected) placeholder.replaceWith(original);
      mediaPlaceholders.delete(placeholder);
    }

    for (const [original, previousValue] of hiddenMedia.entries()) {
      const shouldRestore =
        (restoreImages && original.tagName === "IMG") ||
        (restoreVideos && original.tagName === "VIDEO");
      if (!shouldRestore) continue;

      delete original.dataset.crusaderImgBlocked;
      delete original.dataset.crusaderVidBlocked;
      if (original.tagName === "IMG") {
        if (previousValue) original.style.visibility = previousValue;
        else original.style.removeProperty("visibility");
      } else {
        if (previousValue) original.style.display = previousValue;
        else original.style.removeProperty("display");
      }
      hiddenMedia.delete(original);
    }
  };

  /** Escanea imágenes y/o videos de forma independiente. */
  ns.scanMedia = function (root = document, { blockImages = false, blockVideos = false } = {}) {
    ns.restoreMedia({
      restoreImages: !blockImages,
      restoreVideos: !blockVideos
    });

    syncStyleTag(
      IMG_STYLE_ID,
      blockImages,
      `
        picture, svg image, [style*="background-image"] { visibility: hidden !important; }
        img:not([data-crusader-safe="true"]) { opacity: 0 !important; }
      `
    );

    syncStyleTag(
      VID_STYLE_ID,
      blockVideos,
      `video { visibility: hidden !important; }`
    );

    if (!root?.querySelectorAll) return;

    if (blockImages) {
      root.querySelectorAll("img:not([data-crusader-safe='true']), picture").forEach(blockImageElement);
    }

    if (blockVideos) {
      root.querySelectorAll("video").forEach(blockVideoElement);
    }
  };
})();