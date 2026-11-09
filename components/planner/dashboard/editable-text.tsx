'use client'

import { useState } from 'react'
import { PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'

type EditableTextProps = {
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
  maxLength?: number
}

export function EditableText({ value, onChange, label, className, maxLength = 80 }: EditableTextProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    if (draft !== null && draft.trim()) onChange(draft.trim())
    setDraft(null)
  }

  return (
    <span className="group/edit relative flex w-full items-center gap-2">
      <input
        aria-label={label}
        value={draft ?? value}
        maxLength={maxLength}
        onFocus={() => setDraft(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) e.currentTarget.blur()
          if (e.key === 'Escape') {
            setDraft(null)
            requestAnimationFrame(() => (e.target as HTMLInputElement).blur())
          }
        }}
        className={cn(
          'w-full min-w-0 rounded-lg bg-transparent outline-none transition-all duration-300 ease-in-out',
          'hover:bg-neutral-900/[0.03] focus:bg-white/70 focus:ring-2 focus:ring-neutral-900/10',
          className,
        )}
      />
      <PenLine
        className="pointer-events-none size-3.5 shrink-0 text-neutral-300 opacity-0 transition-opacity duration-300 group-hover/edit:opacity-100"
        aria-hidden
      />
    </span>
  )
}
