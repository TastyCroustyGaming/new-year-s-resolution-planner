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
  /** Lets the field be emptied, to go back to the automatic text. */
  allowEmpty?: boolean
}

export function EditableText({ value, onChange, label, className, maxLength = 80, allowEmpty }: EditableTextProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    // Leaving the field untouched saves nothing, so an automatic text stays automatic.
    const next = draft?.trim()
    if (next !== undefined && next !== value && (next || allowEmpty)) onChange(next)
    setDraft(null)
  }

  return (
    <span className="group/edit relative flex w-full items-center gap-2">
      <textarea
        aria-label={label}
        rows={1}
        value={draft ?? value}
        maxLength={maxLength}
        onFocus={() => setDraft(value)}
        onChange={(e) => setDraft(e.target.value.replace(/\s*\n+\s*/g, ' '))}
        onBlur={commit}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault()
            e.currentTarget.blur()
          }
          if (e.key === 'Escape') {
            setDraft(null)
            requestAnimationFrame(() => (e.target as HTMLTextAreaElement).blur())
          }
        }}
        className={cn(
          'block field-sizing-content w-full min-w-0 resize-none overflow-hidden rounded-lg bg-transparent outline-none transition-all duration-300 ease-in-out',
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
