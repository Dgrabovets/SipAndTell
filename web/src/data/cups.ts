import type { PhotoKind } from './photos'
import type { Mood } from './moods'

export type TeaType = 'Улун' | 'Зелёный' | 'Пуэр' | 'Чёрный' | 'Белый'
export type Place = 'home' | 'work' | 'friends' | 'road'
export type Daytime = 'morning' | 'day' | 'evening'

export const PLACE_LABELS: Record<Place, string> = { home: 'Дома', work: 'На работе', friends: 'С друзьями', road: 'В дороге' }
export const TIME_LABELS: Record<Daytime, string> = { morning: 'Утро', day: 'День', evening: 'Вечер' }

export interface Friend {
  /** Telegram identifier, only for friends from the server. */
  id?: number
  name: string
  score: number
  /** Friend colour: their mark on the scale and in the list. */
  color: string
}

/** Reference text about a tea. The sample data is written by hand, real text comes from the server. */
export interface TeaAbout {
  origin: string
  brew: string
  notes: string[]
  text: string
  /** How the tea feels, without medical claims. */
  effect: string
  caffeine: string
}

/** Tea effect: seven axes (energised, calmed, warmed, focused, made sleepy, lifted the mood, made nervous),
 *  each person has a strength from 0 to 1 on every axis. */
export const EFFECTS_COUNT = 7

/** Names of the seven axes in the order of the session data, in the past tense as in a diary. */
export const EFFECT_LABELS = ['Взбодрил', 'Успокоил', 'Согрел', 'Собрал мысли', 'Разморило', 'Поднял настроение', 'Взвинтил']

export interface Cup {
  /** Which photos the session has, the files are loaded when shown. */
  photos?: PhotoKind[]
  id: string
  name: string
  type: TeaType
  /** null when the person did not rate the tea. */
  score: number | null
  /** Strength of the eight moods, in the order of data/moods.ts. */
  mood: Mood
  place: Place
  time: Daytime
  review: string
  friends: Friend[]
  date: Date
  about: TeaAbout
  /** How the tea felt: person name to the strength of the seven effects, in the order of EFFECT_LABELS. "Ты" is the user. */
  effects: Record<string, number[]>
}

/** Colour of the dot next to a tea type. The type label is always there, the colour is only a hint. */
export const TEA_COLOR: Record<TeaType, string> = {
  Улун: 'var(--tea-oolong)',
  Зелёный: 'var(--tea-green)',
  Пуэр: 'var(--tea-puer)',
  Чёрный: 'var(--tea-black)',
  Белый: 'var(--tea-white)',
}

/** The user's own colour on scales and lists. */
export const YOU_COLOR = 'var(--primary)'

const FRIEND_COLOR = { Аня: '#6fb7e0', Макс: '#b58be6', Лёва: '#e68ba6' }

const friend = (name: keyof typeof FRIEND_COLOR, score: number): Friend => ({ name, score, color: FRIEND_COLOR[name] })

/** Noon n days ago: sample data always looks recent. */
const ago = (n: number) => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d
}

/** Bright tea type colours for charts: they must be told apart at a glance on a dark background. */
export const TEA_CHART: Record<TeaType, string> = {
  Улун: '#f2a33a',
  Зелёный: '#7ed957',
  Пуэр: '#d4623f',
  Чёрный: '#ff5a8a',
  Белый: '#efe3b8',
}

/** When two teas of one type are compared, the second one gets turquoise. */
export const SAME_TYPE = '#3fe0cf'

