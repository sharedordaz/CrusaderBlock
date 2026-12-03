export const DAY_MS = 24 * 60 * 60 * 1000;
export const DEBUG_COOLDOWN_MS = 10 * 1000;

export const DEBUG_MODE = false; // Cambiar a false en producción
export const COOLDOWN_ENABLED = true;
export const DEBUG_COOLDOWN = DEBUG_MODE;
export const SHUTDOWN_COOLDOWN = DEBUG_MODE;

export const COOLDOWN_MS = DEBUG_COOLDOWN ? DEBUG_COOLDOWN_MS : DAY_MS;