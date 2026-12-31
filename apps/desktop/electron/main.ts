// Proceso principal de Electron: ventana nativa de macOS, menú,
// archivos .cv y exportación a PDF.
import { app, BrowserWindow, ipcMain, dialog, Menu, shell, session, type MenuItemConstructorOptions } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import type { CvFilePayload, ExportPdfOptions, ExportPdfResult, Lang, SaveFileOptions, SaveFileResult, UnsavedChoice, WindowState } from '../shared/api';
import { LANGS, pickLang, makeT } from './i18n';
import * as updater from './updater';
import { isExternal, isAppPage } from './links';

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

// La app no guarda nada por su cuenta: cada vez que se abre empieza con los
// datos de ejemplo y en el idioma del sistema. Estos archivos son de versiones
// anteriores y se borran al arrancar.
const OLD_FILES = () => ['cv.json', 'cv.json.tmp', 'prefs.json'].map((f) => path.join(app.getPath('userData'), f));
let win: BrowserWindow | undefined;
// Cambios sin guardar en la interfaz (para preguntar antes de cerrar).
let docDirty = false;
let allowClose = false;
let quitting = false;
let pendingQuit = false;
// Idioma del menú y los diálogos: el del sistema hasta que la interfaz avise.
let lang: Lang = 'en';
let t = makeT(lang);
let rendererReady = false;
// Archivo .cv recibido antes de que la interfaz esté lista (p. ej. al abrir la
// app con doble clic sobre el archivo).
let pendingFile: string | null = process.argv.find((a) => a.toLowerCase().endsWith('.cv')) || null;

// Files the person opened or saved with a system dialog or from Finder. The
// interface can only overwrite these without asking again.
const knownFiles = new Set<string>();

async function readCvFile(filePath: string): Promise<CvFilePayload> {
  const content = await fs.readFile(filePath, 'utf8');
  knownFiles.add(filePath);
  app.addRecentDocument(filePath);
  return { path: filePath, name: path.basename(filePath), content };
}

async function deliverFile(filePath: string) {
  try {
    const file = await readCvFile(filePath);
    send('file:open', file);
    if (win?.isMinimized()) win.restore();
    win?.focus();
  } catch (err) {
    dialog.showErrorBox(t('openError'), `${path.basename(filePath)}: ${message(err)}`);
  }
}

// macOS: doble clic en un .cv, arrastrarlo al ícono o "Abrir recientes".
app.on('open-file', (event, filePath) => {
  event.preventDefault();
  if (win && !win.isDestroyed() && rendererReady) deliverFile(filePath);
  else {
    pendingFile = filePath;
    if (app.isReady() && (!win || win.isDestroyed())) createWindow();
  }
});

function createWindow() {
  const w = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1100,
    minHeight: 680,
    title: 'CV Manager',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 19 },
    backgroundColor: '#F6F5F2',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win = w;
  w.once('ready-to-show', () => w.show());
  docDirty = false;
  allowClose = false;
  // Con cambios sin guardar, la interfaz pregunta antes de cerrar.
  w.on('close', (e) => {
    if (!docDirty || allowClose) return;
    e.preventDefault();
    pendingQuit = quitting; // ⌘Q: si se confirma, después se sale de la app
    quitting = false;
    send('menu', 'close-request');
  });
  w.on('closed', () => {
    rendererReady = false;
  });

  // Los enlaces externos se abren en el navegador, nunca dentro de la app.
  const appUrl = process.env.VITE_DEV_SERVER_URL || pathToFileURL(path.join(__dirname, '..', 'dist', 'index.html')).href;
  const openOutside = (url: string) => {
    if (isExternal(url)) shell.openExternal(url);
  };
  w.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: 'deny' };
  });
  // A page loaded in this window would get window.cvApi and discard the open CV.
  w.webContents.on('will-navigate', (event) => {
    if (isAppPage(event.url, appUrl)) return;
    event.preventDefault();
    openOutside(event.url);
  });

  w.loadURL(appUrl);
}

