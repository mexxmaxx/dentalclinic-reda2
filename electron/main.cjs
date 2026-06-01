'use strict';

const { app, BrowserWindow, ipcMain, dialog, protocol } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const { initUpdater } = require('./updater.cjs');

const storeSchema = {
  ortho_patients:     { type: 'string', default: '' },
  ortho_appointments: { type: 'string', default: '' },
  ortho_lab_orders:   { type: 'string', default: '' },
  ortho_templates:    { type: 'string', default: '' },
  ortho_clinic_config:{ type: 'string', default: '' },
  ortho_theme:        { type: 'string', default: '' },
};
const store = new Store({ name: 'ortho-clinic-data', encryptionKey: 'ortho-clinic-secure-key-2024-v1', schema: storeSchema });

// ─── Must be called BEFORE app is ready ──────────────────────────────────────
// Register "app://" as a trusted, secure, standard scheme.
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      secure: true,           // treated as HTTPS-equivalent
      standard: true,         // supports relative URLs & the History API
      supportFetchAPI: true,  // fetch() works inside the renderer
      corsEnabled: true,      // enable CORS
      stream: true,
    },
  },
]);

// ─── Window-state persistence ────────────────────────────────────────────────
const userDataPath = app.getPath('userData');
const windowStatePath = path.join(userDataPath, 'window-state.json');

function loadWindowState() {
  try {
    if (fs.existsSync(windowStatePath)) {
      return JSON.parse(fs.readFileSync(windowStatePath, 'utf-8'));
    }
  } catch (e) {
    console.error('Failed to load window state:', e);
  }
  return {};
}

function saveWindowState(win) {
  try {
    const bounds = win.getBounds();
    const state = {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      isMaximized: win.isMaximized(),
    };
    fs.writeFileSync(windowStatePath, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save window state:', e);
  }
}

// ─── Single-instance lock ────────────────────────────────────────────────────
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

let mainWindow = null;

// Helper to determine mime types for our custom protocol response
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': case '.mjs': return 'application/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.jpg': case '.jpeg': return 'image/jpeg';
    case '.gif': return 'image/gif';
    case '.svg': return 'image/svg+xml';
    case '.ico': return 'image/x-icon';
    default: return 'application/octet-stream';
  }
}

// ─── Create main window ──────────────────────────────────────────────────────
function createWindow() {
  const windowState = loadWindowState();
  const isDev = process.env.NODE_ENV === 'development';

  mainWindow = new BrowserWindow({
    width: windowState.width || 1280,
    height: windowState.height || 800,
    minWidth: 1024,
    minHeight: 600,
    show: false,
    backgroundColor: '#141414',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
    },
  });

  if (windowState.isMaximized) mainWindow.maximize();
  if (windowState.x !== undefined && windowState.y !== undefined) {
    mainWindow.setPosition(windowState.x, windowState.y);
  }

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadURL('app://localhost/index.html');
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (windowState.isMaximized) mainWindow.maximize();
    initUpdater(mainWindow);
  });

  mainWindow.on('resize', () => saveWindowState(mainWindow));
  mainWindow.on('move',   () => saveWindowState(mainWindow));
  mainWindow.on('close',  () => saveWindowState(mainWindow));

  mainWindow.webContents.on('did-fail-load', (_e, code, desc, url) => {
    console.error(`[LOAD FAILED] code=${code} desc="${desc}" url="${url}"`);
    dialog.showErrorBox(
      'فشل تحميل الواجهة',
      `الكود: ${code}\nالوصف: ${desc}\nالرابط: ${url}`
    );
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── app:// protocol handler ─────────────────────────────────────────────────
function registerAppProtocol() {
  const distRoot = path.normalize(path.join(__dirname, '..', 'dist'));

  protocol.handle('app', async (request) => {
    try {
      const url = new URL(request.url);
      let filePath = decodeURIComponent(url.pathname);

      if (filePath === '/' || filePath === '') {
        filePath = '/index.html';
      }

      const absolutePath = path.normalize(path.join(distRoot, filePath));

      // Security check: ensure absolutePath is within distRoot
      if (!absolutePath.startsWith(distRoot)) {
        return new Response('Forbidden', { status: 403 });
      }

      if (!fs.existsSync(absolutePath)) {
        return new Response('Not Found', { status: 404 });
      }

      const fileData = await fs.promises.readFile(absolutePath);
      const mimeType = getMimeType(absolutePath);

      return new Response(fileData, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Access-Control-Allow-Origin': '*'
        }
      });
    } catch (err) {
      console.error('Error in app protocol handler:', err);
      return new Response('Internal Server Error', { status: 500 });
    }
  });
}

// ─── App lifecycle ───────────────────────────────────────────────────────────
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  registerAppProtocol();
  createWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});

// ─── IPC handlers ────────────────────────────────────────────────────────────
ipcMain.handle('dialog:saveFile', async (_e, options) =>
  dialog.showSaveDialog(mainWindow, options)
);
ipcMain.handle('dialog:openFile', async (_e, options) =>
  dialog.showOpenDialog(mainWindow, options)
);
ipcMain.handle('app:getVersion', () => app.getVersion());

// ─── Encrypted Store IPC handlers ─────────────────────────────────────────
ipcMain.handle('store:get', (_e, key) => store.get(key));
ipcMain.handle('store:set', (_e, key, value) => { store.set(key, value); });
ipcMain.handle('store:delete', (_e, key) => store.delete(key));
ipcMain.handle('store:getAll', () => {
  const data = {};
  for (const key of Object.keys(storeSchema)) {
    data[key] = store.get(key);
  }
  return data;
});
ipcMain.handle('store:setAll', (_e, data) => {
  for (const [key, value] of Object.entries(data)) {
    store.set(key, value);
  }
});
