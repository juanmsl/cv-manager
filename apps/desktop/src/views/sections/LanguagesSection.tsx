import { useCv } from '../../state';
import { blankLanguage } from '../../cv';
import { Empty, Icon } from '../../components/ui';
import { useReorder } from '../../components/Reorder';
import { useT } from '../../i18n';
import { AddButton, Head } from './common';

export function LanguagesSection() {
  const { state, addItem, updateItem, removeItem, moveItem } = useCv();
  const { t } = useT();
  const list = state.data.languages;
  const reorder = useReorder((a, b) => moveItem('languages', a, b));
  const add = () => addItem('languages', blankLanguage());
  return (
    <>
      <Head title={t('section.languages')} sub={t('langs.sub')} action={list.length > 0 && <AddButton label={t('langs.add')} onClick={add} />} />
      {list.length === 0 ? (
        <Empty title={t('langs.emptyTitle')} text={t('langs.emptyText')} action={<AddButton label={t('langs.add')} onClick={add} />} />
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          {list.map((l, i) => (
            <div key={l.id} className={'level-row level-row--lang' + reorder.cls(i)} {...reorder.itemProps(i)}>
              <span className="card-grip" title={t('common.dragToReorder')} {...reorder.gripProps(i)}>
                {Icon.grip()}
              </span>
              <input className="input" value={l.name} placeholder={t('ph.language')} aria-label={t('langs.language')} autoFocus={!l.name} onChange={(e) => updateItem('languages', l.id, { name: e.target.value })} />
              <input className="input" value={l.label} placeholder={t('ph.languageLevel')} aria-label={t('langs.levelWords')} onChange={(e) => updateItem('languages', l.id, { label: e.target.value })} />
              <input type="range" min={0} max={100} step={5} value={l.level} aria-label={t('skills.levelOf', { name: l.name || t('langs.fallback') })} onChange={(e) => updateItem('languages', l.id, { level: Number(e.target.value) })} />
              <span className="level-value">{l.level} %</span>
              <button type="button" className="icon-btn" aria-label={t('links.remove', { name: l.name || t('langs.fallback') })} title={t('common.remove')} onClick={() => removeItem('languages', l.id)}>
                {Icon.x()}
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
