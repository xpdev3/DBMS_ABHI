export const RECENT_QUERIES_KEY = 'dbms-recent-queries';
export const MAX_RECENT_QUERIES = 8;

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Read the small, browser-local query history shared by the playground and dashboard. */
export function readRecentQueries(): string[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const value: unknown = JSON.parse(storage.getItem(RECENT_QUERIES_KEY) ?? '[]');
    if (!Array.isArray(value)) return [];
    const queries = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    return [...new Set(queries)].slice(0, MAX_RECENT_QUERIES);
  } catch {
    return [];
  }
}

/** Record a successful query, moving it to the front and keeping the history bounded. */
export function recordRecentQuery(query: string): string[] {
  if (!query.trim()) return readRecentQueries();
  const next = [query, ...readRecentQueries().filter((item) => item !== query)].slice(0, MAX_RECENT_QUERIES);
  try {
    getStorage()?.setItem(RECENT_QUERIES_KEY, JSON.stringify(next));
  } catch {
    // The in-memory playground history still works when storage is unavailable.
  }
  return next;
}

export function clearRecentQueries(): string[] {
  try {
    getStorage()?.removeItem(RECENT_QUERIES_KEY);
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return [];
}
