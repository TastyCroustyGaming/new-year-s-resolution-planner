'use client'

import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

const paintBrowserBar = (dark: boolean) =>
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101013' : '#ffffff')

export function ThemeToggle() {
  const { t } = useI18n()

  useEffect(() => {
    paintBrowserBar(document.documentElement.classList.contains('dark'))
  }, [])

  function toggle() {
    const root = document.documentElement
    const dark = !root.classList.contains('dark')
    root.classList.toggle('dark', dark)
    root.classList.toggle('light', !dark)
    paintBrowserBar(dark)
    try {
      localStorage.setItem('vizion:theme', dark ? 'dark' : 'light')
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('theme.toggle')}
      title={t('theme.toggle')}
      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-500 transition-colors duration-300 hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
    >
      <Moon className="size-3.5 dark:hidden" aria-hidden />
      <Sun className="hidden size-3.5 dark:block" aria-hidden />
    </button>
  )
}
