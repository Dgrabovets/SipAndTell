import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { TYPE_FROM_SERVER, failureText, lower, request, serverMode, type DraftDto } from '../data/api'
import { EFFECT_LABELS, PLACE_LABELS, TEA_COLOR, TIME_LABELS, type Cup, type Daytime, type Place, type TeaType } from '../data/cups'
import { drinkStore, type DrinkRequest } from '../data/drinkStore'
import { AXES } from '../data/moods'
import { photoSide, shrink, type PhotoChanges, type PhotoKind } from '../data/photos'
import { cupStore, useAiSimulated } from '../data/store'
import { chime, haptics } from '../feedback'
import { Icon } from './Icon'
import { MoodBlock } from './mood/MoodBlock'
import { PhotoField } from './PhotoField'

const TEA_TYPES = Object.keys(TEA_COLOR) as TeaType[]
const PLACES = Object.entries(PLACE_LABELS) as [Place, string][]
const TIMES = Object.entries(TIME_LABELS) as [Daytime, string][]

/** Four strength steps for moods and effects: none, a little, noticeable, strong. */
const LEVELS = [0, 0.35, 0.65, 0.95]
const levelOf = (v: number) => (v < 0.15 ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3)

interface Draft {
  name: string
  type: TeaType | null
  score: number | null
  place: Place | null
  time: Daytime | null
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

const timeNow = (): Daytime => {
  const hour = new Date().getHours()
  return hour < 11 ? 'morning' : hour < 18 ? 'day' : 'evening'
}

const EMPTY: Draft = { name: '', type: null, score: null, place: null, time: null, mood: AXES.map(() => 0), effects: EFFECT_LABELS.map(() => 0), review: '' }

const draftOf = (cup: Cup): Draft => ({ name: cup.name, type: cup.type, score: cup.score, place: cup.place, time: cup.time, mood: cup.mood, effects: cup.effects['Ты'], review: cup.review })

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

/** Without a server the AI answer is simulated: a photo gives the tea, a story gives the rest. */
const FROM_PHOTO: Partial<Draft> = { name: 'Да Хун Пао', type: 'Улун' }
const FROM_VOICE: Partial<Draft> = {
  score: 9,
  place: 'home',
  time: 'evening',
  mood: [0.1, 0.25, 0.3, 0.85, 0, 0.35, 0, 0],
  effects: [0.4, 0.5, 0.9, 0.6, 0.1, 0.7, 0.1],
  review: 'Тёплый, с минеральной ноткой. Заварил шесть раз, к концу почти сладкий.',
}

type Source = 'photo' | 'video' | 'voice'
const STATUS: Record<Source, string> = { photo: 'Смотрю на фото', video: 'Смотрю и слушаю видео', voice: 'Расшифровываю рассказ' }
const RECORD_MS = 2400
/** Longest voice story: the recording stops by itself. */
const MAX_RECORD_MS = 90_000
const THINK_MS = 1300
/** The server accepts files up to 15 MB, the margin is for the upload wrapper. */
const MAX_FILE_BYTES = 14_900_000

const CAPTURE: { id: Source; label: string; icon: string }[] = [
  { id: 'photo', label: 'Фото чая', icon: 'camera' },
  { id: 'video', label: 'Видео', icon: 'video' },
  { id: 'voice', label: 'Голосом', icon: 'mic' },
]

function AiMark({ on }: { on: boolean }) {
  const simulated = useAiSimulated()
  return on ? (
    <span className="ai-mark" title={simulated ? 'Подставлен пример, замени на своё' : 'Заполнил ИИ, можно поправить'}>
      <Icon name="spark" />
      {simulated ? 'Пример' : 'ИИ'}
    </span>
  ) : null
}

/** A row of chips, a tap moves the strength one step round. */
function LevelChips({ labels, values, colors, onChange }: { labels: string[]; values: number[]; colors?: string[]; onChange: (i: number, v: number) => void }) {
  return (
    <div className="level-grid">
      {labels.map((label, i) => {
        const level = levelOf(values[i])
        return (
          <button key={label} className="level-chip" aria-label={`${label}, ступень ${level} из 3`} style={{ '--c': colors?.[i] ?? 'var(--primary)' } as CSSProperties} onClick={() => onChange(i, LEVELS[(level + 1) % 4])}>
            <span>{label}</span>
            <i aria-hidden>
              {[1, 2, 3].map((n) => (
                <b key={n} className={n <= level ? 'on' : ''} />
              ))}
            </i>
          </button>
        )
      })}
    </div>
  )
}

interface Props {
  seed?: DrinkRequest['seed']
  /** The session being edited. Its tea cannot be changed. */
  target?: Cup
  /** A draft the bot made. */
  draft?: DraftDto
  onDone: () => void
}

/** The "I drank" form: a photo, a video or a story fill the fields, the person corrects them. */
export function DrinkForm({ seed, target, draft: botDraft, onDone }: Props) {
  const simulated = useAiSimulated()
  const key = target ? `edit ${target.id}` : botDraft ? `draft ${botDraft.id}` : `new ${seed?.name ?? ''}`
  const [restored] = useState(() => unsaved.has(key))
  const [first] = useState<Unsaved>(
    () =>
      unsaved.get(key) ?? {
        id: crypto.randomUUID?.(),
        draft: target ? draftOf(target) : { ...EMPTY, ...seed, ...(botDraft && aiFields(botDraft)) },
        ai: new Set(botDraft ? (Object.keys(aiFields(botDraft)) as (keyof Draft)[]) : []),
        photos: {},
      },
  )
  const [draft, setDraft] = useState(first.draft)
  const [ai, setAi] = useState(first.ai)
  const [phase, setPhase] = useState<'idle' | 'recording' | 'thinking'>('idle')
  const [source, setSource] = useState<Source>('photo')
  const [photos, setPhotos] = useState(first.photos)
  const stored: Partial<Record<PhotoKind, () => Promise<Blob>>> = Object.fromEntries((target?.photos ?? []).map((kind) => [kind, () => cupStore.photo(target!.id, kind)]))
  if (botDraft?.hasPhoto) stored.package = () => cupStore.draftPhoto(botDraft.id!)
  const [saving, setSaving] = useState(false)
  /** Photos still being shrunk: saving waits for them, otherwise they would be lost. */
  const [preparing, setPreparing] = useState(0)
  const [error, setError] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const recorder = useRef<MediaRecorder>(undefined)
  /** Waiting for the microphone: further taps are ignored. */
  const starting = useRef(false)
  const closed = useRef(false)
  /** Fields changed by hand since the capture began: the AI answer leaves them alone. */
  const touched = useRef(new Set<string>())

  useEffect(() => {
    closed.current = false
    return () => {
      closed.current = true
      clearTimeout(timer.current)
      // Closing the form must release the microphone.
      if (recorder.current?.state === 'recording') {
        recorder.current.onstop = null
        recorder.current.stream.getTracks().forEach((track) => track.stop())
        recorder.current.stop()
      }
    }
  }, [])

  // Every change is kept, so a form closed by accident opens again as it was.
  useEffect(() => {
    if (draft !== first.draft || photos !== first.photos) unsaved.set(key, { id: first.id, draft, ai, photos })
  }, [key, first, draft, ai, photos])

  const edit = (patch: Partial<Draft>) => {
    Object.keys(patch).forEach((key) => touched.current.add(key))
    setDraft((d) => ({ ...d, ...patch }))
    // A field corrected by hand no longer counts as filled by the AI.
    setAi((s) => {
      const next = new Set(s)
      for (const key of Object.keys(patch) as (keyof Draft)[]) next.delete(key)
      return next
    })
  }

  const apply = (patch: Partial<Draft>) => {
    // The tea of an edited session stays as it is.
    if (target) {
      delete patch.name
      delete patch.type
    }
    for (const key of touched.current) delete patch[key as keyof Draft]
    setDraft((d) => ({ ...d, ...patch }))
    setAi((s) => new Set([...s, ...(Object.keys(patch) as (keyof Draft)[])]))
  }

  const analyse = (from: Source, file?: Blob) => {
    setSource(from)
    setPhase('thinking')
    setError('')

    if (!serverMode()) {
      timer.current = setTimeout(() => {
        if (from !== 'voice') apply({ ...FROM_PHOTO })
        if (from !== 'photo') apply({ ...FROM_VOICE })
        setPhase('idle')
      }, THINK_MS)
      return
    }

    const data = new FormData()
    data.append('file', file ?? new Blob(), from === 'photo' ? 'photo' : 'record')
    request<DraftDto>('POST', `/api/drafts/${from === 'photo' ? 'photo' : 'voice'}`, data)
      .then((answer) => apply(aiFields(answer)))
      .catch((e) => setError(failureText(e, 'Не получилось разобрать. Попробуй ещё раз или заполни вручную.')))
      .finally(() => setPhase('idle'))
  }

  const prepare = (file: Blob) => {
    setPreparing((n) => n + 1)
    return shrink(file, photoSide()).finally(() => setPreparing((n) => n - 1))
  }

  const pickFile = (from: Source, input: HTMLInputElement) => {
    const file = input.files?.[0]
    // Cleared so the same file can be picked again after a failure.
    input.value = ''
    if (!file) return
    if (serverMode() && file.size > MAX_FILE_BYTES) {
      setError('Файл больше 15 МБ. Выбери другой или сними видео короче.')
      return
    }
    touched.current.clear()
    // The photo of the tea is also kept as the packaging photo, unless that place is taken. The person can remove it.
    if (from === 'photo' && !stored.package) {
      prepare(file)
        .then((jpeg) => setPhotos((p) => (p.package ? p : { ...p, package: jpeg })))
        .catch(() => {
          /* an unreadable picture is not kept, the analysis still runs */
        })
    }
    analyse(from, file)
  }

  /** Records from the microphone: tap, talk, tap again. The sound is sent for transcription and kept nowhere.
   *  Without a microphone the demo simulates a short recording. */
  const record = async () => {
    if (phase === 'recording') {
      if (recorder.current?.state === 'recording') recorder.current.stop()
      return
    }
    if (starting.current) return
    starting.current = true
    touched.current.clear()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // The form was closed while the permission question was open.
      if (closed.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const media = new MediaRecorder(stream)
      const chunks: Blob[] = []
      media.ondataavailable = (e) => chunks.push(e.data)
      media.onstop = () => {
        clearTimeout(timer.current)
        stream.getTracks().forEach((track) => track.stop())
        analyse('voice', new Blob(chunks, { type: media.mimeType }))
      }
      media.start()
      recorder.current = media
      setPhase('recording')
      timer.current = setTimeout(() => media.stop(), MAX_RECORD_MS)
    } catch {
      if (closed.current) return
      recorder.current = undefined
      if (serverMode()) {
        setError('Нет доступа к микрофону.')
        return
      }
      setPhase('recording')
      timer.current = setTimeout(() => analyse('voice'), RECORD_MS)
    } finally {
      starting.current = false
    }
  }

  const save = async () => {
    setSaving(true)
    setError('')
    const fields = {
      name: draft.name.trim(),
      type: draft.type!,
      score: draft.score,
      mood: draft.mood,
      effects: draft.effects,
      place: draft.place ?? 'home',
      time: draft.time ?? timeNow(),
      review: draft.review,
    }
    try {
      if (target) await cupStore.update(target, fields, photos)
      // A draft keeps the time the file was sent to the bot.
      else await cupStore.add(fields, { id: first.id, drankAt: botDraft?.createdAt, draftId: botDraft?.id, photos })
      unsaved.delete(key)
      haptics.success()
      chime()
      // Closed while it was being saved: another form may be open by now.
      if (!closed.current) onDone()
    } catch (e) {
      setError(failureText(e, 'Не сохранилось. Проверь связь и попробуй ещё раз.'))
      setSaving(false)
    }
  }

  const capture = (
    <div className="cap" role="group" aria-label="Заполнить по фото, видео или рассказу">
      {CAPTURE.map((c) =>
        c.id === 'voice' ? (
          <motion.button key={c.id} className={phase === 'recording' ? 'cap-btn cap-voice rec' : 'cap-btn cap-voice'} whileTap={{ scale: 0.94 }} onClick={record} disabled={phase === 'thinking'}>
            <Icon name={c.icon} />
            <span>{phase === 'recording' ? 'Стоп' : c.label}</span>
          </motion.button>
        ) : (
          <motion.label key={c.id} className="cap-btn" whileTap={{ scale: 0.94 }}>
            <input type="file" hidden accept={c.id === 'photo' ? 'image/*' : 'video/*'} capture={c.id === 'photo' ? 'environment' : undefined} disabled={phase !== 'idle'} onChange={(e) => pickFile(c.id, e.target)} />
            <Icon name={c.icon} />
            <span>{c.label}</span>
          </motion.label>
        ),
      )}
    </div>
  )

  return (
    <div className="drink-form">
      <h2 className="sheet-title">{target ? 'Правка чаепития' : 'Что ты пил?'}</h2>
      {restored && (
        <p className="hint-line">
          Здесь то, что не сохранилось в прошлый раз.{' '}
          <button
            className="restart"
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
      {simulated && <p className="hint-line">ИИ ещё не подключён: фото, видео и голос подставят пример, а не твой чай.</p>}

      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.p className="cap-status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <span className="cap-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {phase === 'recording' ? 'Записываю, расскажи про чай' : STATUS[source]}
          </motion.p>
        )}
      </AnimatePresence>

      <section className="field">
        <h3 className="block-title">
          Чай <AiMark on={ai.has('name') || ai.has('type')} />
        </h3>
        <input className="text-input" placeholder="Название" aria-label="Название чая" maxLength={200} disabled={!!target} value={draft.name} onChange={(e) => edit({ name: e.target.value })} />
        <div className="chips-row" role="group" aria-label="Тип чая">
          {TEA_TYPES.map((t) => (
            <button key={t} className="chip tinted pick" aria-pressed={draft.type === t} disabled={!!target} style={{ '--tint': TEA_COLOR[t] } as CSSProperties} onClick={() => edit({ type: t })}>
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="field">
        <h3 className="block-title">
          Оценка <AiMark on={ai.has('score')} />
        </h3>
        <div className="score-row" role="group" aria-label="Оценка из десяти, можно не ставить">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} aria-pressed={draft.score === n} onClick={() => edit({ score: draft.score === n ? null : n })}>
              {n}
            </button>
          ))}
        </div>
        {draft.score !== null && <p className="hint-line">Нажми на оценку ещё раз, чтобы убрать.</p>}
      </section>

      <section className="field">
        <h3 className="block-title">
          Обстоятельства <AiMark on={ai.has('place') || ai.has('time')} />
        </h3>
        <div className="chips-row" role="group" aria-label="Где">
          {PLACES.map(([id, label]) => (
            <button key={id} className="chip pick" aria-pressed={draft.place === id} onClick={() => edit({ place: id })}>
              {label}
            </button>
          ))}
        </div>
        <div className="chips-row" role="group" aria-label="Когда">
          {TIMES.map(([id, label]) => (
            <button key={id} className="chip pick" aria-pressed={draft.time === id} onClick={() => edit({ time: id })}>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="field">
        <h3 className="block-title">
          Настроение <AiMark on={ai.has('mood')} />
        </h3>
        <LevelChips labels={AXES.map((a) => a.label)} colors={AXES.map((a) => a.color)} values={draft.mood} onChange={(i, v) => edit({ mood: draft.mood.map((x, k) => (k === i ? v : x)) })} />
        {draft.mood.some((v) => v > 0) ? <MoodBlock mood={draft.mood} /> : <p className="hint-line">Отметь, что чувствуешь, и появится радар.</p>}
      </section>

      <section className="field">
        <h3 className="block-title">
          Как подействовал <AiMark on={ai.has('effects')} />
        </h3>
        <LevelChips labels={EFFECT_LABELS} values={draft.effects} onChange={(i, v) => edit({ effects: draft.effects.map((x, k) => (k === i ? v : x)) })} />
      </section>

      <section className="field">
        <h3 className="block-title">Фото</h3>
        <PhotoField stored={stored} changes={photos} prepare={prepare} onChange={(kind, file) => setPhotos((p) => ({ ...p, [kind]: file }))} onError={setError} />
      </section>

      <section className="field">
        <h3 className="block-title">
          Отзыв <AiMark on={ai.has('review')} />
        </h3>
        <textarea className="text-input" rows={3} placeholder="Своими словами" aria-label="Отзыв" maxLength={4000} value={draft.review} onChange={(e) => edit({ review: e.target.value })} />
      </section>

      {capture}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <motion.button className="save-btn" whileTap={{ scale: 0.97 }} disabled={!draft.name.trim() || !draft.type || saving || preparing > 0 || phase !== 'idle'} onClick={save}>
        {saving ? 'Сохраняю' : preparing > 0 ? 'Готовлю фото' : target ? 'Сохранить правку' : 'Сохранить'}
      </motion.button>
    </div>
  )
}
