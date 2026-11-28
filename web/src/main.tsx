import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/jost'
import '@fontsource-variable/manrope'
import './index.css'
import App from './App.tsx'
import { webApp } from './telegram'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Outside Telegram the SDK does nothing and the app's own tokens stay on screen.
webApp.ready()
webApp.expand()
