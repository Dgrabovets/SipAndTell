import { PHOTO_KINDS, PHOTO_LABELS, photoSide, shrink, type PhotoChanges, type PhotoKind } from '../data/photos'
import { Icon } from './Icon'
import { PhotoImage } from './PhotoImage'

interface Props {
  /** Photos already saved, with how to load them. */
  stored: Partial<Record<PhotoKind, () => Promise<Blob>>>
  changes: PhotoChanges
  onChange: (kind: PhotoKind, file: Blob | null) => void
  onError: (text: string) => void
}

/** Two places for photos in the form: the packaging and the surroundings. */
export function PhotoField({ stored, changes, onChange, onError }: Props) {
  const pick = (kind: PhotoKind, input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    shrink(file, photoSide())
      .then((jpeg) => onChange(kind, jpeg))
      .catch(() => onError('Не получилось прочитать фото. Выбери другое.'))
  }

  return (
    <ul className="photos">
      {PHOTO_KINDS.map((kind) => {
        const changed = changes[kind]
        const load = changed === undefined ? stored[kind] : changed ? () => Promise.resolve(changed) : undefined
        return (
          <li key={kind}>
            {load ? (
              <span className="photo-box">
                <PhotoImage key={changed ? 'new' : 'stored'} load={load} alt={PHOTO_LABELS[kind]} />
                <button type="button" className="photo-drop" aria-label={`Убрать фото: ${PHOTO_LABELS[kind]}`} onClick={() => onChange(kind, null)}>
                  <Icon name="close" />
                </button>
              </span>
            ) : (
              <label className="photo-add">
                <input type="file" hidden accept="image/*" onChange={(e) => pick(kind, e.target)} />
                <Icon name="camera" />
                Добавить
              </label>
            )}
            <small>{PHOTO_LABELS[kind]}</small>
          </li>
        )
      })}
    </ul>
  )
}
