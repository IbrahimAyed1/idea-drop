const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, screen, shell, nativeImage } = require('electron');
const path = require('path');

const ICON = path.join(__dirname, '..', 'build', 'icon-256.png');
let win = null;
let tray = null;
let quitting = false;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => showWindow());
}

function workAreaFor(bounds) {
  return screen.getDisplayMatching(bounds).workArea;
}

function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea;
  const width = 400;
  const height = 330;
  win = new BrowserWindow({
    width,
    height,
    x: wa.x + wa.width - width - 24,
    y: wa.y + wa.height - height - 24,
    minWidth: 340,
    minHeight: 230,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    show: false,
    backgroundColor: '#f3f4f8',
    icon: ICON,
    title: 'Dropy',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  win.setAlwaysOnTop(true, 'floating');
  win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  win.once('ready-to-show', () => win.show());

  // Links open in the browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());

  // Closing hides to the tray; quit from the tray menu.
  win.on('close', (e) => {
    if (!quitting) {
      e.preventDefault();
      win.hide();
    }
  });
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function place(p = {}) {
  const b = win.getBounds();
  const wa = workAreaFor(b);
  const width = Math.min(p.width || b.width, wa.width);
  const height = Math.min(p.height || b.height, wa.height);
  let x = b.x;
  let y = b.y;
  if (p.anchor) {
    const m = p.margin || 0;
    if (p.anchor === 'center') {
      x = wa.x + (wa.width - width) / 2;
      y = wa.y + (wa.height - height) / 2;
    } else {
      x = p.anchor.endsWith('left') ? wa.x + m : wa.x + wa.width - width - m;
      y = p.anchor.startsWith('top') ? wa.y + m : wa.y + wa.height - height - m;
    }
  } else if (p.pin) {
    if (p.pin.endsWith('right')) x = b.x + b.width - width;
    if (p.pin.startsWith('bottom')) y = b.y + b.height - height;
  }
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - width));
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - height));
  win.setBounds({ x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }, true);
  return { width: Math.round(width), height: Math.round(height) };
}

function buildTrayMenu(labels = []) {
  const items = labels.map((label, i) => ({
    label,
    click: () => win && win.webContents.send('tray-click', i),
  }));
  return Menu.buildFromTemplate([
    ...items,
    { type: 'separator' },
    // Store (MSIX) builds can't register login items this way; Windows manages startup apps there.
    ...(process.windowsStore ? [] : [{
      label: 'Start with Windows',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
    }]),
    { label: 'Show Dropy', click: showWindow },
    { type: 'separator' },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } },
  ]);
}

function registerIpc() {
  ipcMain.handle('win:place', (_e, p) => place(p));
  ipcMain.handle('win:show', () => showWindow());
  ipcMain.handle('win:hide', () => win.hide());
  ipcMain.handle('win:getBounds', () => win.getBounds());
  ipcMain.handle('win:setBounds', (_e, b) => win.setBounds({ ...win.getBounds(), ...b }));

  ipcMain.handle('shortcut:register', (_e, accelerator) => {
    if (globalShortcut.isRegistered(accelerator)) globalShortcut.unregister(accelerator);
    return globalShortcut.register(accelerator, () => {
      showWindow();
      win.webContents.send('shortcut', accelerator);
    });
  });
  ipcMain.handle('shortcut:unregister', (_e, accelerator) => globalShortcut.unregister(accelerator));
  ipcMain.handle('shortcut:unregisterAll', () => globalShortcut.unregisterAll());

  ipcMain.handle('tray:set', (_e, { toolTip, labels }) => {
    if (!tray) {
      tray = new Tray(nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }));
      tray.on('click', showWindow);
    }
    tray.setToolTip(toolTip);
    tray.setContextMenu(buildTrayMenu(labels));
    return true;
  });
  ipcMain.handle('tray:remove', () => {
    if (tray) { tray.destroy(); tray = null; }
  });
}

app.whenReady().then(() => {
  app.setAppUserModelId('com.ibrahimayed.dropy');
  registerIpc();
  createWindow();
});

app.on('before-quit', () => { quitting = true; });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());
