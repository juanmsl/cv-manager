// Actualizaciones de la app (ADR-0025).
//
// Sin electron-updater: se publica solo un .dmg y las versiones firmadas ad hoc
// también deben poder actualizarse. En su lugar:
//   1. Se consulta el último release de GitHub y se compara con la versión actual.
//   2. Se descarga el .dmg del release y se verifica con su SHA256SUMS.txt.
//   3. Se monta el .dmg, se copia "CV Manager.app" a una carpeta temporal y se comprueba
//      que su versión y su firma sean válidas, y que sea del mismo equipo de Apple.
//   4. Al salir de la app, un script reemplaza la app instalada por la nueva (y la
//      vuelve a abrir si se pidió reiniciar). Si algo falla, restaura la anterior.
// Solo se consulta GitHub: no se envía ningún dato del CV ni de la persona.
import { app, net, shell } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import type { UpdateState } from '../shared/api';
import { sameTeam, teamOf } from './signature';
import { newer } from './versions';

interface Release {
  version: string;
  url: string;
  dmg: { name: string; url: string; size: number };
  sums: string | null;
  dmgPath?: string;
}
interface GitHubRelease {
  tag_name?: string;
  html_url: string;
  assets?: { name: string; browser_download_url: string; size: number }[];
}
interface Prefs {
  auto?: boolean;
}

const run = promisify(execFile);
const REPO = 'juanmsl/cv-manager';
const API = `https://api.github.com/repos/${REPO}/releases/latest`;
const CHECK_EVERY = 6 * 60 * 60 * 1000; // 6 h mientras la app está abierta

let state: UpdateState = { status: 'idle', current: app.getVersion(), auto: false };
let listener: (s: UpdateState) => void = () => {};
let release: Release | null = null;
let staged: string | null = null; // ruta a "CV Manager.app" lista para instalar
let installOnQuit = false;
let relaunch = false;

// --- Preferencias (solo la opción "Actualizar automáticamente") -------------
const prefsFile = () => path.join(app.getPath('userData'), 'updates.json');
function loadPrefs(): Prefs {
  try {
    return JSON.parse(fs.readFileSync(prefsFile(), 'utf8'));
  } catch {
    return {};
  }
}
function savePrefs(prefs: Prefs) {
  try {
    fs.writeFileSync(prefsFile(), JSON.stringify(prefs));
  } catch {
    // Sin poder escribir, la opción dura hasta cerrar la app.
  }
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

function set(patch: Partial<UpdateState>) {
  state = { ...state, ...patch };
  listener(state);
}

/** Ruta de "CV Manager.app" en ejecución, o null en desarrollo. */
function bundlePath() {
  if (!app.isPackaged) return null;
  const p = path.resolve(process.execPath, '..', '..', '..');
  return p.endsWith('.app') ? p : null;
}

const headers = () => ({ 'User-Agent': `CV-Manager/${app.getVersion()}`, Accept: 'application/vnd.github+json' });

// --- 1. Buscar ----------------------------------------------------------------
export async function check({ manual = false } = {}) {
  if (['checking', 'downloading'].includes(state.status)) return state;
  if (state.status === 'ready') {
    if (manual) listener({ ...state, manual: true });
    return state;
  }
  set({ status: 'checking', manual, error: undefined });
  try {
    const res = await net.fetch(API, { headers: headers() });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const json = (await res.json()) as GitHubRelease;
    const version = String(json.tag_name || '').replace(/^v/, '');
    const assets = json.assets || [];
    const dmg =
      assets.find((a) => a.name === 'CV-Manager-macOS-arm64.dmg') ||
      assets.find((a) => /arm64.*\.dmg$/i.test(a.name)) ||
      assets.find((a) => /\.dmg$/i.test(a.name));
    const sums = assets.find((a) => a.name === 'SHA256SUMS.txt');
    if (!newer(version, app.getVersion()) || !dmg) {
      set({ status: 'up-to-date', manual, latest: version || app.getVersion() });
      return state;
    }
    release = {
      version,
      url: json.html_url,
      dmg: { name: dmg.name, url: dmg.browser_download_url, size: dmg.size },
      sums: sums ? sums.browser_download_url : null,
    };
    set({ status: 'available', manual, version, notesUrl: json.html_url });
    if (state.auto) download();
    return state;
  } catch (err) {
    set({ status: manual ? 'error' : 'idle', manual, error: message(err) });
    return state;
  }
}

// --- 2 y 3. Descargar, verificar y preparar -------------------------------------
export async function download() {
  if (!release || ['downloading', 'ready'].includes(state.status)) return state;
  const dir = path.join(app.getPath('temp'), `cv-manager-update-${release.version}`);
  const dmgPath = path.join(dir, release.dmg.name);
  const mount = path.join(dir, 'mnt');
  set({ status: 'downloading', progress: 0, error: undefined });
  try {
    await fsp.rm(dir, { recursive: true, force: true });
    await fsp.mkdir(mount, { recursive: true });

    // Descarga con progreso
    const res = await net.fetch(release.dmg.url, { headers: { 'User-Agent': headers()['User-Agent'] } });
    if (!res.ok || !res.body) throw new Error(`descarga ${res.status}`);
    const total = Number(res.headers.get('content-length')) || release.dmg.size || 0;
    const out = fs.createWriteStream(dmgPath);
    const hash = crypto.createHash('sha256');
    const reader = res.body.getReader();
    let got = 0;
    let lastPct = -1;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      hash.update(value);
      got += value.length;
      if (!out.write(value)) await new Promise<void>((r) => out.once('drain', () => r()));
      const pct = total ? Math.floor((got / total) * 100) : 0;
      if (pct !== lastPct) {
        lastPct = pct;
        set({ progress: pct });
      }
    }
    await new Promise<void>((resolve, reject) => out.end((err?: Error | null) => (err ? reject(err) : resolve())));
    const digest = hash.digest('hex');

    // Integridad: el hash debe estar en el SHA256SUMS.txt del mismo release
    // (sin ese archivo no se instala nada).
    if (!release.sums) throw new Error('checksum');
    const sumsRes = await net.fetch(release.sums, { headers: { 'User-Agent': headers()['User-Agent'] } });
    if (!sumsRes.ok) throw new Error(`checksum ${sumsRes.status}`);
    if (!(await sumsRes.text()).toLowerCase().includes(digest)) throw new Error('checksum');

    // Copiar la app desde el .dmg
    await run('hdiutil', ['attach', '-nobrowse', '-noautoopen', '-readonly', '-mountpoint', mount, dmgPath]);
    let appName: string | undefined;
    try {
      appName = (await fsp.readdir(mount)).find((f) => f.endsWith('.app'));
      if (!appName) throw new Error('no .app');
      await run('ditto', [path.join(mount, appName), path.join(dir, appName)]);
    } finally {
      await run('hdiutil', ['detach', mount, '-force']).catch(() => {});
    }
    const newApp = path.join(dir, appName);
    const plist = async (key: string) =>
      (await run('/usr/libexec/PlistBuddy', ['-c', `Print ${key}`, path.join(newApp, 'Contents', 'Info.plist')])).stdout.trim();
    const version = await plist('CFBundleShortVersionString');
    if (version !== release.version) throw new Error(`versión ${version}`);
    // No reemplazar una app que funciona por una que este macOS no puede abrir.
    const minMacOS = await plist('LSMinimumSystemVersion');
    if (newer(minMacOS, process.getSystemVersion())) throw new Error(`macOS ${minMacOS}`);
    // Una app firmada con Developer ID solo se reemplaza por otra del mismo equipo (ADR-0029).
    const current = bundlePath();
    const team = current && teamOf((await run('codesign', ['-dv', current])).stderr);
    await run('codesign', ['--verify', '--deep', '--strict', ...(team ? ['-R', sameTeam(team)] : []), newApp]);

    staged = newApp;
    release.dmgPath = dmgPath;
    installOnQuit = Boolean(bundlePath());
    set({ status: 'ready', progress: 100, canInstall: Boolean(bundlePath()) });
    return state;
  } catch (err) {
    set({ status: 'error', error: message(err) });
    return state;
  }
}

