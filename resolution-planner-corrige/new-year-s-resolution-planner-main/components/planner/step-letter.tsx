'use client'

import { Sparkles } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { GhostButton } from './ghost-button'

type StepLetterProps = {
  letter: string
  onChange: (letter: string) => void
  onContinue: () => void
}

export function StepLetter({ letter, onChange, onContinue }: StepLetterProps) {
  const { t } = useI18n()
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center">
      <header className="text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">{t('letter.eyebrow')}</p>
        <h2 className="mt-4 text-balance font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">
          {t('letter.title')}
        </h2>
        <p className="mt-4 text-sm text-neutral-400">{t('letter.hint')}</p>
      </header>

      <label htmlFor="letter" className="sr-only">
        {t('letter.label')}
      </label>
      <textarea
        id="letter"
        value={letter}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        maxLength={1200}
        placeholder={t('letter.placeholder')}
        className="mt-12 w-full resize-none border-0 border-b border-neutral-200 bg-transparent pb-6 font-serif text-2xl leading-relaxed text-neutral-900 transition-colors duration-300 ease-in-out placeholder:text-neutral-300 focus:border-neutral-900 focus:outline-none"
      />
      <p className="mt-3 self-end text-xs tabular-nums text-neutral-300">{letter.length} / 1200</p>

      <GhostButton variant="fill" size="lg" onClick={onContinue} className="mt-12">
        {t('letter.cta')}
        <Sparkles className="size-4" aria-hidden />
      </GhostButton>
    </section>
  )
}
