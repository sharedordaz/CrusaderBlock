import { browserApi } from "./storage.js";
import { normalizeHost } from "./matcher.js";

const blocklistCache = new Map();

/** Parsea listas en formato plano o formato archivo hosts. */
function parseBlocklist(text) {
  const domainRegex = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

  return new Set(
    text
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/\s+#.*$/, ""))
      .filter((line) => line && !line.startsWith("#"))
      .flatMap((line) => {
        const parts = line.split(/\s+/);
        const candidate = parts.length > 1 ? parts[parts.length - 1] : parts[0];
        if (!candidate || candidate === "0.0.0.0" || candidate === "127.0.0.1") return [];

        const cleaned = normalizeHost(
          candidate.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split("/")[0].split(":")[0]
        );
        return [cleaned];
      })
      .filter((domain) => domain && domainRegex.test(domain))
  );
}

/** Carga y cachea cualquier archivo .txt empaquetado en assets/. */
export async function loadPackagedBlocklist(assetPath, label) {
  if (blocklistCache.has(assetPath)) {
    return blocklistCache.get(assetPath);
  }

  try {
    const url = browserApi.runtime.getURL(assetPath);
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);

    const parsed = parseBlocklist(await response.text());
    if (!parsed.size) throw new Error(`${label} blocklist contained no valid domains`);

    blocklistCache.set(assetPath, parsed);
    console.info(`Crusader Block: loaded ${parsed.size} ${label} domains`);
    return parsed;
  } catch (error) {
    console.error(`Could not load ${label} blocklist:`, error);
    return new Set();
  }
}

/** Construye el Set final de dominios activos según la configuración. */
export async function buildActiveDomains(domainGroups, domainSettings, customDomains) {
  const domains = new Set();

  for (const key of Object.keys(domainGroups)) {
    if (key !== "custom" && key !== "gambling" && domainSettings[key]) {
      for (const domain of domainGroups[key] || []) {
        domains.add(normalizeHost(domain));
      }
    }
  }

  if (domainSettings.adult) {
    const adultDomains = await loadPackagedBlocklist("assets/adult-blocklist.txt", "adult");
    adultDomains.forEach((d) => domains.add(d));
  }

  if (domainSettings.gambling) {
    const gamblingDomains = await loadPackagedBlocklist("assets/gambling-blocklist.txt", "gambling");
    gamblingDomains.forEach((d) => domains.add(d));
  }

  if (domainSettings.custom) {
    for (const domain of customDomains) {
      domains.add(normalizeHost(domain));
    }
  }

  return domains;
}