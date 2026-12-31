import { useCv } from '../../state';
import { blankExperience } from '../../cv';
import { period } from '../../dates';
import type { Experience } from '../../types';
import { Empty, Field, Icon } from '../../components/ui';
import { DateField } from '../../components/DateField';
import { RichField } from '../../components/RichField';
import { EntryCard } from '../../components/EntryCard';
import { useReorder } from '../../components/Reorder';
import { useT } from '../../i18n';
import { AddButton, Head, type SectionProps } from './common';

export function ExperienceSection({ activeId, setActiveId }: SectionProps) {
  const { state, addItem, updateItem, removeItem, moveItem } = useCv();
  const { t, lang } = useT();
  const list = state.data.experience;
  const reorder = useReorder((a, b) => moveItem('experience', a, b));

  const add = () => {
    const e = blankExperience();
    addItem('experience', e);
    setActiveId(e.id);
  };
  const up = (id: string, patch: Partial<Experience>) => updateItem('experience', id, patch);

  return (
    <>
      <Head
        title={t('section.experience')}
        sub={list.length ? t('cards.drag', { count: t.n('cards', list.length) }) : t('exp.sub')}
        action={list.length > 0 && <AddButton label={t('card.new')} onClick={add} />}
      />
      {list.length === 0 ? (
        <Empty
          title={t('exp.emptyTitle')}
          text={t('exp.emptyText')}
          action={<AddButton label={t('card.new')} onClick={add} />}
        />
      ) : (
        <div className="stack">
          {list.map((e, i) => (
            <EntryCard
              key={e.id}
              index={i}
              total={list.length}
              open={activeId === e.id}
              onToggle={() => setActiveId(activeId === e.id ? null : e.id)}
              title={e.role}
              emptyTitle={t('exp.newRole')}
              subtitle={[e.company, e.city].filter(Boolean).join(' · ')}
              dates={period(e.start, e.end, e.current, t('cv.present'), { lang, style: 'short' })}
              onMove={(a, b) => moveItem('experience', a, b)}
              onDelete={() => removeItem('experience', e.id)}
              reorder={reorder}
            >
              <div className="row">
                <Field label={t('field.role')} value={e.role} autoFocus={!e.role} onChange={(ev) => up(e.id, { role: ev.target.value })} />
                <Field label={t('field.company')} value={e.company} onChange={(ev) => up(e.id, { company: ev.target.value })} />
              </div>
              <div className="row">
                <DateField label={t('field.start')} value={e.start} onChange={(v) => up(e.id, { start: v })} />
                <DateField label={t('field.end')} value={e.current ? '' : e.end} placeholder={e.current ? t('ph.current') : undefined} disabled={e.current} onChange={(v) => up(e.id, { end: v })} />
                <Field label={t('field.city')} value={e.city} onChange={(ev) => up(e.id, { city: ev.target.value })} />
              </div>
              <label className="check">
                <input type="checkbox" checked={e.current} onChange={(ev) => up(e.id, { current: ev.target.checked })} />
                {t('exp.current')}
              </label>
              <RichField label={t('field.description')} rows={3} value={e.description} onChange={(v) => up(e.id, { description: v })} />
              <div className="field">
                <span>{t('exp.achievements')}</span>
                <div className="bullets">
                  {e.achievements.map((a, k) => (
                    <div className="bullet" key={k}>
                      <input
                        value={a}
                        aria-label={t('exp.achievement', { n: k + 1 })}
                        placeholder={t('ph.achievement')}
                        onChange={(ev) =>
                          up(e.id, { achievements: e.achievements.map((x, j) => (j === k ? ev.target.value : x)) })
                        }
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={t('exp.removeAchievement', { n: k + 1 })}
                        title={t('exp.removeAchievementTitle')}
                        onClick={() => up(e.id, { achievements: e.achievements.filter((_, j) => j !== k) })}
                      >
                        {Icon.x()}
                      </button>
                    </div>
                  ))}
                  <div>
                    <button
                      type="button"
                      className="btn btn--link"
                      onClick={() => up(e.id, { achievements: [...e.achievements, ''] })}
                    >
                      {Icon.plus()} {t('exp.addAchievement')}
                    </button>
                  </div>
                </div>
              </div>
            </EntryCard>
          ))}
        </div>
      )}
    </>
  );
}
