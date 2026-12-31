import { useCv } from '../../state';
import { DEFAULT_COLORS } from '../../templates/registry';
import { useT } from '../../i18n';
import { Head } from './common';

const COLOR_PRESETS = ['#2D3039', '#1F3A5F', '#2F5D50', '#7A2E2A', '#5B3F73', '#3A3A3A'];

/** Controles de color, compartidos con la vista Exportar. */
export function ColorControls() {
  const { state, set } = useCv();
  const { t } = useT();
  const tpl = state.template;
  const c = state.colors[tpl];
  const setColor = (k: keyof typeof c, v: string) => set({ colors: { ...state.colors, [tpl]: { ...c, [k]: v } } });
  const rows: [keyof typeof c, string][] = [
    ['primary', t('colors.primary')],
    ['text', t('colors.text')],
    ['accent', t('colors.accent')],
  ];
  return (
    <>
      {rows.map(([k, label]) => (
        <div className="swatch-row" key={k}>
          <span className="swatch" style={{ background: c[k] }}>
            <input type="color" value={c[k]} aria-label={t('colors.colorOf', { name: label.toLowerCase() })} onChange={(e) => setColor(k, e.target.value)} />
          </span>
          <label>{label}</label>
          <span className="hex">{c[k]}</span>
        </div>
      ))}
      <div className="presets" role="group" aria-label={t('colors.presets')}>
        {COLOR_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className="preset"
            style={{ background: p }}
            aria-label={t('colors.usePreset', { hex: p })}
            aria-pressed={c.primary.toLowerCase() === p.toLowerCase()}
            onClick={() => setColor('primary', p)}
          />
        ))}
      </div>
      <div>
        <button type="button" className="btn btn--link" onClick={() => set({ colors: { ...state.colors, [tpl]: { ...DEFAULT_COLORS[tpl] } } })}>
          {t('colors.reset')}
        </button>
      </div>
    </>
  );
}

export function ColorsSection() {
  const { t } = useT();
  return (
    <>
      <Head title={t('section.colors')} sub={t('colors.sub')} />
      <section className="panel" style={{ maxWidth: 420 }}>
        <ColorControls />
      </section>
    </>
  );
}
