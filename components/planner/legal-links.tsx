'use client'

import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

// Opened in a new tab so that the plan on screen is not lost.
export function LegalLinks({ className }: { className?: string }) {
  const { t } = useI18n()
  const link = 'underline-offset-4 hover:text-neutral-900 hover:underline'
  return (
    <p className={cn('flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-neutral-400', className)}>
      <a href="/confidentialite" target="_blank" rel="noopener" className={link}>
        {t('legal.privacy')}
      </a>
      <a href="/mentions-legales" target="_blank" rel="noopener" className={link}>
        {t('legal.notice')}
      </a>
    </p>
  )
}
