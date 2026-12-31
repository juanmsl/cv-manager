import { useCv } from '../../state';
import { blankEducation } from '../../cv';
import { period } from '../../dates';
import { Empty, Field } from '../../components/ui';
import { DateField } from '../../components/DateField';
import { RichField } from '../../components/RichField';
import { EntryCard } from '../../components/EntryCard';
import { useReorder } from '../../components/Reorder';
import { useT } from '../../i18n';
import { AddButton, Head, type SectionProps } from './common';

export function EducationSection({ activeId, setActiveId }: SectionProps) {
  const { state, addItem, updateItem, removeItem, moveItem } = useCv();
  const { t, lang } = useT();
  const list = state.data.education;
  const reorder = useReorder((a, b) => moveItem('education', a, b));
  const add = () => {
    const e = blankEducation();
    addItem('education', e);
    setActiveId(e.id);
  };

  return (
    <>
      <Head
        title={t('section.education')}
        sub={list.length ? t('cards.drag', { count: t.n('cards', list.length) }) : t('edu.sub')}
        action={list.length > 0 && <AddButton label={t('card.new')} onClick={add} />}
      />
      {list.length === 0 ? (
        <Empty title={t('edu.emptyTitle')} text={t('edu.emptyText')} action={<AddButton label={t('card.new')} onClick={add} />} />
      ) : (
        <div className="stack">
          {list.map((e, i) => (
            <EntryCard
              key={e.id}
              index={i}
              total={list.length}
              open={activeId === e.id}
              onToggle={() => setActiveId(activeId === e.id ? null : e.id)}
              title={e.degree}
              emptyTitle={t('edu.new')}
              subtitle={e.institution}
              dates={period(e.start, e.end, false, '', { lang, style: 'short' })}
              onMove={(a, b) => moveItem('education', a, b)}
              onDelete={() => removeItem('education', e.id)}
              reorder={reorder}
            >
              <div className="row">
                <Field label={t('field.degree')} value={e.degree} autoFocus={!e.degree} onChange={(ev) => updateItem('education', e.id, { degree: ev.target.value })} />
                <Field label={t('field.institution')} value={e.institution} onChange={(ev) => updateItem('education', e.id, { institution: ev.target.value })} />
              </div>
              <div className="row">
                <DateField label={t('field.start')} value={e.start} onChange={(v) => updateItem('education', e.id, { start: v })} />
                <DateField label={t('field.end')} value={e.end} onChange={(v) => updateItem('education', e.id, { end: v })} />
              </div>
              <RichField label={t('field.descriptionOpt')} rows={2} value={e.description} onChange={(v) => updateItem('education', e.id, { description: v })} />
            </EntryCard>
          ))}
        </div>
      )}
    </>
  );
}