function send(channel: string, payload: unknown) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const appMenu: MenuItemConstructorOptions = {
    label: app.name,
    submenu: [
      { role: 'about', label: t('about') },
      { type: 'separator' },
      { label: t('checkUpdates'), click: () => updater.check({ manual: true }) },
      {
        label: t('autoUpdate'),
        type: 'checkbox',
        checked: updater.getState().auto,
        click: (item) => updater.setAuto(item.checked),
      },
      { type: 'separator' },
      { role: 'services', label: t('services') },
      { type: 'separator' },
      { role: 'hide', label: t('hide') },
      { role: 'hideOthers', label: t('hideOthers') },
      { role: 'unhide', label: t('showAll') },
      { type: 'separator' },
      { role: 'quit', label: t('quit') },
    ],
  };
  const recentMenu: MenuItemConstructorOptions = {
    role: 'recentDocuments',
    label: t('openRecent'),
    submenu: [{ role: 'clearRecentDocuments', label: t('clearRecent') }],
  };
  const template: MenuItemConstructorOptions[] = [
    ...(isMac ? [appMenu] : []),
    {
      label: t('file'),
      submenu: [
        { label: t('open'), accelerator: 'CmdOrCtrl+O', click: () => send('menu', 'open') },
        ...(isMac ? [recentMenu] : []),
        { type: 'separator' },
        { label: t('save'), accelerator: 'CmdOrCtrl+S', click: () => send('menu', 'save') },
        { label: t('saveAs'), accelerator: 'Shift+CmdOrCtrl+S', click: () => send('menu', 'save-as') },
        { type: 'separator' },
        { label: t('importLinkedIn'), accelerator: 'CmdOrCtrl+I', click: () => send('menu', 'import') },
        { label: t('exportPdf'), accelerator: 'CmdOrCtrl+E', click: () => send('menu', 'export') },
        { type: 'separator' },
        isMac ? { role: 'close', label: t('closeWindow') } : { role: 'quit' },
      ],
    },
    { role: 'editMenu', label: t('edit') },
    {
      label: t('view'),
      submenu: [
        { label: t('stepTemplates'), accelerator: 'CmdOrCtrl+1', click: () => send('menu', 'step:templates') },
        { label: t('stepEditor'), accelerator: 'CmdOrCtrl+2', click: () => send('menu', 'step:editor') },
        { label: t('stepExport'), accelerator: 'CmdOrCtrl+3', click: () => send('menu', 'step:export') },
        { type: 'separator' },
        { role: 'reload', label: t('reload') },
        { role: 'toggleDevTools', label: t('devTools') },
        { type: 'separator' },
        { role: 'togglefullscreen', label: t('fullScreen') },
        { type: 'separator' },
        {
          label: t('language'),
          submenu: LANGS.map((l) => ({
            label: l.label,
            type: 'radio',
            checked: l.id === lang,
            click: () => send('menu', `lang:${l.id}`),
          })),
        },
      ],
    },
    { role: 'windowMenu', label: t('window') },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/** Arranque limpio: borra lo que guardaban versiones anteriores (CV e idioma) y cualquier
 *  dato del navegador (localStorage, sessionStorage, IndexedDB, caché). */
async function clearStoredData() {
  for (const f of OLD_FILES()) await fs.rm(f, { force: true }).catch(() => {});
  await session.defaultSession
    .clearStorageData({ storages: ['localstorage', 'indexdb', 'cachestorage', 'serviceworkers', 'filesystem', 'shadercache'] })
    .catch(() => {});
}

// --- Exportar PDF -----------------------------------------------------------
// El renderer pone la página del CV en modo impresión (CSS @media print);
// aquí se imprime la ventana a PDF en una sola hoja: ancho Carta y el alto
// del contenido (mínimo Carta).
ipcMain.handle('pdf:export', async (_e, { fileName, heightPt }: ExportPdfOptions): Promise<ExportPdfResult> => {
  if (!win) return { ok: false, canceled: true };
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: t('exportTitle'),
    defaultPath: path.join(app.getPath('documents'), fileName || 'CV.pdf'),
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (canceled || !filePath) return { ok: false, canceled: true };

  try {
    const pdf = await win.webContents.printToPDF({
      pageSize: { width: 8.5, height: Math.max(11, Number(heightPt) / 72 || 11) }, // pulgadas
      printBackground: true,
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
      preferCSSPageSize: true,
    });
    await fs.writeFile(filePath, pdf);
    return { ok: true, filePath };
  } catch (err) {
    return { ok: false, error: message(err) };
  }
});

// --- Archivos .cv ------------------------------------------------------------
const cvFilters = () => [{ name: t('cvFiles'), extensions: ['cv'] }];

ipcMain.handle('file:take-pending', async () => {
  rendererReady = true;
  if (!pendingFile) return null;
  const filePath = pendingFile;
  pendingFile = null;
  try {
    return await readCvFile(filePath);
  } catch (err) {
    dialog.showErrorBox(t('openError'), `${path.basename(filePath)}: ${message(err)}`);
    return null;
  }
});

ipcMain.handle('file:open-dialog', async (): Promise<CvFilePayload | null> => {
  if (!win) return null;
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: t('openTitle'),
    filters: cvFilters(),
    properties: ['openFile'],
  });
  if (canceled || !filePaths[0]) return null;
  return readCvFile(filePaths[0]);
});

