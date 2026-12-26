'use client'

import { Globe } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LANGS, useI18n } from '@/lib/i18n'
import { Dropdown } from './dropdown'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div className={cn('shrink-0', className)}>
      <Dropdown
        label={t('lang.label')}
        value={lang}
        options={LANGS.map((l) => ({ value: l.value, label: l.name, lang: l.value }))}
        onChange={setLang}
        icon={<Globe className="size-3.5 text-neutral-400" aria-hidden />}
      />
    </div>
  )
}
