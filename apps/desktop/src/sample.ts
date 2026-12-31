import type { AppState, CvData } from './types';
import type { Lang } from './i18n';
import { uid } from './cv';
import { DEFAULT_COLORS } from './templates/registry';

// Datos de ejemplo (persona ficticia, ADR-0013) para que la primera vista no
// esté vacía. Hay una versión por idioma; la app usa la del idioma activo.
const ES: CvData = {
  photo: null,
  hidePhoto: false,
  firstName: 'Jhon',
  lastName: 'Doe',
  title: 'Diseñador de producto',
  profile:
    'Diseñador de producto con 8 años creando experiencias digitales para fintech y comercio. Me enfoco en investigación con usuarios, sistemas de diseño y prototipos que llegan a producción.',
  email: 'jhon.doe@example.com',
  phone: '+57 300 123 4567',
  city: 'Bogotá, Colombia',
  links: [
    { id: uid(), label: 'LinkedIn', value: 'linkedin.com/in/jhondoe' },
    { id: uid(), label: 'Portafolio', value: 'jhondoe.example.com' },
  ],
  experience: [
    {
      id: uid(),
      role: 'Diseñador de producto senior',
      company: 'Pagos Andinos',
      city: 'Bogotá',
      start: '2021',
      end: '',
      current: true,
      description: 'Lideré el rediseño del flujo de pagos y el sistema de diseño de la app móvil.',
      achievements: ['Reduje en 30 % los pagos abandonados.', 'Creé la librería de componentes usada por 40 diseñadores.'],
    },
    {
      id: uid(),
      role: 'Diseñador de producto',
      company: 'Mercado Ágil',
      city: 'Bogotá',
      start: '2019',
      end: '2021',
      current: false,
      description: 'Diseñé el checkout y coordiné pruebas A/B en seis países.',
      achievements: [],
    },
    {
      id: uid(),
      role: 'Diseñador UI',
      company: 'Estudio Norte',
      city: 'Medellín',
      start: '2017',
      end: '2019',
      current: false,
      description: 'Interfaces para clientes de banca y retail en Latinoamérica.',
      achievements: [],
    },
  ],
  education: [
    {
      id: uid(),
      institution: 'Universidad del Valle Central',
      degree: 'Diseño Industrial',
      start: '2012',
      end: '2017',
      description: 'Énfasis en interacción y ergonomía cognitiva.',
    },
    {
      id: uid(),
      institution: 'Academia Digital',
      degree: 'Diseño de interacción',
      start: '2018',
      end: '2018',
      description: 'Curso profesional de prototipado y pruebas con usuarios.',
    },
  ],
  skills: [
    { id: uid(), name: 'Figma', level: 95 },
    { id: uid(), name: 'Prototipado', level: 85 },
    { id: uid(), name: 'Investigación', level: 80 },
    { id: uid(), name: 'HTML y CSS', level: 70 },
  ],
  languages: [
    { id: uid(), name: 'Español', level: 100, label: 'Nativo' },
    { id: uid(), name: 'Inglés', level: 85, label: 'Avanzado' },
    { id: uid(), name: 'Portugués', level: 50, label: 'Intermedio' },
  ],
  note: 'Disponible para trabajo remoto o híbrido en Bogotá.',
};

/** Misma persona, otros textos: conserva nombres propios, fechas y niveles. */
function translated(
  base: CvData,
  tr: {
    title: string;
    profile: string;
    portfolio: string;
    experience: { role: string; description: string; achievements: string[] }[];
    education: { degree: string; description: string }[];
    skills: string[];
    languages: { name: string; label: string }[];
    note: string;
  },
): CvData {
  return {
    ...base,
    title: tr.title,
    profile: tr.profile,
    links: base.links.map((l, i) => ({ ...l, id: uid(), label: i === 1 ? tr.portfolio : l.label })),
    experience: base.experience.map((e, i) => ({ ...e, id: uid(), ...tr.experience[i] })),
    education: base.education.map((e, i) => ({ ...e, id: uid(), ...tr.education[i] })),
    skills: base.skills.map((s, i) => ({ ...s, id: uid(), name: tr.skills[i] })),
    languages: base.languages.map((l, i) => ({ ...l, id: uid(), ...tr.languages[i] })),
    note: tr.note,
  };
}

