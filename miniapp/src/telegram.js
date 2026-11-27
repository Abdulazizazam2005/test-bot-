export const tg = window.Telegram?.WebApp;
export const isTelegram = Boolean(tg && tg.initData);

const cloudOk = () => isTelegram && tg.CloudStorage && tg.isVersionAtLeast?.('6.9');

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor('#ffffff');
    tg.setBackgroundColor('#ffffff');
    if (tg.isVersionAtLeast?.('7.10')) tg.setBottomBarColor('#ffffff');
  } catch {
    /* eski Telegram versiyasi */
  }
}

export function haptic(type = 'light') {
  try {
    if (type === 'success' || type === 'error') tg?.HapticFeedback?.notificationOccurred(type);
    else tg?.HapticFeedback?.impactOccurred(type);
  } catch {
    /* ignore */
  }
}

export function closeApp() {
  if (isTelegram) tg.close();
}

export function storageGet(key) {
  let local = null;
  try {
    local = localStorage.getItem(key);
  } catch {
    /* ignore */
  }
  if (local !== null || !cloudOk()) return Promise.resolve(local);
  return new Promise((resolve) => {
    tg.CloudStorage.getItem(key, (err, value) => resolve(err ? null : value || null));
  });
}

export function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
  if (cloudOk()) tg.CloudStorage.setItem(key, value, () => {});
}

export function backButton(show, onClick) {
  const bb = tg?.BackButton;
  if (!bb || !tg.isVersionAtLeast?.('6.1')) return () => {};
  if (!show) {
    bb.hide();
    return () => {};
  }
  bb.show();
  bb.onClick(onClick);
  return () => {
    bb.offClick(onClick);
    bb.hide();
  };
}
