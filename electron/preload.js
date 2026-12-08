// Bridges the page's `claude.use("desktop")` calls to Electron.
// The same src/index.html also runs as a Claude artifact, where Claude provides this API.
const { contextBridge, ipcRenderer } = require('electron');

const shortcutHandlers = new Map();
let trayHandlers = [];

ipcRenderer.on('shortcut', (_e, accelerator) => {
  const fn = shortcutHandlers.get(accelerator);
  if (fn) fn();
});
ipcRenderer.on('tray-click', (_e, index) => {
  const fn = trayHandlers[index];
  if (fn) fn({});
});

const ALL_GRANTED = {
  overlay: 'granted',
  shortcuts: 'granted',
  'menu-bar': 'granted',
  notifications: 'unavailable',
  'full-access': 'unavailable',
};
const APPLIED = { frame: false, alwaysOnTop: true };

const desktop = {
  install: { state: async () => 'installed' },
  permissions: {
    state: async (name) => (name ? ALL_GRANTED[name] ?? 'unavailable' : { ...ALL_GRANTED }),
    request: async () => ({ ...ALL_GRANTED }),
    manage: async () => {},
  },
  window: {
    setOptions: async (options) => ({ applied: 'now', reloading: false, options }),
    getOptions: async () => ({ options: APPLIED, applied: APPLIED }),
    place: (placement) => ipcRenderer.invoke('win:place', placement),
    show: () => ipcRenderer.invoke('win:show'),
    hide: () => ipcRenderer.invoke('win:hide'),
    getBounds: () => ipcRenderer.invoke('win:getBounds'),
    setBounds: (bounds) => ipcRenderer.invoke('win:setBounds', bounds),
  },
  app: {
    dock: {
      setIcon: async () => ({ written: false }), // the packaged app ships its own icon
      setBadge: async () => false,
    },
  },
  globalShortcut: {
    register: (accelerator, callback) => {
      shortcutHandlers.set(accelerator, callback);
      return ipcRenderer.invoke('shortcut:register', accelerator);
    },
    unregister: (accelerator) => {
      shortcutHandlers.delete(accelerator);
      return ipcRenderer.invoke('shortcut:unregister', accelerator);
    },
    unregisterAll: () => {
      shortcutHandlers.clear();
      return ipcRenderer.invoke('shortcut:unregisterAll');
    },
  },
  tray: {
    set: (opts = {}) => {
      const menu = opts.menu || [];
      trayHandlers = menu.map((m) => m.click);
      return ipcRenderer.invoke('tray:set', {
        toolTip: opts.toolTip || opts.title || 'Idea Drop',
        labels: menu.map((m) => m.label || ''),
      });
    },
    remove: () => ipcRenderer.invoke('tray:remove'),
  },
};

contextBridge.exposeInMainWorld('claude', {
  // db and user are Claude-only; the page falls back to local storage when they are null.
  use: async (name) => (name === 'desktop' ? desktop : null),
});