/** Sample data for the demo. Mood: energetic, joyful, curious, cosy, tired, sad, irritated, anxious. */
export const CUPS: Cup[] = [
  { id: '1', name: 'Да Хун Пао', type: 'Улун', score: 9, mood: [0.1, 0.25, 0.3, 0.85, 0, 0.35, 0, 0], place: 'home', time: 'evening', review: 'Тёплый, с минеральной ноткой. Заварил шесть раз и каждый раз он раскрывался по-новому. К концу почти сладкий.', friends: [friend('Аня', 8), friend('Макс', 9)], date: ago(0), about: { origin: 'Горы Уишань, провинция Фуцзянь, Китай', brew: '95–100 °C, 5–7 г на 100 мл, первые проливы по 10–20 секунд', notes: ['минеральность', 'обжарка', 'сухофрукты'], text: 'Скальный улун сильной обжарки, один из самых известных китайских чаёв. Выдерживает много проливов, к концу вкус смягчается и становится слаще.', effect: 'Согревает и собирает: бодрит мягко, без резкого подъёма. Хорошо идёт после еды и на неспешный вечер.', caffeine: 'средний' }, effects: { Ты: [0.4, 0.5, 0.9, 0.6, 0.1, 0.7, 0.1], Аня: [0.3, 0.6, 0.8, 0.5, 0.2, 0.6, 0.1], Макс: [0.5, 0.4, 0.9, 0.7, 0.1, 0.7, 0.1] } },
  { id: '2', name: 'Сенча Фукуджу', type: 'Зелёный', score: 7, mood: [0.9, 0.5, 0.2, 0.1, 0, 0, 0, 0.2], place: 'work', time: 'morning', review: 'Свежий, но к третьей заварке пресный.', friends: [friend('Аня', 6), friend('Лёва', 7)], date: ago(0), about: { origin: 'Япония', brew: '70–80 °C, около минуты, 2–3 пролива', notes: ['свежая трава', 'лёгкая сладость', 'травяная горчинка'], text: 'Японский зелёный чай паровой обработки. От кипятка он горчит, поэтому воду лучше остудить. После третьей заварки заметно теряет насыщенность.', effect: 'Освежает и проясняет голову, подходит для работы с утра. Бодрит быстро, но ненадолго.', caffeine: 'средний' }, effects: { Ты: [0.8, 0.2, 0.1, 0.8, 0, 0.6, 0.2], Аня: [0.7, 0.3, 0.1, 0.6, 0, 0.5, 0.2], Лёва: [0.9, 0.1, 0.2, 0.8, 0, 0.7, 0.1] } },
  { id: '3', name: 'Шу Пуэр 2018', type: 'Пуэр', score: 8, mood: [0, 0.2, 0.3, 0.6, 0.1, 0.75, 0, 0], place: 'friends', time: 'evening', review: 'Земляной и густой. Друзьям понравился, спорили, на что похож запах.', friends: [friend('Макс', 8), friend('Лёва', 9), friend('Аня', 7)], date: ago(1), about: { origin: 'Юньнань, Китай', brew: '95–100 °C, 5 г на 100 мл, листья перед первой заваркой лучше промыть', notes: ['земля', 'древесина', 'тёмный шоколад'], text: 'Выдержанный пуэр ускоренной ферментации. Даёт густой тёмный настой и подходит для длинных чаепитий. Год на упаковке говорит о производстве, а не о качестве.', effect: 'Тёплый и тяжёлый, скорее успокаивает, чем бодрит. Подходит после плотной еды и на вечер.', caffeine: 'ниже среднего' }, effects: { Ты: [0.3, 0.6, 0.8, 0.2, 0.6, 0.6, 0], Макс: [0.3, 0.6, 0.9, 0.3, 0.4, 0.5, 0.1], Лёва: [0.1, 0.8, 0.8, 0.2, 0.6, 0.7, 0], Аня: [0.2, 0.7, 0.7, 0.4, 0.5, 0.6, 0] } },
  { id: '4', name: 'Цимэнь Хун Ча', type: 'Чёрный', score: 6, mood: [0, 0, 0, 0.1, 0.8, 0.4, 0.15, 0.2], place: 'road', time: 'day', review: 'Мягкий, без горечи, но простоват.', friends: [friend('Аня', 7)], date: ago(1), about: { origin: 'Уезд Цимэнь, провинция Аньхой, Китай', brew: '90–95 °C, 2–3 минуты, 2–3 пролива', notes: ['сухофрукты', 'какао', 'мягкая сладость'], text: 'Классический китайский чёрный чай. Мягкий и без резкой горечи, подходит на каждый день. Фруктовый оттенок лучше раскрывается в воде чуть ниже кипения.', effect: 'Мягко бодрит, хорошо сочетается с молоком и сладким. Подходит вместо кофе в первой половине дня.', caffeine: 'средний' }, effects: { Ты: [0.5, 0.4, 0.5, 0.4, 0.2, 0.5, 0.1], Аня: [0.6, 0.3, 0.5, 0.5, 0.1, 0.6, 0.1] } },
  { id: '5', name: 'Бай Му Дань', type: 'Белый', score: 8, mood: [0.2, 0.4, 0.3, 0.7, 0, 0, 0, 0], place: 'home', time: 'day', review: 'Цветочный, лёгкий. Хорош холодным.', friends: [friend('Лёва', 8), friend('Макс', 7)], date: ago(1), about: { origin: 'Фуцзянь, Китай', brew: '85–90 °C, 2–3 минуты, подходит для холодного настаивания', notes: ['цветы', 'сено', 'лёгкая сладость'], text: 'Белый чай из почек и молодых листьев. Обработки минимум, поэтому вкус тонкий. Хорошо получается при настаивании в холодильнике.', effect: 'Спокойный и лёгкий, расслабляет без сонливости. Подходит для вечера.', caffeine: 'ниже среднего' }, effects: { Ты: [0.2, 0.8, 0.3, 0.4, 0.3, 0.6, 0], Лёва: [0.2, 0.7, 0.2, 0.5, 0.3, 0.5, 0], Макс: [0.1, 0.8, 0.3, 0.3, 0.4, 0.6, 0] } },
  { id: '6', name: 'Лао Бань Чжан', type: 'Пуэр', score: 5, mood: [0.1, 0, 0, 0, 0.3, 0, 0.8, 0.5], place: 'work', time: 'day', review: 'Заварил в спешке, получилось горько. День был такой же.', friends: [friend('Макс', 9)], date: ago(5), about: { origin: 'Деревня Лаобаньчжан, Юньнань, Китай', brew: '95 °C, 5 г на 100 мл, короткие проливы', notes: ['горечь', 'сладкое послевкусие', 'сила'], text: 'Известный пуэр с крепким вкусом и заметной горечью, которая переходит в сладкое послевкусие. Плохо прощает спешку и долгое настаивание.', effect: 'Крепкий и насыщенный: бодрит заметно и может ударить на пустой желудок. Лучше пить после еды.', caffeine: 'высокий' }, effects: { Ты: [0.7, 0.1, 0.4, 0.5, 0, 0.4, 0.5], Макс: [0.9, 0.1, 0.5, 0.6, 0, 0.5, 0.6] } },
  { id: '7', name: 'Те Гуань Инь', type: 'Улун', score: 7, mood: [0.3, 0.3, 0.6, 0.3, 0.1, 0, 0, 0], place: 'home', time: 'morning', review: 'Цветочный, с долгим послевкусием.', friends: [friend('Аня', 8)], date: ago(8), about: { origin: 'Аньси, провинция Фуцзянь, Китай', brew: '90–95 °C, 1–2 минуты, 5–7 проливов', notes: ['орхидея', 'свежесть', 'долгое послевкусие'], text: 'Улун, скрученный в шарики, которые раскрываются по мере проливов. Светлые варианты цветочные, тёмные ближе к обжарке.', effect: 'Освежает и собирает внимание, подъём спокойный. Подходит на день.', caffeine: 'средний' }, effects: { Ты: [0.5, 0.5, 0.3, 0.7, 0.1, 0.6, 0.1], Аня: [0.6, 0.4, 0.3, 0.8, 0, 0.7, 0.1] } },
  { id: '8', name: 'Дянь Хун', type: 'Чёрный', score: 8, mood: [0.5, 0.6, 0.2, 0.5, 0, 0, 0, 0], place: 'friends', time: 'evening', review: 'Медовый, с карамельной нотой. Пили вчетвером.', friends: [friend('Макс', 8), friend('Лёва', 9)], date: ago(21), about: { origin: 'Юньнань, Китай', brew: '90–95 °C, 2–3 минуты, 2–3 пролива', notes: ['мёд', 'карамель', 'сладкий картофель'], text: 'Юньнаньский чёрный чай с золотистыми почками. Отличается медовой сладостью и мягкой терпкостью.', effect: 'Согревает и бодрит мягко, сладкий вкус успокаивает. Подходит на утро и день.', caffeine: 'средний' }, effects: { Ты: [0.6, 0.4, 0.7, 0.4, 0.1, 0.7, 0.1], Макс: [0.7, 0.3, 0.8, 0.5, 0.1, 0.7, 0.1], Лёва: [0.6, 0.4, 0.7, 0.5, 0.2, 0.6, 0.1] } },
]
