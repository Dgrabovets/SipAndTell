import { PHOTO_KINDS, PHOTO_LABELS, type PhotoChanges, type PhotoKind } from '../data/photos'
import { Icon } from './Icon'
import { PhotoImage } from './PhotoImage'

interface Props {
  /** Photos already saved, with how to load them. */
  stored: Partial<Record<PhotoKind, () => Promise<Blob>>>
  changes: PhotoChanges
  onPick: (kind: PhotoKind, file: File) => void
  onRemove: (kind: PhotoKind) => void
}

/** Two places for photos in the form: the packaging and the surroundings. */
export function PhotoField({ stored, changes, onPick, onRemove }: Props) {
  const pick = (kind: PhotoKind, input: HTMLInputElement) => {
    const file = input.files?.[0]
    // Cleared so the same file can be picked again after a failure.
    input.value = ''
    if (file) onPick(kind, file)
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
                <button type="button" className="photo-drop" aria-label={`Убрать фото: ${PHOTO_LABELS[kind]}`} onClick={() => onRemove(kind)}>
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