const EN = translated(ES, {
  title: 'Product Designer',
  profile:
    'Product designer with 8 years of experience creating digital products for fintech and commerce. I focus on user research, design systems and prototypes that make it to production.',
  portfolio: 'Portfolio',
  experience: [
    {
      role: 'Senior Product Designer',
      description: 'Led the redesign of the payment flow and the design system of the mobile app.',
      achievements: ['Cut abandoned payments by 30%.', 'Built the component library used by 40 designers.'],
    },
    { role: 'Product Designer', description: 'Designed the checkout and ran A/B tests in six countries.', achievements: [] },
    { role: 'UI Designer', description: 'Interfaces for banking and retail clients across Latin America.', achievements: [] },
  ],
  education: [
    { degree: 'Industrial Design', description: 'Focus on interaction and cognitive ergonomics.' },
    { degree: 'Interaction Design', description: 'Professional course in prototyping and user testing.' },
  ],
  skills: ['Figma', 'Prototyping', 'User research', 'HTML & CSS'],
  languages: [
    { name: 'Spanish', label: 'Native' },
    { name: 'English', label: 'Advanced' },
    { name: 'Portuguese', label: 'Intermediate' },
  ],
  note: 'Open to remote or hybrid work in Bogotá.',
});

const PT = translated(ES, {
  title: 'Designer de produto',
  profile:
    'Designer de produto com 8 anos criando experiências digitais para fintech e comércio. Meu foco é pesquisa com usuários, sistemas de design e protótipos que chegam à produção.',
  portfolio: 'Portfólio',
  experience: [
    {
      role: 'Designer de produto sênior',
      description: 'Liderei o redesenho do fluxo de pagamentos e o sistema de design do app móvel.',
      achievements: ['Reduzi em 30% os pagamentos abandonados.', 'Criei a biblioteca de componentes usada por 40 designers.'],
    },
    { role: 'Designer de produto', description: 'Desenhei o checkout e coordenei testes A/B em seis países.', achievements: [] },
    { role: 'Designer de UI', description: 'Interfaces para clientes de bancos e varejo na América Latina.', achievements: [] },
  ],
  education: [
    { degree: 'Desenho Industrial', description: 'Ênfase em interação e ergonomia cognitiva.' },
    { degree: 'Design de interação', description: 'Curso profissional de prototipagem e testes com usuários.' },
  ],
  skills: ['Figma', 'Prototipagem', 'Pesquisa', 'HTML e CSS'],
  languages: [
    { name: 'Espanhol', label: 'Nativo' },
    { name: 'Inglês', label: 'Avançado' },
    { name: 'Português', label: 'Intermediário' },
  ],
  note: 'Disponível para trabalho remoto ou híbrido em Bogotá.',
});

const SAMPLES: Record<Lang, CvData> = { es: ES, en: EN, pt: PT };
const SAMPLE_JSON: Record<Lang, string> = { es: JSON.stringify(ES), en: JSON.stringify(EN), pt: JSON.stringify(PT) };

/** Copia de los datos de ejemplo en ese idioma. */
export const sampleData = (lang: Lang): CvData => structuredClone(SAMPLES[lang]);

/** Idioma de los datos de ejemplo si `data` es exactamente uno de ellos (sin tocar). */
export function sampleLangOf(data: CvData): Lang | null {
  const json = JSON.stringify(data);
  return (Object.keys(SAMPLE_JSON) as Lang[]).find((l) => SAMPLE_JSON[l] === json) ?? null;
}

export const initialState = (lang: Lang): AppState => ({
  version: 1,
  template: 'columna',
  colors: structuredClone(DEFAULT_COLORS),
  data: sampleData(lang),
  isSample: true,
  fileName: 'my-CV.pdf',
});
