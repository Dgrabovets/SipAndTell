export interface VariantGroup {
  key: string
  title: string
  options: readonly { id: string; label: string }[]
}

/** Variants of elements that are not decided yet. The first option of a group is the default.
 *  With nothing left to decide the list is empty and the panel is hidden. The choice is visible in CSS as html[data-<key>='<id>']. */
export const VARIANT_GROUPS: readonly VariantGroup[] = [
  { key: 'capture', title: 'Форма «Выпил»: кнопки съёмки', options: [{ id: 'tiles', label: 'Три плитки сверху' }, { id: 'dock', label: 'Панель внизу, видна при прокрутке' }, { id: 'hero', label: 'Большой микрофон, остальное мелко' }] },
  { key: 'photos', title: 'Детали: фото чаепития', options: [{ id: 'pair', label: 'Два рядом' }, { id: 'wide', label: 'Во всю ширину, друг под другом' }] },
  { key: 'progress', title: 'Графики: прогресс', options: [{ id: 'levels', label: 'Уровень по числу разных чаёв' }, { id: 'types', label: 'Коллекция видов чая' }] },
]

export type VariantKey = string
export type Variants = Record<VariantKey, string>

export const DEFAULT_VARIANTS: Variants = Object.fromEntries(VARIANT_GROUPS.map((g) => [g.key, g.options[0].id]))
