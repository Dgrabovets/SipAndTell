import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/commissioner/flar.css'
import './icons/icons.css'
import './index.css'
import App from './App.tsx'
import { followTheme, webApp } from './telegram'

followTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

webApp.ready()
webApp.expand()
try {
  // Sheets are closed by swiping down, the same gesture must not close the whole app.
  webApp.disableVerticalSwipes()
} catch {
  /* an old client */
}
