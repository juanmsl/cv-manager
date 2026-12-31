import { describe, expect, it } from 'vitest';
import { isDirty, parseCvFile, serialize } from './cvFile';
import { initialState } from './sample';
import { DEFAULT_COLORS } from './templates/registry';

const file = (content: string) => ({ path: '/tmp/jhon.cv', name: 'jhon.cv', content });
const open = (document: unknown) => parseCvFile(file(JSON.stringify({ format: 'cv-manager', version: 1, document })), null, 'es');

describe('.cv files', () => {
  it('reads back what it wrote, without unsaved changes', () => {
    const s = initialState('en');
    s.template = 'sereno';
    s.cvLang = 'pt';
    s.data.firstName = 'Jhon B.';
    const next = parseCvFile(file(serialize(s)), 'es', 'es');
    expect(next).toMatchObject({ template: 'sereno', cvLang: 'pt', uiLang: 'es', data: s.data, colors: s.colors });
    expect(next.doc?.name).toBe('jhon.cv');
    expect(isDirty(next)).toBe(false);
  });

  it('completes files from older versions', () => {
    const next = open({ template: 'columna', colors: { columna: DEFAULT_COLORS.marco }, data: { firstName: 'Jhon' }, fileName: 'x.pdf' });
    expect(next.colors.columna).toEqual(DEFAULT_COLORS.marco);
    expect(next.colors.sereno).toEqual(DEFAULT_COLORS.sereno);
    expect(next.data).toMatchObject({ firstName: 'Jhon', lastName: '', links: [], experience: [] });
  });

  it('falls back to a known template', () => {
    expect(open({ template: 'no-existe', colors: {}, data: {} }).template).toBe('columna');
  });

  it.each(['', '{}', '{"format":"otro","document":{"data":{}}}', '{"format":"cv-manager"}'])('rejects %s', (content) => {
    expect(() => parseCvFile(file(content), null, 'es')).toThrow();
  });
});

describe('isDirty', () => {
  it('ignores the untouched sample and an empty CV', () => {
    const s = initialState('es');
    expect(isDirty(s)).toBe(false);
    expect(isDirty({ ...s, data: { ...s.data, title: 'Otro' } })).toBe(true);
  });

  it('notices changes to an open file', () => {
    const s = open({ template: 'columna', colors: {}, data: { firstName: 'Jhon' } });
    expect(isDirty({ ...s, template: 'marco' })).toBe(true);
    expect(isDirty({ ...s, uiLang: 'en' })).toBe(false);
  });
});
