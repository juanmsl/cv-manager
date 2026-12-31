// Formato de los archivos .cv: guardar, abrir (también los de versiones anteriores)
// y saber si hay cambios sin guardar. Sin React, para poder probarlo aparte.
import { EMPTY_DATA, TEMPLATES, fullName, initialState, sampleLangOf } from './sample';
import type { Lang } from './i18n';
import type { AppState } from './types';

export interface CvFilePayload {
  path: string;
  name: string;
  content: string;
}

const FORMAT = 'cv-manager';

/** Lo que se guarda en el archivo: el documento, no el estado de la ventana. */
const docPayload = (s: AppState) => ({
  template: s.template,
  colors: s.colors,
  data: s.data,
  fileName: s.fileName,
  cvLang: s.cvLang ?? null,
});

/** Huella del documento para saber si cambió desde el último guardado. */
export function hashDoc(s: AppState) {
  const str = JSON.stringify(docPayload(s));
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return `${h >>> 0}:${str.length}`;
}

export function serialize(s: AppState) {
  return JSON.stringify({ format: FORMAT, version: 1, savedAt: new Date().toISOString(), document: docPayload(s) }, null, 2);
}

function deserialize(content: string): ReturnType<typeof docPayload> {
  const json = JSON.parse(content);
  if (json?.format !== FORMAT || !json.document?.data) throw new Error('formato');
  return json.document;
}

function hasContent(s: AppState) {
  const d = s.data;
  return Boolean(
    d.firstName || d.lastName || d.title || d.profile || d.photo || d.experience.length || d.education.length || d.skills.length,
  );
}

/** Hay trabajo que se perdería al cerrar: cambios sin guardar en el .cv, o
 *  (sin archivo) datos distintos de los de ejemplo. */
export function isDirty(s: AppState) {
  if (s.doc) return hashDoc(s) !== s.doc.savedHash;
  return hasContent(s) && sampleLangOf(s.data) === null;
}

export const suggestedName = (s: AppState) => {
  const base = fullName(s.data)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'Mi-CV'}.cv`;
};

/** Estado de la app con el CV de un archivo. Lanza un error si no es un .cv válido. */
export function parseCvFile(file: CvFilePayload, uiLang: Lang | null | undefined, lang: Lang): AppState {
  const payload = deserialize(file.content);
  const base = initialState(lang);
  const next: AppState = {
    ...base,
    ...payload,
    // Archivos de versiones con menos campos o plantillas: se completa lo que falte.
    data: { ...structuredClone(EMPTY_DATA), ...payload.data },
    colors: { ...base.colors, ...payload.colors },
    template: TEMPLATES.some((x) => x.id === payload.template) ? payload.template : base.template,
    uiLang,
    isSample: false,
    version: 1,
    doc: null,
  };
  next.doc = { path: file.path, name: file.name, savedHash: hashDoc(next) };
  return next;
}