ipcMain.handle('file:save', async (_e, { path: target, content, suggestedName }: SaveFileOptions): Promise<SaveFileResult> => {
  if (!win) return { ok: false };
  let filePath = target && knownFiles.has(target) ? target : null;
  if (!filePath) {
    const res = await dialog.showSaveDialog(win, {
      title: t('saveTitle'),
      defaultPath: path.join(app.getPath('documents'), suggestedName || 'Mi-CV.cv'),
      filters: cvFilters(),
    });
    if (res.canceled || !res.filePath) return { ok: false };
    filePath = res.filePath.toLowerCase().endsWith('.cv') ? res.filePath : `${res.filePath}.cv`;
  }
  try {
    const tmp = `${filePath}.tmp`;
    await fs.writeFile(tmp, content);
    await fs.rename(tmp, filePath);
    knownFiles.add(filePath);
    app.addRecentDocument(filePath);
    return { ok: true, path: filePath, name: path.basename(filePath) };
  } catch (err) {
    return { ok: false, error: message(err) };
  }
});

ipcMain.handle('file:confirm-unsaved', async (_e, name: string): Promise<UnsavedChoice> => {
  if (!win) return 'cancel';
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning',
    buttons: [t('btnSave'), t('btnDontSave'), t('btnCancel')],
    defaultId: 0,
    cancelId: 2,
    message: t('confirmSave', { name }),
    detail: t('confirmDetail'),
  });
  return (['save', 'discard', 'cancel'] as const)[response] ?? 'cancel';
});

// Título de la ventana, archivo representado (icono en la barra) y punto de
// "editado" en el botón rojo de macOS.
ipcMain.on('win:state', (_e, { path: filePath, name, dirty }: WindowState) => {
  docDirty = Boolean(dirty);
  if (!win || win.isDestroyed()) return;
  win.setTitle(name ? `${name} — CV Manager` : 'CV Manager');
  if (process.platform === 'darwin') {
    win.setRepresentedFilename(filePath && path.isAbsolute(filePath) ? filePath : '');
    win.setDocumentEdited(Boolean(dirty));
  }
});

// La interfaz ya preguntó (o no había cambios): cerrar de verdad.
ipcMain.on('win:close', () => {
  if (!win || win.isDestroyed()) return;
  allowClose = true;
  win.close();
  if (pendingQuit) app.quit();
});

app.on('before-quit', () => {
  quitting = true;
});

ipcMain.handle('pdf:reveal', (_e, filePath: string) => shell.showItemInFolder(filePath));

// --- Actualizaciones (updater.ts) -------------------------------------------
ipcMain.handle('update:state', () => updater.getState());
ipcMain.handle('update:check', () => updater.check({ manual: true }));
ipcMain.handle('update:download', () => updater.download());
ipcMain.handle('update:install', () => updater.installNow());
ipcMain.handle('update:later', () => updater.later());
ipcMain.handle('update:auto', (_e, auto: boolean) => {
  updater.setAuto(auto);
  buildMenu();
});
app.on('will-quit', () => updater.applyOnQuit());

// La interfaz avisa el idioma elegido: se reconstruye el menú.
ipcMain.on('app:set-lang', (_e, l: string) => {
  const next = pickLang(l);
  if (next === lang) return;
  lang = next;
  t = makeT(lang);
  buildMenu();
});

app.whenReady().then(async () => {
  await clearStoredData();
  // En desarrollo (pnpm dev) el Dock muestra el icono de Electron; usamos el nuestro.
  if (!app.isPackaged && process.platform === 'darwin') {
    try {
      app.dock?.setIcon(path.join(__dirname, '..', 'build', 'icon.png'));
    } catch {
      // Sin el PNG (o fuera de macOS) se deja el icono por defecto.
    }
  }
  lang = pickLang([...app.getPreferredSystemLanguages(), app.getLocale()]);
  t = makeT(lang);
  updater.start((s) => send('update:state', s));
  buildMenu();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// La app tiene una sola ventana: al cerrarla se sale por completo, también en
// macOS (sin quedar abierta en el Dock).
app.on('window-all-closed', () => {
  app.quit();
});
