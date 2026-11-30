// Saving on this device. Storage can be blocked (private windows) or hold damaged text,
// and neither must break the page.
export const store = {
  read(key, fallback) {
    try {
      const text = localStorage.getItem("koi:" + key);
      return text === null ? fallback : JSON.parse(text);
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try { localStorage.setItem("koi:" + key, JSON.stringify(value)); } catch {}
  },
};
