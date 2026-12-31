import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useCv } from '../../state';
import { Field } from '../../components/ui';
import { useT } from '../../i18n';
import { Head } from './common';

/** Reduce la foto a 900 px como máximo para que el archivo guardado sea liviano. */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('imagen'));
      img.onload = () => {
        const max = 900;
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * k);
        canvas.height = Math.round(img.height * k);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function PersonalSection() {
  const { state, setData } = useCv();
  const { t } = useT();
  const d = state.data;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');

  const load = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(t('photo.notImage'));
      return;
    }
    try {
      const dataUrl = await readPhoto(file);
      setData({ photo: { dataUrl, grayscale: d.photo?.grayscale ?? true, zoom: 1, offsetY: 0 } });
      setError('');
    } catch {
      setError(t('photo.readError'));
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    load(e.dataTransfer.files[0]);
  };

  const photo = d.photo;
  const setPhoto = (patch: Partial<NonNullable<typeof photo>>) => photo && setData({ photo: { ...photo, ...patch } });

  return (
    <>
      <Head title={t('section.personal')} sub={t('personal.sub')} />
      <div className="stack">
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">{t('photo.title')}</h2>
            <label className="check">
              <input type="checkbox" checked={!!d.hidePhoto} onChange={(e) => setData({ hidePhoto: e.target.checked })} />
              {t('photo.hide')}
            </label>
          </div>
          {d.hidePhoto && (
            <p className="field-hint" style={{ margin: 0 }}>
              {t('photo.hiddenHint')}
            </p>
          )}
          <div className={'photo-editor' + (d.hidePhoto ? ' is-off' : '')}>
            <button
              type="button"
              className={'photo-drop' + (photo ? ' has-photo' : '') + (over ? ' is-over' : '')}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={onDrop}
              aria-label={photo ? t('photo.change') : t('photo.choose')}
            >
              {photo ? (
                <img
                  src={photo.dataUrl}
                  alt=""
                  style={{
                    filter: photo.grayscale ? 'grayscale(1)' : undefined,
                    transform: `scale(${photo.zoom})`,
                    objectPosition: `50% ${50 + photo.offsetY}%`,
                  }}
                />
              ) : (
                <span>
                  {t('photo.drop1')}
                  <br />
                  {t('photo.drop2')}
                </span>
              )}
            </button>
            <input
              ref={input}
              type="file"
              accept="image/*"
              hidden
              onChange={(e: ChangeEvent<HTMLInputElement>) => load(e.target.files?.[0])}
            />
            <div className="photo-controls">
              {photo ? (
                <>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={photo.grayscale}
                      onChange={(e) => setPhoto({ grayscale: e.target.checked })}
                    />
                    {t('photo.grayscale')}
                  </label>
                  <label className="field">
                    <span>{t('photo.zoom')}</span>
                    <input
                      type="range"
                      min={1}
                      max={2}
                      step={0.05}
                      value={photo.zoom}
                      onChange={(e) => setPhoto({ zoom: Number(e.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span>{t('photo.offset')}</span>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      value={photo.offsetY}
                      onChange={(e) => setPhoto({ offsetY: Number(e.target.value) })}
                    />
                  </label>
                  <div>
                    <button type="button" className="btn" onClick={() => input.current?.click()}>
                      {t('photo.changeBtn')}
                    </button>{' '}
                    <button type="button" className="btn btn--link btn--danger" onClick={() => setData({ photo: null })}>
                      {t('photo.remove')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="field-hint" style={{ margin: 0 }}>
                    {t('photo.hint')}
                  </p>
                  <div>
                    <button type="button" className="btn" onClick={() => input.current?.click()}>
                      {t('photo.chooseBtn')}
                    </button>
                  </div>
                </>
              )}
              {error && (
                <p className="field-hint" role="alert" style={{ color: 'var(--danger)', margin: 0 }}>
                  {error}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">{t('personal.nameTitle')}</h2>
          <div className="row">
            <Field label={t('field.firstName')} value={d.firstName} placeholder={t('ph.firstName')} onChange={(e) => setData({ firstName: e.target.value })} />
            <Field label={t('field.lastName')} value={d.lastName} placeholder={t('ph.lastName')} onChange={(e) => setData({ lastName: e.target.value })} />
          </div>
          <Field
            label={t('field.title')}
            value={d.title}
            placeholder={t('ph.title')}
            onChange={(e) => setData({ title: e.target.value })}
          />
        </section>
      </div>
    </>
  );
}
