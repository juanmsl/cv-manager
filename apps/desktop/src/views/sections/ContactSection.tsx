import { useCv } from '../../state';
import { blankLink } from '../../cv';
import { Field, Icon } from '../../components/ui';
import { useT } from '../../i18n';
import { AddButton, Head } from './common';

export function ContactSection() {
  const { state, setData, addItem, updateItem, removeItem } = useCv();
  const { t } = useT();
  const d = state.data;
  return (
    <>
      <Head title={t('section.contact')} sub={t('contact.sub')} />
      <div className="stack">
        <section className="panel">
          <div className="row">
            <Field label={t('field.email')} type="email" value={d.email} placeholder={t('ph.email')} onChange={(e) => setData({ email: e.target.value })} />
            <Field label={t('field.phone')} type="tel" value={d.phone} placeholder={t('ph.phone')} onChange={(e) => setData({ phone: e.target.value })} />
          </div>
          <Field label={t('field.city')} value={d.city} placeholder={t('ph.city')} onChange={(e) => setData({ city: e.target.value })} />
        </section>

        <section className="panel">
          <h2 className="panel-title">{t('links.title')}</h2>
          {d.links.length === 0 && <p className="field-hint" style={{ margin: 0 }}>{t('links.empty')}</p>}
          {d.links.map((l) => (
            <div className="row" key={l.id}>
              <Field label={t('field.network')} value={l.label} placeholder="LinkedIn" onChange={(e) => updateItem('links', l.id, { label: e.target.value })} />
              <Field label={t('field.handle')} value={l.value} placeholder={t('ph.handle')} onChange={(e) => updateItem('links', l.id, { value: e.target.value })} />
              <button
                type="button"
                className="icon-btn"
                style={{ flex: 'none', marginBottom: 2 }}
                aria-label={t('links.remove', { name: l.label || t('links.link') })}
                title={t('links.removeTitle')}
                onClick={() => removeItem('links', l.id)}
              >
                {Icon.x()}
              </button>
            </div>
          ))}
          <div>
            <AddButton label={t('links.add')} onClick={() => addItem('links', blankLink())} />
          </div>
        </section>
      </div>
    </>
  );
}