// --- 4. Instalar ------------------------------------------------------------------
/** Reinicia ahora para actualizar. Si no se puede reemplazar, abre el instalador. */
export async function installNow() {
  if (state.status !== 'ready' || !staged) return state;
  if (!canReplace()) {
    if (release && release.dmgPath) shell.openPath(release.dmgPath);
    installOnQuit = false;
    set({ status: 'manual' });
    return state;
  }
  installOnQuit = true;
  relaunch = true;
  app.quit(); // pasa por la confirmación de cambios sin guardar
  return state;
}

/** ¿Se puede reemplazar la app instalada? (no en desarrollo, ni desde el .dmg, ni sin permisos) */
function canReplace() {
  const target = bundlePath();
  if (!target || target.startsWith('/Volumes/')) return false;
  try {
    fs.accessSync(path.dirname(target), fs.constants.W_OK);
    fs.accessSync(target, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

/** Llamado en 'will-quit' (síncrono): deja corriendo un script que reemplaza la app
 *  cuando este proceso termina y, si se pidió, la vuelve a abrir. */
export function applyOnQuit() {
  if (!installOnQuit || !staged || !canReplace()) return;
  const target = bundlePath();
  if (!target) return;
  const script = path.join(path.dirname(staged), 'install.sh');
  fs.writeFileSync(
    script,
    `#!/bin/bash
PID="$1"; NEW="$2"; TARGET="$3"; RELAUNCH="$4"
for _ in $(seq 1 120); do kill -0 "$PID" 2>/dev/null || break; sleep 0.5; done
BACKUP="\${TARGET%.app}.previous.app"
rm -rf "$BACKUP"
if mv "$TARGET" "$BACKUP" && ditto "$NEW" "$TARGET"; then
  rm -rf "$BACKUP"
else
  rm -rf "$TARGET"; mv "$BACKUP" "$TARGET"
fi
xattr -dr com.apple.quarantine "$TARGET" 2>/dev/null
rm -rf "$(dirname "$NEW")"
if [ "$RELAUNCH" = "1" ]; then open "$TARGET"; fi
`,
    { mode: 0o755 },
  );
  const child = spawn('/bin/bash', [script, String(process.pid), staged, target, relaunch ? '1' : '0'], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
  installOnQuit = false;
}

export function later() {
  if (state.status === 'available') set({ status: 'idle', dismissed: release?.version });
}

export function setAuto(auto: boolean) {
  savePrefs({ ...loadPrefs(), auto: Boolean(auto) });
  set({ auto: Boolean(auto) });
  if (auto && state.status === 'available') download();
}

/** Arranca: lee la preferencia y busca al abrir y cada 6 h. */
export function start(onState: (s: UpdateState) => void) {
  listener = onState;
  state.auto = Boolean(loadPrefs().auto);
  setTimeout(() => check(), 4000);
  setInterval(() => check(), CHECK_EVERY);
}

export const getState = () => state;
