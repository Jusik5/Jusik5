// Оболочка для Windows: открывает общее веб-приложение из папки app в отдельном окне.
const { app, BrowserWindow, shell, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) app.quit();

const external = url => /^(https?:|tel:|mailto:)/i.test(url);
// в собранной программе папка app лежит рядом, при запуске из исходников — уровнем выше
const appDir = fs.existsSync(path.join(__dirname, 'app')) ? path.join(__dirname, 'app') : path.join(__dirname, '..', 'app');
let win;
// службы расписаний и карт просят приложение называть себя и давать контакт
const AGENT = ` Opora/${app.getVersion()} (+https://github.com/jusik5/jusik5; office@nephritegroup.uk)`;

function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 860, minWidth: 380, minHeight: 560,
    backgroundColor: '#17264f', title: 'Опора', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setUserAgent(win.webContents.getUserAgent().replace(/ (opora|Electron)\/\S+/gi, '') + AGENT);
  win.loadFile(path.join(appDir, 'index.html'));
  // сайты, карты и телефонные ссылки открываем в программах Windows, а не внутри приложения
  win.webContents.setWindowOpenHandler(({ url }) => { if (external(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (external(url)) shell.openExternal(url); } });
  // кнопки «назад/вперёд» на мыши и мультимедийной клавиатуре
  win.on('app-command', (e, cmd) => { if (cmd === 'browser-backward') win.webContents.executeJavaScript('window.__back ? window.__back() : (window.App && App.back && App.back())').catch(() => { }); });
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
// Автообновление: новая версия с GitHub скачивается в фоне и ставится при закрытии программы.
function setupAutoUpdate() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); } catch (e) { return; }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', info => {
    if (!win) return;
    dialog.showMessageBox(win, {
      type: 'info', title: 'Опора', buttons: ['Перезапустить сейчас', 'Позже'], defaultId: 0, cancelId: 1,
      message: 'Новая версия ' + info.version + ' скачана · Нову версію ' + info.version + ' завантажено',
      detail: 'Она установится при закрытии программы. Ваши записи сохранятся.\nВона встановиться під час закриття програми. Ваші записи збережуться.',
    }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(); });
  });
  autoUpdater.on('error', () => { /* нет интернета или выпуск ещё не готов — попробуем при следующем запуске */ });
  autoUpdater.checkForUpdates().catch(() => { });
}

app.whenReady().then(() => { createWindow(); setupAutoUpdate(); });
app.on('window-all-closed', () => app.quit());
