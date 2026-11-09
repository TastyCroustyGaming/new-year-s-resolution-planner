'use client'

import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { LANGS, useI18n } from '@/lib/i18n'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className={cn('flex shrink-0 items-center rounded-full border border-neutral-200/80 bg-white/80 p-0.5 backdrop-blur', className)}
    >
      {LANGS.map((l) => {
        const active = lang === l.value
        return (
          <button
            key={l.value}
            type="button"
            lang={l.value}
            aria-pressed={active}
            aria-label={l.name}
            title={l.name}
            onClick={() => setLang(l.value)}
            className={cn(
              'relative rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide transition-colors duration-300 ease-in-out',
              active ? 'text-white' : 'text-neutral-500 hover:text-neutral-900',
            )}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="absolute inset-0 rounded-full bg-neutral-900"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{l.short}</span>
          </button>
        )
      })}
    </div>
  )
}
