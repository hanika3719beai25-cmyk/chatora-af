// Safe wrappers around Web Storage (never throw: private mode, quota, corrupt JSON).
export function loadJSON(key, fallback, storage = 'localStorage') {
  try {
    const raw = window[storage].getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value, storage = 'localStorage') {
  try {
    if (value === null || value === undefined) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable - app keeps working in memory */
  }
}
