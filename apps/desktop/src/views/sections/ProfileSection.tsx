import { useCv } from '../../state';
import { RichField } from '../../components/RichField';
import { useT } from '../../i18n';
import { Head } from './common';

export function ProfileSection() {
  const { state, setData } = useCv();
  const { t } = useT();
  const d = state.data;
  return (
    <>
      <Head title={t('section.profile')} sub={t('profile.sub')} />
      <div className="stack">
        <section className="panel">
          <RichField
            label={t('field.profile')}
            rows={5}
            value={d.profile}
            placeholder={t('ph.profile')}
            hint={t('profile.hint', { n: d.profile.length })}
            onChange={(v) => setData({ profile: v })}
          />
          <RichField
            label={t('field.note')}
            rows={2}
            value={d.note}
            placeholder={t('ph.note')}
            onChange={(v) => setData({ note: v })}
          />
        </section>
      </div>
    </>
  );
}
