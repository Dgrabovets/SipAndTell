import sdk from '@twa-dev/sdk'

type WebApp = typeof sdk

/** In a Vite build the package wraps its default export twice, this takes the real object. */
export const webApp: WebApp = (sdk as unknown as { default?: WebApp }).default ?? sdk
