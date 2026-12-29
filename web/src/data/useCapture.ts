import { useEffect, useRef, useState } from 'react'
import { failureText, request, serverMode, type DraftDto } from './api'

export type Source = 'photo' | 'video' | 'voice'
export type Phase = 'idle' | 'recording' | 'thinking'

/** Without a server the AI answer is simulated: a photo gives the tea, a story gives the rest. */
const EMPTY_ANSWER: DraftDto = { teaName: null, teaType: null, score: null, place: null, time: null, mood: null, effects: null, review: null }
const TEA_ANSWER: Partial<DraftDto> = { teaName: 'Да Хун Пао', teaType: 'Oolong' }
const STORY_ANSWER: Partial<DraftDto> = {
  score: 9,
  place: 'Home',
  time: 'Evening',
  mood: [0.1, 0.25, 0.3, 0.85, 0, 0.35, 0, 0],
  effects: [0.4, 0.5, 0.9, 0.6, 0.1, 0.7, 0.1],
  review: 'Тёплый, с минеральной ноткой. Заварил шесть раз, к концу почти сладкий.',
}

const RECORD_MS = 2400
/** Longest voice story: the recording stops by itself. */
const MAX_RECORD_MS = 90_000
const THINK_MS = 1300
/** The server accepts files up to 15 MB, the margin is for the upload wrapper. */
const MAX_FILE_BYTES = 14_900_000

interface Options {
  /** A new file or story begins: fields changed by hand from now on win over the answer. */
  onStart: () => void
  onAnswer: (answer: DraftDto) => void
  onError: (text: string) => void
}

/** Takes a photo, a video or a voice story and asks the AI what is in it. The microphone is released when the form closes. */
export function useCapture({ onStart, onAnswer, onError }: Options) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [source, setSource] = useState<Source>('photo')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const recorder = useRef<MediaRecorder>(undefined)
  /** Waiting for the microphone: further taps are ignored. */
  const starting = useRef(false)
  const closed = useRef(false)

  useEffect(() => {
    closed.current = false
    return () => {
      closed.current = true
      clearTimeout(timer.current)
      if (recorder.current?.state === 'recording') {
        recorder.current.onstop = null
        recorder.current.stream.getTracks().forEach((track) => track.stop())
        recorder.current.stop()
      }
    }
  }, [])

  const analyse = (from: Source, file?: Blob) => {
    setSource(from)
    setPhase('thinking')
    onError('')

    if (!serverMode()) {
      timer.current = setTimeout(() => {
        onAnswer({ ...EMPTY_ANSWER, ...(from !== 'voice' && TEA_ANSWER), ...(from !== 'photo' && STORY_ANSWER) })
        setPhase('idle')
      }, THINK_MS)
      return
    }

    const data = new FormData()
    data.append('file', file ?? new Blob(), from === 'photo' ? 'photo' : 'record')
    request<DraftDto>('POST', `/api/drafts/${from === 'photo' ? 'photo' : 'voice'}`, data)
      .then(onAnswer)
      .catch((e) => onError(failureText(e, 'Не получилось разобрать. Попробуй ещё раз или заполни сам.')))
      .finally(() => setPhase('idle'))
  }

  /** Takes the picked file out of the input. Returns it when it was accepted. */
  const pick = (from: Source, input: HTMLInputElement): File | undefined => {
    const file = input.files?.[0]
    // Cleared so the same file can be picked again after a failure.
    input.value = ''
    if (!file) return
    if (serverMode() && file.size > MAX_FILE_BYTES) {
      onError('Файл больше 15 МБ. Выбери другой или сними видео короче.')
      return
    }
    onStart()
    analyse(from, file)
    return file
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
    onStart()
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
        onError('Нет доступа к микрофону.')
        return
      }
      setPhase('recording')
      timer.current = setTimeout(() => analyse('voice'), RECORD_MS)
    } finally {
      starting.current = false
    }
  }

  return { phase, source, pick, record, closed }
}
