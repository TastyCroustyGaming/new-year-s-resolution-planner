// Cloudflare Turnstile. Supabase checks the token when a guest account is created.
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const TIMEOUT = 60_000

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

let loading: Promise<Turnstile> | null = null

function loadTurnstile() {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    const fail = () => {
      loading = null
      script.remove()
      reject(new Error('Turnstile failed to load'))
    }
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail())
    script.onerror = fail
    document.head.appendChild(script)
  })
  return loading
}

export async function getCaptchaToken(): Promise<string | undefined> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  if (!sitekey) {
    console.warn('[vizion] NEXT_PUBLIC_TURNSTILE_SITE_KEY is missing')
    return undefined
  }
  const turnstile = await loadTurnstile()
  // Stays invisible unless Cloudflare needs the visitor to click.
  const box = document.createElement('div')
  box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60'
  document.body.appendChild(box)
  let widgetId: string | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = (reason: string) => reject(new Error(`Turnstile ${reason}`))
      timer = setTimeout(() => fail('timed out'), TIMEOUT)
      widgetId = turnstile.render(box, {
        sitekey,
        appearance: 'interaction-only',
        callback: resolve,
        'error-callback': (code: string) => fail(`error ${code}`),
      })
    })
  } finally {
    clearTimeout(timer)
    if (widgetId) turnstile.remove(widgetId)
    box.remove()
  }
}
