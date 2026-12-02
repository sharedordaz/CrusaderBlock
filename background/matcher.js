/** Elimina protocolos, rutas y prefijo www. */
export function normalizeHost(hostname) {
  return String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
}

/** Verifica si el hostname coincide exactamente o es subdominio de un dominio bloqueado. */
export function matchesDomain(hostname, domain) {
  const host = normalizeHost(hostname);
  const blocked = normalizeHost(domain);
  if (!blocked) return false;
  return host === blocked || host.endsWith(`.${blocked}`);
}

/** Evalúa si una URL completa pertenece a algún dominio del Set activo. */
export function isUrlInSet(url, activeDomains) {
  if (!url || !url.startsWith("http")) return false;

  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch {
    return false;
  }

  for (const domain of activeDomains) {
    if (matchesDomain(hostname, domain)) return true;
  }
  return false;
}