// Archivos .cv: guardar el CV en un archivo, abrirlo (también con doble clic
// desde el Finder) y saber si hay cambios sin guardar.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CvFilePayload } from '../shared/api';
import { useCv } from './state';
import { hashDoc, isDirty, parseCvFile, serialize, suggestedName } from './cvFile';
import { useLatest } from './hooks';
import { useT } from './i18n';

type Notice = { kind: 'ok' | 'error'; text: string } | null;

interface DocCtx {
  name: string | null;
  dirty: boolean;
  save: (asNew?: boolean) => Promise<boolean>;
  open: () => Promise<void>;
  notice: Notice;
  clearNotice: () => void;
  /** Avisa cuando se abrió un archivo (para mostrar la vista Datos). */
  onOpened: (cb: () => void) => void;
}

const DocContext = createContext<DocCtx | null>(null);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const { state, ready, replaceState, set } = useCv();
  const [notice, setNotice] = useState<Notice>(null);
  const { t } = useT();
  const tRef = useLatest(t);
  const latest = useLatest(state);
  const openedCb = useRef<(() => void) | null>(null);
  const dirty = isDirty(state);

  const save = useCallback(
    async (asNew = false): Promise<boolean> => {
      const s = latest.current;
      const content = serialize(s);
      const savedHash = hashDoc(s);
      if (!window.cvApi) {
        // Modo navegador (desarrollo): descarga el archivo.
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
        a.download = s.doc?.name ?? suggestedName(s);
        a.click();
        URL.revokeObjectURL(a.href);
        set({ doc: { path: a.download, name: a.download, savedHash } });
        return true;
      }
      const res = await window.cvApi.saveFile({
        path: asNew ? undefined : s.doc?.path,
        content,
        suggestedName: s.doc?.name ?? suggestedName(s),
      });
      if (res.ok && res.path && res.name) {
        set({ doc: { path: res.path, name: res.name, savedHash } });
        setNotice({ kind: 'ok', text: tRef.current('doc.savedAs', { name: res.name }) });
        return true;
      }
      if (res.error) setNotice({ kind: 'error', text: tRef.current('doc.saveError') });
      return false;
    },
    [set, latest, tRef],
  );

  /** Pregunta qué hacer si hay cambios sin guardar. true = se puede continuar. */
  const confirmUnsaved = useCallback(async () => {
    const s = latest.current;
    if (!isDirty(s)) return true;
    const name = s.doc?.name ?? tRef.current('doc.currentCv');
    let choice: 'save' | 'discard' | 'cancel';
    if (window.cvApi) choice = await window.cvApi.confirmUnsaved(name);
    else choice = window.confirm(tRef.current('doc.confirmBrowser', { name })) ? 'discard' : 'cancel';
    if (choice === 'cancel') return false;
    if (choice === 'save') return save();
    return true;
  }, [save, latest, tRef]);

  const load = useCallback(
    (file: CvFilePayload) => {
      try {
        const next = parseCvFile(file, latest.current.uiLang, tRef.current.lang);
        replaceState(next);
        setNotice({ kind: 'ok', text: tRef.current('doc.opened', { name: file.name }) });
        openedCb.current?.();
      } catch {
        setNotice({ kind: 'error', text: tRef.current('doc.openError', { name: file.name }) });
      }
    },
    [replaceState, latest, tRef],
  );

  const open = useCallback(async () => {
    if (!(await confirmUnsaved())) return;
    if (window.cvApi) {
      const file = await window.cvApi.openFile();
      if (file) load(file);
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.cv';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (f) load({ path: f.name, name: f.name, content: await f.text() });
    };
    input.click();
  }, [confirmUnsaved, load]);

  // Archivos abiertos desde el Finder (doble clic) o desde "Abrir recientes".
  useEffect(() => {
    if (!ready || !window.cvApi) return;
    const api = window.cvApi;
    const handle = async (file: CvFilePayload) => {
      if (latest.current.doc?.path === file.path && !isDirty(latest.current)) {
        openedCb.current?.();
        return;
      }
      if (await confirmUnsaved()) load(file);
    };
    const off = api.onOpenFile(handle);
    api.takePendingFile().then((file) => file && load(file)); // la app se abrió con doble clic
    return off;
  }, [ready, confirmUnsaved, load, latest]);

  // Al cerrar la ventana (o salir con ⌘Q) con cambios sin guardar, preguntar.
  useEffect(() => {
    const api = window.cvApi;
    if (!api) return;
    return api.onMenu(async (action) => {
      if (action !== 'close-request') return;
      if (await confirmUnsaved()) api.closeWindow();
    });
  }, [confirmUnsaved]);

  // En modo navegador (desarrollo) el navegador avisa al cerrar la pestaña.
  useEffect(() => {
    if (window.cvApi) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty(latest.current)) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [latest]);

  // Título de la ventana, icono del documento y punto de "editado" en macOS.
  useEffect(() => {
    window.cvApi?.setWindowState({ path: state.doc?.path ?? '', name: state.doc?.name ?? '', dirty });
  }, [state.doc?.path, state.doc?.name, dirty]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  return (
    <DocContext.Provider
      value={{
        name: state.doc?.name ?? null,
        dirty,
        save,
        open,
        notice,
        clearNotice: () => setNotice(null),
        onOpened: (cb) => (openedCb.current = cb),
      }}
    >
      {children}
    </DocContext.Provider>
  );
}

export function useDocument() {
  const ctx = useContext(DocContext);
  if (!ctx) throw new Error('useDocument debe usarse dentro de DocumentProvider');
  return ctx;
}
