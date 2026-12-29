import { useEffect, useRef, useState, type FormEvent } from 'react'
import { TYPE_FROM_SERVER, failureText, lower, serverMode, type DraftDto } from '../data/api'
import { EFFECT_LABELS, PLACE_LABELS, TIME_LABELS, whereWhen, type Cup as Session, type Daytime, type Place, type TeaType } from '../data/cups'
import { drinkStore, type DrinkRequest } from '../data/drinkStore'
import { wordsOf } from '../data/effects'
import { AXES } from '../data/moods'
import { PHOTO_KINDS, photoSide, shrink, type PhotoChanges, type PhotoKind } from '../data/photos'
import { cupStore, useAiSimulated, useCups } from '../data/store'
import { useCapture, type Source } from '../data/useCapture'
import { chime, haptics } from '../feedback'
import { Cup } from './Cup'
import { Icon, type IconName } from './Icon'
import { Levels } from './Levels'
import { Part } from './Part'
import { PhotoField } from './PhotoField'
import { ScoreSlider } from './ScoreSlider'
import { Seg } from './Seg'
import { TeaPicker } from './TeaPicker'

const PLACES = Object.entries(PLACE_LABELS).map(([id, label]) => ({ id: id as Place, label }))
const TIMES = Object.entries(TIME_LABELS).map(([id, label]) => ({ id: id as Daytime, label }))
const DAYS = [
  { id: 'today' as const, label: 'Сегодня' },
  { id: 'yesterday' as const, label: 'Вчера' },
]
const MOOD_LABELS = AXES.map((a) => a.label)
const DAY_MS = 86_400_000

interface Draft {
  name: string
  type: TeaType | null
  score: number | null
  place: Place
  time: Daytime
  /** Only for a new session. */
  day: 'today' | 'yesterday'
  mood: number[]
  effects: number[]
  review: string
}

/** A form that was closed before saving. */
interface Unsaved {
  /** Identifier of the future session, it stays the same however many times the form is saved. */
  id?: string
  draft: Draft
  ai: Set<keyof Draft>
  photos: PhotoChanges
}

/** Forms closed by accident, until the app is closed: one per edited session, bot draft or tea to drink again, and the empty one. */
const unsaved = new Map<string, Unsaved>()

/** After midnight it is still the evening of the same tea. */
const timeNow = (): Daytime => {
  const hour = new Date().getHours()
  return hour < 5 ? 'evening' : hour < 11 ? 'morning' : hour < 18 ? 'day' : 'evening'
}

const empty = (place: Place): Draft => ({ name: '', type: null, score: null, place, time: timeNow(), day: 'today', mood: AXES.map(() => 0), effects: EFFECT_LABELS.map(() => 0), review: '' })

/** Nothing a person would miss: the place and the time are filled by the app itself. */
const isBlank = (d: Draft) => !d.name && d.score === null && !d.review && ![...d.mood, ...d.effects].some((v) => v > 0)

const draftOf = (cup: Session): Draft => ({ name: cup.name, type: cup.type, score: cup.score, place: cup.place, time: cup.time, day: 'today', mood: cup.mood, effects: cup.effects['Ты'], review: cup.review })

/** The fields the AI actually determined, in the form's shape. */
function aiFields(dto: DraftDto): Partial<Draft> {
  const fields: Partial<Draft> = {}
  if (dto.teaName) fields.name = dto.teaName
  if (dto.teaType) fields.type = TYPE_FROM_SERVER[dto.teaType]
  if (dto.score !== null) fields.score = dto.score
  if (dto.place) fields.place = lower<Place>(dto.place)
  if (dto.time) fields.time = lower<Daytime>(dto.time)
  if (dto.mood) fields.mood = dto.mood
  if (dto.effects) fields.effects = dto.effects
  if (dto.review) fields.review = dto.review
  return fields
}

const STATUS: Record<Source, string> = { photo: 'Смотрю на фото', video: 'Смотрю и слушаю видео', voice: 'Расшифровываю рассказ' }
const CAPTURE: { id: Source; label: string; icon: IconName }[] = [
  { id: 'photo', label: 'Фото', icon: 'camera' },
  { id: 'video', label: 'Видео', icon: 'video' },
  { id: 'voice', label: 'Голос', icon: 'mic' },
]

interface Props {
  seed?: DrinkRequest['seed']
  /** The session being edited. Its tea cannot be changed. */
  target?: Session
  /** A draft the bot made. */
  draft?: DraftDto
  onDone: () => void
}

