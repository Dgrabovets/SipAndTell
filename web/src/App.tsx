import { MotionConfig } from 'motion/react'
import { Aurora } from './components/Aurora'
import { DrinkButton } from './components/DrinkButton'
import { DrinkSheet } from './components/DrinkSheet'
import { drinkStore } from './data/drinkStore'
import { useAppState } from './data/store'
import { Home } from './screens/Home'
import { VariantsPanel } from './variants/VariantsPanel'
import { VariantsProvider } from './variants/VariantsProvider'

export default function App() {
  const { status } = useAppState()
  return (
    <VariantsProvider>
      <MotionConfig reducedMotion="user">
        <Aurora />
        {import.meta.env.DEV && <VariantsPanel />}
        <main className="app">
          <Home />
        </main>
        {status === 'ready' && <DrinkButton onClick={() => drinkStore.open()} />}
        <DrinkSheet />
      </MotionConfig>
    </VariantsProvider>
  )
}
