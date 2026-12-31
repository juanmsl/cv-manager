import { describe, expect, it } from 'vitest';
import { makeT } from '../i18n';
import { parseLinkedIn, type PdfLine } from './parse';

/** Lines in reading order; a number before the text sets the font size (10.5 by default). */
function column(col: PdfLine['col'], ...rows: (string | [number, string])[]): PdfLine[] {
  return rows.map((r, i) => {
    const [size, text] = typeof r === 'string' ? [10.5, r] : r;
    return { text, size, x: col === 'side' ? 20 : 220, y: 40 + i * 16, page: 1, col };
  });
}

const profile = [
  ...column(
    'side',
    [13, 'Contactar'], 'jhon.doe@example.com', 'www.linkedin.com/in/jhondoe (LinkedIn)', 'jhondoe.example.com (Portfolio)',
    [13, 'Aptitudes principales'], 'Figma', 'Prototipado',
    [13, 'Languages'], 'Español (Native or Bilingual)', 'Inglés (Limited Working)',
  ),
  ...column(
    'main',
    [26, 'Jhon Doe'], [12, 'Diseñador de producto'], 'Bogotá, Colombia',
    [16, 'Extracto'], 'Diseño productos digitales', 'para equipos pequeños.',
    [16, 'Experiencia'],
    [12, 'Acme'], [11.5, 'Diseñador senior'], 'marzo de 2021 - Present (4 años)', 'Bogotá, Colombia',
    'Lidero el diseño.', '• Reduje los pagos abandonados.',
    [12, 'Globex'], [11.5, 'Diseñador'], '2018 - diciembre de 2020 (3 años)',
    [16, 'Educación'],
    [12, 'Universidad Ejemplo'], 'Diseño gráfico · (2013 - 2017)',
    'Page 1 of 1',
  ),
];

describe('parseLinkedIn', () => {
  const cv = parseLinkedIn(profile, makeT('es'))!;

  it('reads the header and contact details', () => {
    expect(cv).toMatchObject({
      firstName: 'Jhon', lastName: 'Doe', title: 'Diseñador de producto', city: 'Bogotá, Colombia',
      email: 'jhon.doe@example.com', profile: 'Diseño productos digitales para equipos pequeños.',
    });
    expect(cv.links?.map((l) => l.value)).toEqual(['linkedin.com/in/jhondoe', 'jhondoe.example.com']);
  });

  it('reads experience, keeping months and the current job', () => {
    expect(cv.experience).toHaveLength(2);
    expect(cv.experience?.[0]).toMatchObject({
      company: 'Acme', role: 'Diseñador senior', city: 'Bogotá', start: '2021-03', end: '', current: true,
      description: 'Lidero el diseño.', achievements: ['Reduje los pagos abandonados.'],
    });
    expect(cv.experience?.[1]).toMatchObject({ company: 'Globex', role: 'Diseñador', start: '2018', end: '2020-12', current: false });
  });

  it('reads education, skills and languages', () => {
    expect(cv.education).toMatchObject([{ institution: 'Universidad Ejemplo', degree: 'Diseño gráfico', start: '2013', end: '2017' }]);
    expect(cv.skills?.map((s) => s.name)).toEqual(['Figma', 'Prototipado']);
    expect(cv.languages?.map((l) => [l.name, l.level])).toEqual([['Español', 100], ['Inglés', 50]]);
  });

  it('rejects other PDFs', () => {
    expect(parseLinkedIn([])).toBeNull();
    expect(parseLinkedIn(column('main', 'Factura 123', 'Total'))).toBeNull();
  });
});
