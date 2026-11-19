// Оболочка для Windows: открывает общее веб-приложение из папки app в отдельном окне.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) app.quit();

const external = url => /^(https?:|tel:|mailto:)/i.test(url);
// в собранной программе папка app лежит рядом, при запуске из исходников — уровнем выше
const appDir = fs.existsSync(path.join(__dirname, 'app')) ? path.join(__dirname, 'app') : path.join(__dirname, '..', 'app');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 860, minWidth: 380, minHeight: 560,
    backgroundColor: '#f6f1e7', title: 'Опора', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(appDir, 'index.html'));
  // сайты, карты и телефонные ссылки открываем в программах Windows, а не внутри приложения
  win.webContents.setWindowOpenHandler(({ url }) => { if (external(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (external(url)) shell.openExternal(url); } });
  // Ctrl + / Ctrl − / Ctrl 0 — масштаб, F11 — на весь экран
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    const wc = win.webContents;
    if (input.control && (input.key === '+' || input.key === '=')) wc.setZoomLevel(wc.getZoomLevel() + 0.5);
    else if (input.control && input.key === '-') wc.setZoomLevel(wc.getZoomLevel() - 0.5);
    else if (input.control && input.key === '0') wc.setZoomLevel(0);
    else if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
