export function registerPwa() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  // Development uses Vite's unversioned module graph. Opt in explicitly for a
  // local PWA check; production always registers the build-generated cache.
  const enabled = import.meta.env.PROD || new URLSearchParams(window.location.search).has('pwa');
  if (!enabled) return;

  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      window.dispatchEvent(new CustomEvent('dbms:pwa-ready', { detail: registration }));
    } catch (error) {
      console.warn('DBMS Universe offline registration failed.', error);
      window.dispatchEvent(new CustomEvent('dbms:pwa-error'));
    }
  };
  if (document.readyState === 'complete') void register();
  else window.addEventListener('load', () => void register(), { once: true });
}
