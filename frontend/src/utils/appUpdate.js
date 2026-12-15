export const UPDATE_RELOAD_KEY = 'gyansutra_update_reload_at';
export const RELOAD_COOLDOWN_MS = 15_000;
export const VERSION_CHECK_THROTTLE_MS = 15_000;
export const VISIBLE_VERSION_POLL_MS = 60_000;

export function isUserTyping(doc = typeof document !== 'undefined' ? document : null) {
  const active = doc?.activeElement;
  if (!active) return false;
  const tag = String(active.tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(active.isContentEditable);
}

export function canAutoReload(storage = typeof window !== 'undefined' ? window.sessionStorage : null, now = Date.now()) {
  if (!storage) return false;
  try {
    const previous = Number(storage.getItem(UPDATE_RELOAD_KEY));
    if (Number.isFinite(previous) && now - previous < RELOAD_COOLDOWN_MS) {
      return false;
    }
    storage.setItem(UPDATE_RELOAD_KEY, String(now));
    return true;
  } catch {
    return false;
  }
}

export function shouldReloadForVersion(currentVersion, remoteVersion) {
  return Boolean(currentVersion && remoteVersion && currentVersion !== remoteVersion);
}

/**
 * Keep open tabs and returning visitors on the latest deployed bundle:
 * - React immediately when a newly activated service worker takes control
 * - Verify /version.json on idle boot, tab focus/resume, and long-lived sessions
 */
export function initAppUpdate({
  currentVersion,
  baseUrl = '/',
  win = typeof window !== 'undefined' ? window : null,
  doc = typeof document !== 'undefined' ? document : null,
  nav = typeof navigator !== 'undefined' ? navigator : null,
  fetchFn = typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null,
} = {}) {
  if (!win || !doc) return () => {};

  let reloading = false;
  let pendingReloadOnBlur = false;
  let lastVersionCheck = 0;
  let activeCheck = false;
  let disposed = false;

  const scheduleOrReloadNow = () => {
    if (disposed || reloading || nav?.onLine === false) return false;
    if (isUserTyping(doc)) {
      pendingReloadOnBlur = true;
      return false;
    }
    if (!canAutoReload(win.sessionStorage)) return false;
    reloading = true;
    win.location.reload(); // preserves pathname, query, and fragment
    return true;
  };

  let blurTimerId = null;
  const handleBlur = () => {
    if (!pendingReloadOnBlur) return;
    if (blurTimerId !== null) win.clearTimeout(blurTimerId);
    blurTimerId = win.setTimeout(() => {
      blurTimerId = null;
      if (isUserTyping(doc)) return;
      pendingReloadOnBlur = false;
      scheduleOrReloadNow();
    }, 0);
  };
  doc.addEventListener('focusout', handleBlur);

  const sw = nav?.serviceWorker;
  let hadController = Boolean(sw?.controller);
  const handleControllerChange = () => {
    if (hadController) scheduleOrReloadNow();
    hadController = Boolean(sw?.controller);
  };
  sw?.addEventListener?.('controllerchange', handleControllerChange);

  const updateWorker = async () => {
    if (!sw?.getRegistration) return;
    try {
      const scope = new URL(baseUrl, win.location.origin).href;
      const registration = await sw.getRegistration(scope);
      await registration?.update();
    } catch {
      // The version check can succeed without a service worker.
    }
  };

  const checkForUpdates = async (force = false) => {
    const now = Date.now();
    if (disposed || reloading || activeCheck || nav?.onLine === false
      || (!force && now - lastVersionCheck < VERSION_CHECK_THROTTLE_MS)) return false;
    lastVersionCheck = now;
    activeCheck = true;
    // Don't block the network-only version probe on a slow worker update.
    void updateWorker();
    try {
      if (!currentVersion || !fetchFn) return false;
      const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      const signal = typeof AbortSignal !== 'undefined' && AbortSignal.timeout
        ? AbortSignal.timeout(8000) : undefined;
      const response = await fetchFn(`${normalizedBase}version.json?t=${now}`, { cache: 'no-store', signal });
      if (!response?.ok) return false;
      const payload = await response.json();
      return shouldReloadForVersion(currentVersion, payload?.version) && scheduleOrReloadNow();
    } catch {
      // No fresh response. Don't reload a working tab into an outage.
      return false;
    } finally {
      activeCheck = false;
    }
  };

  const handleVisibilityChange = () => {
    if (doc.visibilityState === 'visible') void checkForUpdates(false);
  };
  const handleOnline = () => { void checkForUpdates(true); };
  const handlePageShow = (event) => {
    if (event.persisted) void checkForUpdates(true);
  };
  doc.addEventListener('visibilitychange', handleVisibilityChange);
  win.addEventListener?.('focus', handleVisibilityChange);
  win.addEventListener?.('online', handleOnline);
  win.addEventListener?.('pageshow', handlePageShow);

  let idleId = null;
  let initialTimerId = null;
  if ('requestIdleCallback' in win) {
    idleId = win.requestIdleCallback(() => void checkForUpdates(true), { timeout: 2500 });
  } else {
    initialTimerId = win.setTimeout(() => void checkForUpdates(true), 1500);
  }
  const intervalId = win.setInterval(() => {
    if (doc.visibilityState === 'visible') {
      void checkForUpdates(false);
    }
  }, VISIBLE_VERSION_POLL_MS);

  return () => {
    disposed = true;
    if (blurTimerId !== null) win.clearTimeout(blurTimerId);
    win.removeEventListener?.('focus', handleVisibilityChange);
    win.removeEventListener?.('online', handleOnline);
    win.removeEventListener?.('pageshow', handlePageShow);
    doc.removeEventListener('focusout', handleBlur);
    doc.removeEventListener('visibilitychange', handleVisibilityChange);
    sw?.removeEventListener?.('controllerchange', handleControllerChange);
    if (idleId !== null && 'cancelIdleCallback' in win) win.cancelIdleCallback(idleId);
    if (initialTimerId !== null) win.clearTimeout(initialTimerId);
    win.clearInterval(intervalId);
  };
}
