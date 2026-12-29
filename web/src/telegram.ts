import sdk from '@twa-dev/sdk'

type WebApp = typeof sdk

/** In a Vite build the package wraps its default export twice, this takes the real object. */
export const webApp: WebApp = (sdk as unknown as { default?: WebApp }).default ?? sdk

/** Outside Telegram the SDK answers with made-up values. */
const inTelegram = () => webApp.platform !== undefined && webApp.platform !== 'unknown'

/** Colours of Telegram's own bars, the same as --ground in index.css. */
const GROUND = { light: '#d8e6de', dark: '#14201d' } as const

/** Follows the light or dark theme of Telegram, or of the system outside it. */
export function followTheme() {
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const theme = (inTelegram() ? webApp.colorScheme === 'dark' : system.matches) ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    // Each call may be missing in an old Telegram client, the app works without it.
    for (const paint of [() => webApp.setHeaderColor(GROUND[theme]), () => webApp.setBackgroundColor(GROUND[theme]), () => webApp.setBottomBarColor(GROUND[theme])]) {
      try {
        paint()
      } catch {
        /* an old client */
      }
    }
  }
  apply()
  system.addEventListener('change', apply)
  webApp.onEvent('themeChanged', apply)
}

/** Opens Telegram's own choice of a chat to send a link to. */
export function openShare(link: string, text: string) {
  const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`
  if (inTelegram()) webApp.openTelegramLink(url)
  else window.open(url, '_blank', 'noopener')
}
