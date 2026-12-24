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

const APP_BACKGROUND = '#1a1410'
// Each call may be missing in an old Telegram client, the app works without it.
for (const setUp of [
  () => webApp.setHeaderColor(APP_BACKGROUND),
  () => webApp.setBackgroundColor(APP_BACKGROUND),
  () => webApp.setBottomBarColor(APP_BACKGROUND),
  // Sheets are closed by swiping down, the same gesture must not close the whole app.
  () => webApp.disableVerticalSwipes(),
]) {
  try {
    setUp()
  } catch {
    /* an old client */
  }
}
