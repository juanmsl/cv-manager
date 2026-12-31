// Contrato entre la interfaz (src/) y el proceso principal (electron/). Solo tipos:
// preload.ts lo implementa y la interfaz lo usa como window.cvApi.

export type Lang = 'es' | 'en' | 'pt';

export interface CvFilePayload {
  path: string;
  name: string;
  content: string;
}

export type UpdateStatus = 'idle' | 'checking' | 'up-to-date' | 'available' | 'downloading' | 'ready' | 'manual' | 'error';

export interface UpdateState {
  status: UpdateStatus;
  current: string;
  auto: boolean;
  version?: string;
  latest?: string;
  progress?: number;
  error?: string;
  manual?: boolean;
  notesUrl?: string;
  canInstall?: boolean;
  /** Versión que la persona dejó para después. */
  dismissed?: string;
}

export interface ExportPdfOptions {
  fileName: string;
  heightPt: number;
}
export interface ExportPdfResult {
  ok: boolean;
  canceled?: boolean;
  filePath?: string;
  error?: string;
}

export interface SaveFileOptions {
  path?: string;
  content: string;
  suggestedName: string;
}
export interface SaveFileResult {
  ok: boolean;
  path?: string;
  name?: string;
  error?: string;
}

export type UnsavedChoice = 'save' | 'discard' | 'cancel';

export interface WindowState {
  path: string;
  name: string;
  dirty: boolean;
}

/** Cancela una suscripción. */
type Off = () => void;

export interface CvApi {
  closeWindow: () => void;
  exportPdf: (opts: ExportPdfOptions) => Promise<ExportPdfResult>;
  reveal: (filePath: string) => Promise<void>;
  saveFile: (opts: SaveFileOptions) => Promise<SaveFileResult>;
  openFile: () => Promise<CvFilePayload | null>;
  takePendingFile: () => Promise<CvFilePayload | null>;
  onOpenFile: (cb: (file: CvFilePayload) => void) => Off;
  confirmUnsaved: (name: string) => Promise<UnsavedChoice>;
  setWindowState: (s: WindowState) => void;
  setLanguage: (lang: string) => void;
  onMenu: (cb: (action: string) => void) => Off;
  updates: {
    getState: () => Promise<UpdateState>;
    check: () => Promise<unknown>;
    download: () => Promise<unknown>;
    install: () => Promise<unknown>;
    later: () => Promise<unknown>;
    setAuto: (auto: boolean) => Promise<unknown>;
    onState: (cb: (s: UpdateState) => void) => Off;
  };
}
