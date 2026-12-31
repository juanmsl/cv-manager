// Datos del CV: valores vacíos y nombres derivados.
import type { CvData } from './types';

export const uid = () => Math.random().toString(36).slice(2, 10);

export const EMPTY_DATA: CvData = {
  photo: null,
  hidePhoto: false,
  firstName: '',
  lastName: '',
  title: '',
  profile: '',
  email: '',
  phone: '',
  city: '',
  links: [],
  experience: [],
  education: [],
  skills: [],
  languages: [],
  note: '',
};

export const blankExperience = () => ({
  id: uid(), role: '', company: '', city: '', start: '', end: '', current: false, description: '', achievements: [] as string[],
});
export const blankEducation = () => ({ id: uid(), institution: '', degree: '', start: '', end: '', description: '' });
export const blankSkill = () => ({ id: uid(), name: '', level: 70 });
export const blankLanguage = () => ({ id: uid(), name: '', level: 70, label: '' });
export const blankLink = () => ({ id: uid(), label: '', value: '' });

export function fullName(d: CvData) {
  return [d.firstName, d.lastName].filter(Boolean).join(' ');
}

export function suggestFileName(d: CvData) {
  const base = fullName(d)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'Mi'}-CV.pdf`;
}
