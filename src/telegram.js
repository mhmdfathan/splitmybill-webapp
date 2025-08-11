// Telegram WebApp helper utilities
// Provides safe access to window.Telegram.WebApp and convenience methods.

export function getTelegramWebApp() {
  if (typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp) {
    return window.Telegram.WebApp;
  }
  return null;
}

export function initTelegramThemeSync() {
  const tg = getTelegramWebApp();
  if (!tg) return { tg: null };
  tg.ready();
  // Optionally expand to full height
  try { tg.expand(); } catch {}
  // Apply theme color variables to document root
  const themeParams = tg.themeParams || {};
  Object.entries(themeParams).forEach(([key, value]) => {
    document.documentElement.style.setProperty(`--tg-${key}`, value);
  });
  return { tg, themeParams };
}

export function sendData(data) {
  const tg = getTelegramWebApp();
  if (!tg) return false;
  try {
    tg.sendData(typeof data === 'string' ? data : JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Telegram sendData failed', e);
    return false;
  }
}

export function showAlert(message) {
  const tg = getTelegramWebApp();
  if (tg && tg.showAlert) tg.showAlert(message);
  else alert(message);
}

export function canSend() {
  const tg = getTelegramWebApp();
  return !!tg;
}
