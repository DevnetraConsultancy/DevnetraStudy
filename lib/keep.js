// Progress lives in this browser; public/account.js carries it to the reader's account and back.
export const keep = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  window.dispatchEvent(new Event('sentinel-save'));
};
// Runs read again when progress came from another device or tab. Use as: useEffect(() => onProgress(read), []);
export const onProgress = (read) => {
  window.addEventListener('sentinel-progress', read);
  return () => window.removeEventListener('sentinel-progress', read);
};
