import { useCv } from '../../state';
import { blankSkill } from '../../cv';
import { Empty, Icon } from '../../components/ui';
import { useReorder } from '../../components/Reorder';
import { useT } from '../../i18n';
import { AddButton, Head } from './common';

export function SkillsSection() {
  const { state, addItem, updateItem, removeItem, moveItem } = useCv();
  const { t } = useT();
  const list = state.data.skills;
  const reorder = useReorder((a, b) => moveItem('skills', a, b));
  const add = () => addItem('skills', blankSkill());
  return (
    <>
      <Head
        title={t('section.skills')}
        sub={t('skills.sub')}
        action={list.length > 0 && <AddButton label={t('skills.add')} onClick={add} />}
      />
      {list.length === 0 ? (
        <Empty title={t('skills.emptyTitle')} text={t('skills.emptyText')} action={<AddButton label={t('skills.add')} onClick={add} />} />
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          {list.map((s, i) => (
            <div key={s.id} className={'level-row' + reorder.cls(i)} {...reorder.itemProps(i)}>
              <span className="card-grip" title={t('common.dragToReorder')} {...reorder.gripProps(i)}>
                {Icon.grip()}
              </span>
              <input className="input" value={s.name} placeholder="Figma" aria-label={t('skills.skill')} autoFocus={!s.name} onChange={(e) => updateItem('skills', s.id, { name: e.target.value })} />
              <input type="range" min={0} max={100} step={5} value={s.level} aria-label={t('skills.levelOf', { name: s.name || t('skills.fallback') })} onChange={(e) => updateItem('skills', s.id, { level: Number(e.target.value) })} />
              <span className="level-value">{s.level} %</span>
              <button type="button" className="icon-btn" aria-label={t('links.remove', { name: s.name || t('skills.fallback') })} title={t('common.remove')} onClick={() => removeItem('skills', s.id)}>
                {Icon.x()}
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
