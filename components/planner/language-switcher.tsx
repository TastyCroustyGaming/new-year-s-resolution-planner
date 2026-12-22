'use client'

import { ChevronDown, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LANGS, useI18n, type Lang } from '@/lib/i18n'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div className={cn('relative flex shrink-0 items-center', className)}>
      <Globe className="pointer-events-none absolute left-3 size-3.5 text-neutral-400" aria-hidden />
      <select
        aria-label={t('lang.label')}
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="h-8 cursor-pointer appearance-none rounded-full border border-neutral-200/80 bg-white pl-8 pr-8 text-xs font-medium text-neutral-700 transition-colors duration-300 hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
      >
        {LANGS.map((l) => (
          <option key={l.value} value={l.value} lang={l.value}>
            {l.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-3.5 text-neutral-400" aria-hidden />
    </div>
  )
}
