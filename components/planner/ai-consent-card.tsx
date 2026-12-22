'use client'

import { useId, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function AiConsentCard({ onAccept, className }: { onAccept: () => void; className?: string }) {
  const { t } = useI18n()
  const [checked, setChecked] = useState(false)
  const id = useId()

  return (
    <div
      role="group"
      aria-labelledby={id}
      className={cn('flex shrink-0 flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-left', className)}
    >
      <p id={id} className="text-sm font-medium text-neutral-900">
        {t('ai.consent.title')}
      </p>
      <p className="text-xs leading-relaxed text-neutral-500">
        {t('ai.consent.text')}{' '}
        <a href="/confidentialite" target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-neutral-900">
          {t('ai.consent.more')}
        </a>
      </p>
      <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-neutral-700">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 size-4 accent-neutral-900" />
        {t('ai.consent.check')}
      </label>
      <button
        type="button"
        onClick={onAccept}
        disabled={!checked}
        className="self-start rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-all duration-300 hover:bg-neutral-700 disabled:opacity-30"
      >
        {t('ai.consent.accept')}
      </button>
    </div>
  )
}
