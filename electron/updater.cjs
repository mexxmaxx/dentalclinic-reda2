'use strict';

const { autoUpdater } = require('electron-updater');
const { ipcMain } = require('electron');

let mainWindow = null;

function sendToRenderer(type, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:event', { type, data });
  }
}

function initUpdater(win) {
  mainWindow = win;

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    sendToRenderer('checking-for-update', null);
  });

  autoUpdater.on('update-available', (info) => {
    sendToRenderer('update-available', { version: info.version, releaseDate: info.releaseDate });
  });

  autoUpdater.on('update-not-available', (info) => {
    sendToRenderer('update-not-available', { version: info.version });
  });

  autoUpdater.on('error', (err) => {
    sendToRenderer('error', { message: err.message != null ? err.message : String(err) });
  });

  autoUpdater.on('download-progress', (progressObj) => {
    sendToRenderer('download-progress', {
      percent: progressObj.percent,
      bytesPerSecond: progressObj.bytesPerSecond,
      transferred: progressObj.transferred,
      total: progressObj.total,
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendToRenderer('update-downloaded', { version: info.version, releaseDate: info.releaseDate });
  });

  ipcMain.handle('updater:download', async () => {
    await autoUpdater.downloadUpdate();
  });

  ipcMain.handle('updater:install', () => {
    autoUpdater.quitAndInstall();
  });

  ipcMain.handle('updater:check', async () => {
    await autoUpdater.checkForUpdates();
  });

  autoUpdater.checkForUpdates().catch(() => {});
}

function checkForUpdates() {
  if (mainWindow) {
    autoUpdater.checkForUpdates().catch(() => {});
  }
}

module.exports = { initUpdater, checkForUpdates };
