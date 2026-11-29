/**
 * Perfil de dispositivo para la cabina React.
 *
 * El user agent manda: un iPad con modo escritorio o un Android tablet no deben
 * caer en la vista de teléfono sólo por el ancho. El ancho y el multitouch se
 * usan sólo como señal secundaria cuando el user agent no dice nada claro.
 */
const TABLET_UA = /(ipad|tablet|playbook|kindle|silk|nexus\s*[79]|nexus\s*10|android(?!.*mobile))/i;
const PHONE_UA = /(iphone|ipod|windows\s*phone|opera\s*mini|blackberry|(?:android|silk).*mobile|mobile.*(?:android|silk))/i;

export function detectDevice({ userAgent = '', maxTouchPoints = 0, width = 0 } = {}) {
  const ua = String(userAgent || '');
  const touch = Math.max(0, Number(maxTouchPoints) || 0);
  const viewport = Math.max(0, Number(width) || 0);

  if (TABLET_UA.test(ua)) return 'tablet';
  // iPadOS 13+ puede presentarse como Macintosh; el multitouch lo delata.
  if (/macintosh/i.test(ua) && touch > 1) return 'tablet';
  if (PHONE_UA.test(ua)) return 'phone';
  if (/\bmobi\b/i.test(ua)) return 'phone';
  if (touch > 0 && viewport > 0 && viewport <= 600) return 'phone';
  if (touch > 1 && viewport > 600 && viewport <= 1180) return 'tablet';
  return 'desktop';
}

/** Marca el documento antes del primer render para que el CSS elija la vista. */
export function applyDeviceProfile(options = {}) {
  const browser = typeof navigator === 'undefined' ? {} : navigator;
  const view = typeof window === 'undefined' ? {} : window;
  const profile = detectDevice({
    userAgent: options.userAgent ?? browser.userAgent ?? '',
    maxTouchPoints: options.maxTouchPoints ?? browser.maxTouchPoints ?? 0,
    width: options.width ?? view.innerWidth ?? 0,
  });
  const root = globalThis.document?.documentElement;
  if (root) {
    root.dataset.device = profile;
    root.classList.remove('device-phone', 'device-tablet', 'device-desktop');
    root.classList.add(`device-${profile}`);
  }
  return profile;
}