/** Recording a tea: the tea and the score are enough to save, everything else is optional and folded. */
export function DrinkForm({ seed, target, draft: botDraft, onDone }: Props) {
  const simulated = useAiSimulated()
  const cups = useCups()
  // Until a real AI is connected its samples would only spoil a real diary. The demo shows how it will work.
  const capturing = !simulated || !serverMode()
  const key = target ? `edit ${target.id}` : botDraft ? `draft ${botDraft.id}` : `new ${seed?.name ?? ''}`
  const [restored] = useState(() => unsaved.has(key))
  const [first] = useState<Unsaved>(
    () =>
      unsaved.get(key) ?? {
        id: crypto.randomUUID?.(),
        draft: target ? draftOf(target) : { ...empty(cups[0]?.place ?? 'home'), ...seed, ...(botDraft && aiFields(botDraft)) },
        ai: new Set(botDraft ? (Object.keys(aiFields(botDraft)) as (keyof Draft)[]) : []),
        photos: {},
      },
  )
  const [draft, setDraft] = useState(first.draft)
  const [ai, setAi] = useState(first.ai)
  const [photos, setPhotos] = useState(first.photos)
  const stored: Partial<Record<PhotoKind, () => Promise<Blob>>> = Object.fromEntries((target?.photos ?? []).map((kind) => [kind, () => cupStore.photo(target!.id, kind)]))
  if (botDraft?.hasPhoto) stored.package = () => cupStore.draftPhoto(botDraft.id!)
  const [saving, setSaving] = useState(false)
  /** How many photos are being prepared. */
  const [preparing, setPreparing] = useState(0)
  const [error, setError] = useState('')
  /** Fields changed by hand since the capture began: the AI answer leaves them alone. */
  const touched = useRef(new Set<string>())

  // Every change is kept, so a form closed by accident opens again as it was. An emptied form has nothing to keep.
  useEffect(() => {
    if (!target && isBlank(draft) && Object.keys(photos).length === 0) unsaved.delete(key)
    else if (draft !== first.draft || photos !== first.photos) unsaved.set(key, { id: first.id, draft, ai, photos })
  }, [key, target, first, draft, ai, photos])

  const edit = (patch: Partial<Draft>) => {
    Object.keys(patch).forEach((field) => touched.current.add(field))
    setDraft((d) => ({ ...d, ...patch }))
    // A field corrected by hand no longer counts as filled by the AI.
    setAi((s) => new Set([...s].filter((field) => !(field in patch))))
  }

  const capture = useCapture({
    onStart: () => touched.current.clear(),
    onAnswer: (answer) => {
      const patch = aiFields(answer)
      // The tea of an edited session stays as it is.
      if (target) {
        delete patch.name
        delete patch.type
      }
      for (const field of touched.current) delete patch[field as keyof Draft]
      setDraft((d) => ({ ...d, ...patch }))
      setAi((s) => new Set([...s, ...(Object.keys(patch) as (keyof Draft)[])]))
    },
    onError: setError,
  })

  /** Makes a photo smaller and attaches it. Saving waits for this, a slow phone needs a second or two. */
  const attach = (kind: PhotoKind, file: File) => {
    setPreparing((n) => n + 1)
    return shrink(file, photoSide())
      .then((jpeg) => setPhotos((p) => ({ ...p, [kind]: jpeg })))
      .finally(() => setPreparing((n) => n - 1))
  }

  const pickFile = (from: Source, input: HTMLInputElement) => {
    const file = capture.pick(from, input)
    // The photo of the tea is also kept as the packaging photo, unless that place is taken. The person can remove it.
    if (!file || from !== 'photo' || stored.package || photos.package) return
    attach('package', file).catch(() => {
      /* an unreadable picture is not kept, the analysis still runs */
    })
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.type || saving || preparing > 0) return
    setSaving(true)
    setError('')
    const fields = { name: draft.name.trim(), type: draft.type, score: draft.score, mood: draft.mood, effects: draft.effects, place: draft.place, time: draft.time, review: draft.review }
    // A draft keeps the time the file was sent to the bot.
    const drankAt = botDraft?.createdAt ?? (draft.day === 'yesterday' ? new Date(Date.now() - DAY_MS).toISOString() : undefined)
    try {
      if (target) await cupStore.update(target, fields, photos)
      else await cupStore.add(fields, { id: first.id, drankAt, draftId: botDraft?.id, photos })
      unsaved.delete(key)
      haptics.success()
      chime()
      // Closed while it was being saved: another form may be open by now.
      if (!capture.closed.current) onDone()
    } catch (e) {
      setError(failureText(e, 'Не сохранилось. Проверь связь и попробуй ещё раз.'))
      setSaving(false)
    }
  }

  const mark = (...fields: (keyof Draft)[]) => fields.some((field) => ai.has(field)) && <span className="ai-mark">{simulated ? 'пример' : 'заполнил ИИ'}</span>
  const words = (labels: string[], values: number[]) => wordsOf(labels, values).slice(0, 3).join(', ') || 'Не отмечено'
  const photoCount = PHOTO_KINDS.filter((kind) => (photos[kind] === undefined ? stored[kind] : photos[kind])).length
  const chosen = draft.name && draft.type ? { name: draft.name, type: draft.type } : null

  const alert = error && (
    <p className="alert" role="alert">
      {error}
    </p>
  )

  const captureRow = (sources: Source[]) =>
    capturing && (
      <div className="capture">
        <div role="group" aria-label="Заполнить по фото, видео или рассказу">
          {CAPTURE.filter((c) => sources.includes(c.id)).map((c) =>
            c.id === 'voice' ? (
              <button key={c.id} type="button" className="btn soft" data-live={capture.phase === 'recording'} onClick={capture.record} disabled={capture.phase === 'thinking'}>
                <Icon name={c.icon} />
                {capture.phase === 'recording' ? 'Готово' : sources.length === 1 ? 'Рассказать голосом' : c.label}
              </button>
            ) : (
              <label key={c.id} className="btn soft">
                <input type="file" hidden accept={c.id === 'photo' ? 'image/*' : 'video/*'} capture={c.id === 'photo' ? 'environment' : undefined} disabled={capture.phase !== 'idle'} onChange={(e) => pickFile(c.id, e.target)} />
                <Icon name={c.icon} />
                {c.label}
              </label>
            ),
          )}
        </div>
        <p className="hint" role="status">
          {capture.phase === 'recording' ? 'Записываю. Расскажи про чай и нажми «Готово».' : capture.phase === 'thinking' ? `${STATUS[capture.source]}…` : simulated ? 'Демо: подставит пример, а не твой чай.' : 'Заполнит поля за тебя, их можно поправить.'}
        </p>
      </div>
    )

  return (
    <form className="form" onSubmit={save}>
      {restored && (
        <p className="note">
          Здесь то, что не сохранилось в прошлый раз.
          <button
            type="button"
            className="text-btn"
            disabled={saving}
            onClick={() => {
              unsaved.delete(key)
              drinkStore.restart()
            }}
          >
            Начать заново
          </button>
        </p>
      )}

      {chosen ? (
        <div className="picked">
          <span className="row-text">
            <b>{chosen.name}</b>
            <small>
              {chosen.type} {mark('name', 'type')}
            </small>
          </span>
          {!target && (
            <button type="button" className="text-btn" onClick={() => edit({ name: '', type: null })}>
              Другой чай
            </button>
          )}
        </div>
      ) : (
        <>
          {ai.size > 0 && <p className="note">Остальное заполнено, осталось выбрать чай.</p>}
          <TeaPicker name={draft.name} type={draft.type} onPick={(name, type) => edit({ name, type })} />
          {captureRow(['photo', 'video', 'voice'])}
        </>
      )}

      {chosen && (
        <>
          <section className="rate" aria-label="Оценка">
            <Cup type={chosen.type} score={draft.score} size={148} />
            <p>
              {draft.score === null ? <span>Сколько поставишь?</span> : <b>{draft.score}</b>}
              {draft.score !== null && <small>из 10 {mark('score')}</small>}
            </p>
            <ScoreSlider value={draft.score} type={chosen.type} onChange={(score) => edit({ score })} />
            <button type="button" className="text-btn" disabled={draft.score === null} onClick={() => edit({ score: null })}>
              {draft.score === null ? 'Можно и без оценки' : 'Убрать оценку'}
            </button>
          </section>

          <section>
            <label className="field">
              <span>
                <b>Отзыв</b> {mark('review')}
              </span>
              <textarea rows={3} placeholder="Что понравилось, что нет" maxLength={4000} value={draft.review} onChange={(e) => edit({ review: e.target.value })} />
            </label>
            {captureRow(['voice'])}
          </section>

          <div className="parts">
            <Part title="Настроение" summary={words(MOOD_LABELS, draft.mood)} mark={mark('mood')}>
              <Levels labels={MOOD_LABELS} values={draft.mood} onChange={(mood) => edit({ mood })} />
            </Part>
            <Part title="Как подействовал" summary={words(EFFECT_LABELS, draft.effects)} mark={mark('effects')}>
              <Levels labels={EFFECT_LABELS} values={draft.effects} onChange={(effects) => edit({ effects })} />
            </Part>
            <Part title="Где и когда" summary={`${draft.day === 'yesterday' ? 'вчера ' : ''}${whereWhen(draft.place, draft.time)}`} mark={mark('place', 'time')}>
              <Seg label="Где" options={PLACES} value={draft.place} onChange={(place) => edit({ place })} columns={2} />
              <Seg label="Время дня" options={TIMES} value={draft.time} onChange={(time) => edit({ time })} />
              {!target && !botDraft && <Seg label="День" options={DAYS} value={draft.day} onChange={(day) => edit({ day })} />}
            </Part>
            <Part title="Фото" summary={photoCount ? `Приложено: ${photoCount}` : 'Упаковка и обстановка, видишь только ты'}>
              <PhotoField stored={stored} changes={photos} onPick={(kind, file) => attach(kind, file).catch(() => setError('Не получилось прочитать фото. Выбери другое.'))} onRemove={(kind) => setPhotos((p) => ({ ...p, [kind]: null }))} />
            </Part>
          </div>
        </>
      )}

      {!chosen && alert}
      {chosen && (
        <footer className="sheet-foot">
          {alert}
          <button className="btn main" disabled={saving || preparing > 0 || capture.phase !== 'idle'}>
            {saving ? 'Сохраняю' : preparing > 0 ? 'Готовлю фото' : 'Сохранить'}
          </button>
        </footer>
      )}
    </form>
  )
}
