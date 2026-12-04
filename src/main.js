'use strict';

const { app, BrowserWindow, Menu, Tray, screen, nativeImage, ipcMain } = require('electron');
const path = require('path');
const settings = require('./settings');

const SIZES = {
  small: { width: 220, height: 80 },
  medium: { width: 300, height: 104 },
  large: { width: 420, height: 140 },
};

// How often the window re-claims the top of the z-order (see keepOnTop).
const TOPMOST_REFRESH_MS = 1000;

let win = null;
let tray = null;
let config = null;
// Set once the app is really exiting (menu "Çıkış", Windows shutdown or
// sign-out). Until then, closing the window is refused; see createWindow.
let quitting = false;

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

function iconPath() {
  return path.join(__dirname, '..', 'build', 'icon.png');
}

function windowSize() {
  return SIZES[config.size] || SIZES.medium;
}

function defaultPosition(size) {
  const { workArea } = screen.getPrimaryDisplay();
  return {
    x: Math.round(workArea.x + workArea.width - size.width - 24),
    y: Math.round(workArea.y + 24),
  };
}

// Use the saved position only if the window would still be visible on a
// connected display (monitors can be unplugged between runs).
function initialPosition(size) {
  const pos = config.position;
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
    const visible = screen.getAllDisplays().some(({ workArea: a }) =>
      pos.x + size.width > a.x + 20 &&
      pos.x < a.x + a.width - 20 &&
      pos.y + size.height > a.y + 20 &&
      pos.y < a.y + a.height - 20);
    if (visible) return pos;
  }
  return defaultPosition(size);
}

function save(patch) {
  config = { ...config, ...patch };
  settings.write(config);
}

function applyLoginItem() {
  // Only meaningful for the packaged app; in development it would register
  // the bare electron.exe.
  if (!app.isPackaged) return;
  // Electron writes the Run registry value unquoted when no args are given.
  // The install path contains spaces ("Third Hand Clock.exe"), and Windows
  // cuts an unquoted value at the first space and silently fails to launch
  // it. Passing an argument makes Electron quote the executable path.
  app.setLoginItemSettings({
    openAtLogin: config.openAtLogin,
    path: process.execPath,
    args: ['--open-at-login'],
  });
}

function buildMenu() {
  return Menu.buildFromTemplate([
    {
      label: 'Her zaman üstte',
      type: 'checkbox',
      checked: config.alwaysOnTop,
      click: (item) => {
        save({ alwaysOnTop: item.checked });
        win.setAlwaysOnTop(item.checked, 'screen-saver');
        refreshMenus();
      },
    },
    {
      label: 'Bilgisayar açılınca başlat',
      type: 'checkbox',
      checked: config.openAtLogin,
      enabled: app.isPackaged,
      click: (item) => {
        save({ openAtLogin: item.checked });
        applyLoginItem();
        refreshMenus();
      },
    },
    {
      label: 'Boyut',
      submenu: [
        ['small', 'Küçük'],
        ['medium', 'Orta'],
        ['large', 'Büyük'],
      ].map(([key, label]) => ({
        label,
        type: 'radio',
        checked: config.size === key,
        click: () => setSize(key),
      })),
    },
    {
      label: 'Konumu sıfırla',
      click: () => {
        const pos = defaultPosition(windowSize());
        win.setPosition(pos.x, pos.y);
        save({ position: pos });
      },
    },
    { type: 'separator' },
    { label: 'Çıkış', click: () => app.quit() },
  ]);
}

function refreshMenus() {
  if (tray) tray.setContextMenu(buildMenu());
}

function setSize(key) {
  if (!SIZES[key]) return;
  const [x, y] = win.getPosition();
  const old = windowSize();
  save({ size: key });
  const size = windowSize();
  // Keep the right edge anchored so a widget in the top-right corner stays there.
  const nx = x + old.width - size.width;
  win.setBounds({ x: nx, y, width: size.width, height: size.height });
  win.webContents.send('size', key);
  save({ position: { x: nx, y } });
  refreshMenus();
}

function createWindow() {
  const size = windowSize();
  const pos = initialPosition(size);

  win = new BrowserWindow({
    ...size,
    ...pos,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: config.alwaysOnTop,
    show: false,
    title: 'Saat',
    icon: iconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (config.alwaysOnTop) win.setAlwaysOnTop(true, 'screen-saver');

  win.loadFile(path.join(__dirname, 'index.html'), { query: { size: config.size } });
  win.once('ready-to-show', () => win.showInactive());

  let moveTimer = null;
  win.on('moved', () => {
    clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      const [x, y] = win.getPosition();
      save({ position: { x, y } });
    }, 300);
  });

  // On Windows, right-clicking a drag region opens the system menu instead of
  // firing a DOM contextmenu event; show our own menu there instead.
  win.on('system-context-menu', (event) => {
    event.preventDefault();
    buildMenu().popup({ window: win });
  });

  // Alt+F4 (or anything else that sends the window a close request) would
  // close the only window and so quit the whole app. The clock should only
  // go away through the "Çıkış" menu item, so refuse those requests.
  win.on('close', (event) => {
    if (!quitting) event.preventDefault();
  });

  // Never hold up Windows shutdown, restart or sign-out.
  win.on('query-session-end', () => {
    quitting = true;
  });
  win.on('session-end', () => {
    quitting = true;
  });

  win.on('closed', () => {
    win = null;
  });
}

// Windows sometimes pushes topmost windows down the z-order while keeping
// their WS_EX_TOPMOST flag, e.g. while a fullscreen game runs on another
// monitor; the clock then ends up behind ordinary windows such as a browser.
// Re-applying the topmost level puts it back on top. It does not activate the
// window, so it never steals focus.
function keepOnTop() {
  if (!win || win.isDestroyed() || !config.alwaysOnTop) return;
  win.setAlwaysOnTop(true, 'screen-saver');
}

function createTray() {
  const image = nativeImage.createFromPath(iconPath()).resize({ width: 16, height: 16 });
  tray = new Tray(image);
  tray.setToolTip('Saat');
  tray.setContextMenu(buildMenu());
  tray.on('click', () => {
    if (win) win.showInactive();
  });
}

ipcMain.on('context-menu', () => {
  if (win) buildMenu().popup({ window: win });
});

app.on('second-instance', () => {
  if (win) win.showInactive();
});

app.whenReady().then(() => {
  settings.init(app.getPath('userData'));
  config = settings.read();

  // Start-up registration is on by default; the user can untick it in the menu.
  applyLoginItem();

  createWindow();
  createTray();
  setInterval(keepOnTop, TOPMOST_REFRESH_MS);
});

app.on('before-quit', () => {
  quitting = true;
});

app.on('window-all-closed', () => app.quit());
