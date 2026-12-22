// Cloudflare Turnstile. Supabase checks the token when a guest account is created.
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const TIMEOUT = 5 * 60_000
const MAX_ATTEMPTS = 3

const COPY: Record<string, [title: string, later: string]> = {
  fr: ['Une petite vérification pour enregistrer tes résolutions.', 'Plus tard'],
  en: ['A quick check to save your resolutions.', 'Later'],
  de: ['Eine kurze Prüfung, um deine Vorsätze zu speichern.', 'Später'],
  it: ['Una breve verifica per salvare i tuoi propositi.', 'Più tardi'],
  es: ['Una breve comprobación para guardar tus propósitos.', 'Más tarde'],
}

// The card stays off screen unless Cloudflare asks the visitor to click.
function createCard(onLater: () => void) {
  const [title, later] = COPY[document.documentElement.lang] ?? COPY.fr
  const card = document.createElement('div')
  card.setAttribute('role', 'dialog')
  card.setAttribute('aria-label', title)
  card.className =
    'fixed bottom-4 left-1/2 z-60 flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 flex-col items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-center shadow-2xl shadow-black/20 opacity-0 pointer-events-none'
  const text = document.createElement('p')
  text.className = 'text-sm text-neutral-700'
  text.textContent = title
  const box = document.createElement('div')
  box.className = 'w-full'
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'text-xs text-neutral-500 underline underline-offset-4 hover:text-neutral-950'
  button.textContent = later
  button.onclick = onLater
  card.append(text, box, button)
  document.body.appendChild(card)
  return { card, box, show: () => card.classList.remove('opacity-0', 'pointer-events-none') }
}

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
  let widgetId: string | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let cancel: (reason: Error) => void = () => {}
  let attempts = 0
  const { card, box, show } = createCard(() => cancel(new Error('Turnstile postponed')))
  try {
    return await new Promise<string>((resolve, reject) => {
      cancel = reject
      const fail = (reason: string) => reject(new Error(`Turnstile ${reason}`))
      timer = setTimeout(() => fail('timed out'), TIMEOUT)
      widgetId = turnstile.render(box, {
        sitekey,
        appearance: 'interaction-only',
        size: 'flexible',
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        language: document.documentElement.lang || 'auto',
        'before-interactive-callback': show,
        callback: resolve,
        'retry-interval': 3000,
        'error-callback': (code: string) => {
          // 300* and 600* are passing challenge failures: Turnstile retries them by itself.
          if (!/^[36]00/.test(code) || ++attempts >= MAX_ATTEMPTS) fail(`error ${code}`)
          return true
        },
      })
    })
  } finally {
    clearTimeout(timer)
    if (widgetId) turnstile.remove(widgetId)
    card.remove()
  }
}
