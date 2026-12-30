import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { PLACE_LABELS, TIME_LABELS, type Cup } from '../data/cups'
import { PHOTO_LABELS } from '../data/photos'
import { cupStore } from '../data/store'
import { AboutTea } from './AboutTea'
import { Actions } from './Actions'
import { EffectTab } from './Effects'
import { Friends } from './Friends'
import { Icon } from './Icon'
import { MoodBlock } from './mood/MoodBlock'
import { PhotoImage } from './PhotoImage'
import { Smooth } from './Smooth'


export interface CupActions {
  onAgain: () => void
  onEdit: () => void
  onDelete: () => void
}

const REVIEW_PREVIEW = 90
const SWIPE_PX = 60

const MINE = { id: 'mine', label: 'Моё чаепитие', icon: 'book' }
const EFFECT = { id: 'effect', label: 'Эффект', icon: 'pulse' }
const ABOUT = { id: 'about', label: 'О чае', icon: 'spark' }

/** First tab: mood radar, circumstance icons, short review, friends, actions. */
function MyCup({ cup, actions }: { cup: Cup; actions: CupActions }) {
  const [full, setFull] = useState(false)
  const long = cup.review.length > REVIEW_PREVIEW
  const circumstances = [
    { icon: cup.place, label: PLACE_LABELS[cup.place] },
    { icon: cup.time, label: TIME_LABELS[cup.time] },
  ]

  return (
    <div className="details">
      {cup.mood.some((v) => v > 0) && <MoodBlock key={cup.id} mood={cup.mood} />}

      <ul className="circ-row" aria-label="Обстоятельства">
        {circumstances.map((item) => (
          <li key={item.label}>
            <Icon name={item.icon} />
            {item.label}
          </li>
        ))}
      </ul>

      {cup.review && (
        <blockquote className="review">
          <p className={full ? '' : 'clamp'}>{cup.review}</p>
          {long && (
            <button className={full ? 'more-chip open' : 'more-chip'} aria-expanded={full} onClick={() => setFull(!full)}>
              {full ? 'Свернуть' : 'Читать целиком'}
              <Icon name="chevron" />
            </button>
          )}
        </blockquote>
      )}

      {!!cup.photos?.length && (
        <ul className="photo-strip">
          {cup.photos.map((kind) => (
            <li key={`${cup.id}-${kind}`}>
              <PhotoImage load={() => cupStore.photo(cup.id, kind)} alt={PHOTO_LABELS[kind]} />
              <small>{PHOTO_LABELS[kind]}</small>
            </li>
          ))}
        </ul>
      )}

      <Friends cup={cup} />
      <Actions cup={cup} onAgain={actions.onAgain} onEdit={actions.onEdit} onDelete={actions.onDelete} />
    </div>
  )
}

/** Tab switcher: text with an underline in the tea colour that moves between tabs. */
function TabBar({ tabs, tab, onTab }: { tabs: (typeof MINE)[]; tab: number; onTab: (i: number) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t, i) => (
        <button key={t.id} role="tab" aria-selected={tab === i} onClick={() => onTab(i)}>
          {tab === i && <motion.span className="tab-mark" layoutId="tab-mark" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />}
          <Icon name={t.icon} />
          {t.label}
        </button>
      ))}
    </div>
  )
}

/** Session details in tabs: "My session", "Effect" and "About the tea" (AI reference).
 *  Content slides towards the chosen tab, height changes smoothly, tabs switch by tap and horizontal swipe. */
export function CupDetails({ cup, actions }: { cup: Cup; actions: CupActions }) {
  const tabs = [MINE, EFFECT, ABOUT]
  const [[picked, dir], setTab] = useState([0, 1])
  const tab = Math.min(picked, tabs.length - 1)
  const top = useRef<HTMLDivElement>(null)
  const go = (next: number) => {
    if (next === tab) return
    setTab([next, next > tab ? 1 : -1])
    // A new tab is read from its beginning, not from where the previous one was scrolled to.
    top.current?.closest('.sheet-body')?.scrollTo({ top: 0 })
  }

  return (
    <div ref={top}>
      <TabBar tabs={tabs} tab={tab} onTab={go} />
      <Smooth>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={`${cup.id}-${tabs[tab].id}`}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 36, opacity: 0 }),
              show: { x: 0, opacity: 1 },
              leave: (d: number) => ({ x: d * -36, opacity: 0 }),
            }}
            initial="enter"
            animate="show"
            exit="leave"
            transition={{ duration: 0.2, ease: 'easeOut' }}
            drag="x"
            dragSnapToOrigin
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -SWIPE_PX) go(Math.min(tab + 1, tabs.length - 1))
              if (info.offset.x > SWIPE_PX) go(Math.max(tab - 1, 0))
            }}
          >
            {tabs[tab].id === 'mine' && <MyCup cup={cup} actions={actions} />}
            {tabs[tab].id === 'effect' && <EffectTab cup={cup} />}
            {tabs[tab].id === 'about' && <AboutTea about={cup.about} type={cup.type} />}
          </motion.div>
        </AnimatePresence>
      </Smooth>
    </div>
  )
}
