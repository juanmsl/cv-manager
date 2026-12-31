// Las plantillas de la app, en el orden en que se muestran. Para agregar una:
// crear su componente, sumarla aquí y escribir tpl.<id>.name/desc en los tres
// idiomas (TypeScript avisa si faltan). Ver ADR-0014.
import './base.css'; // primero: los estilos de cada plantilla van encima
import type { ReactNode } from 'react';
import type { CvColors } from '../types';
import type { TemplateProps } from './shared';
import { Columna } from './Columna';
import { Retrato } from './Retrato';
import { Editorial } from './Editorial';
import { Lineal } from './Lineal';
import { Marco } from './Marco';
import { Ejecutivo } from './Ejecutivo';
import { Tarjetas } from './Tarjetas';
import { Boutique } from './Boutique';
import { Panel } from './Panel';
import { Sereno } from './Sereno';

interface Template {
  component: (props: TemplateProps) => ReactNode;
  /** Colores de fábrica; la persona puede cambiarlos. */
  colors: CvColors;
}

const REGISTRY = {
  columna: { component: Columna, colors: { primary: '#2D3039', text: '#4A4B50', accent: '#FFFFFF' } },
  retrato: { component: Retrato, colors: { primary: '#141414', text: '#333333', accent: '#B5B5B5' } },
  editorial: { component: Editorial, colors: { primary: '#161616', text: '#333333', accent: '#C8DD00' } },
  lineal: { component: Lineal, colors: { primary: '#1A1A1A', text: '#454545', accent: '#1A1A1A' } },
  marco: { component: Marco, colors: { primary: '#111111', text: '#3A3A3A', accent: '#111111' } },
  ejecutivo: { component: Ejecutivo, colors: { primary: '#1E1E1E', text: '#6B6B6B', accent: '#1E1E1E' } },
  tarjetas: { component: Tarjetas, colors: { primary: '#141A2E', text: '#3B4256', accent: '#5B3FE0' } },
  boutique: { component: Boutique, colors: { primary: '#2B2B2B', text: '#4A4A4A', accent: '#E39B7B' } },
  panel: { component: Panel, colors: { primary: '#2E2E2E', text: '#555555', accent: '#E4E4E4' } },
  sereno: { component: Sereno, colors: { primary: '#1F3A68', text: '#36425A', accent: '#DCE7F5' } },
} satisfies Record<string, Template>;

export type TemplateId = keyof typeof REGISTRY;

export const TEMPLATES = (Object.keys(REGISTRY) as TemplateId[]).map((id) => ({ id, ...REGISTRY[id] }));

export const templateOf = (id: TemplateId): Template => REGISTRY[id];

export const isTemplateId = (id: string): id is TemplateId => Object.hasOwn(REGISTRY, id);

export const DEFAULT_COLORS = Object.fromEntries(TEMPLATES.map((t) => [t.id, t.colors])) as Record<TemplateId, CvColors>;
