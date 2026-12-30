import { useEffect, useState, type CSSProperties } from 'react'
import { serverMode } from '../data/api'
import { TEA_COLOR, type TeaAbout, type TeaType } from '../data/cups'
import { useAiSimulated } from '../data/store'
import { Icon } from './Icon'

const THINKING_MS = 700

/** "About the tea" tab: the AI reference about the tea. The demo shows a short loading placeholder first. */
export function AboutTea({ about, type }: { about: TeaAbout; type: TeaType }) {
  const [loading, setLoading] = useState(!serverMode())
  const simulated = useAiSimulated()
  const { origin, brew, notes, text, effect, caffeine } = about

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), THINKING_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="details about" style={{ '--tint': TEA_COLOR[type] } as CSSProperties}>
      <p className="ai-badge">
        <Icon name="spark" />
        {simulated ? 'Справка: тестовый текст' : 'Справка от ИИ'}
      </p>
      {loading ? (
        <div className="about-skeleton" aria-busy="true" aria-label="ИИ собирает справку">
          <i />
          <i />
          <i />
          <i />
        </div>
      ) : (
        <>
          {origin && (
          <section>
            <h3>Откуда</h3>
            <p>{origin}</p>
          </section>
          )}
          {notes.length > 0 && (
          <section>
            <h3>Вкус</h3>
            <ul className="about-notes">
              {notes.map((n) => (
                <li key={n} className="chip tinted">
                  {n}
                </li>
              ))}
            </ul>
          </section>
          )}
          {effect && (
          <section>
            <h3>Эффект</h3>
            <p className="caffeine">
              Кофеин: <b>{caffeine}</b>
            </p>
            <p>{effect}</p>
          </section>
          )}
          {brew && (
          <section>
            <h3>Как заваривать</h3>
            <p>{brew}</p>
          </section>
          )}
          <section>
            <h3>О чае</h3>
            <p>{text}</p>
          </section>
          <small className="ai-note">{simulated ? 'ИИ ещё не подключён, это образец справки.' : 'ИИ может ошибаться.'}</small>
        </>
      )}
    </div>
  )
}
