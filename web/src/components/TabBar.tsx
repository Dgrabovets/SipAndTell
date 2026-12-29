import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Icon, type IconName } from './Icon'

export type Tab = 'diary' | 'teas' | 'friends' | 'summary'

const LEFT: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'diary', label: 'Дневник', icon: 'diary' },
  { id: 'teas', label: 'Чаи', icon: 'tea' },
]
const RIGHT: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'friends', label: 'Друзья', icon: 'friends' },
  { id: 'summary', label: 'Итоги', icon: 'chart' },
]

/** Bottom bar under the thumb: four sections and the main action between them. */
export function TabBar({ active, onChange, onAdd }: { active: Tab; onChange: (tab: Tab) => void; onAdd: () => void }) {
  const place = [...LEFT, ...RIGHT].findIndex((t) => t.id === active)
  const item = ({ id, label, icon }: (typeof LEFT)[number]) => (
    <button key={id} className="tab" aria-current={active === id ? 'page' : undefined} onClick={() => onChange(id)}>
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  )

  return (
    <nav className="tabbar" aria-label="Разделы" style={{ '--place': place, '--past-add': place < LEFT.length ? 0 : 1 } as CSSProperties}>
      <i className="tab-mark" aria-hidden />
      {LEFT.map(item)}
      <motion.button className="tab-add" aria-label="Записать чай" whileTap={{ scale: 0.92 }} onClick={onAdd}>
        <Icon name="plus" size={28} />
      </motion.button>
      {RIGHT.map(item)}
    </nav>
  )
}
