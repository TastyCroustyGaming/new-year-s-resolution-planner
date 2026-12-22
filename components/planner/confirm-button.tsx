'use client'

import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type ConfirmButtonProps = {
  label: string
  confirmLabel?: string
  onConfirm: () => void
  icon?: React.ReactNode
  /** Shows only the icon until the first click. */
  iconOnly?: boolean
  disabled?: boolean
  className?: string
}

// Deleting takes two clicks: the first one only asks.
export function ConfirmButton({ label, confirmLabel, onConfirm, icon, iconOnly, disabled, className }: ConfirmButtonProps) {
  const { t } = useI18n()
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const timer = setTimeout(() => setArmed(false), 5000)
    return () => clearTimeout(timer)
  }, [armed])

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={iconOnly && !armed ? label : undefined}
      title={iconOnly && !armed ? label : undefined}
      onClick={() => {
        if (!armed) return setArmed(true)
        setArmed(false)
        onConfirm()
      }}
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-300 disabled:opacity-40',
        armed ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900',
        className,
      )}
    >
      {icon}
      <span aria-live="polite">{armed ? (confirmLabel ?? t('delete.confirm')) : iconOnly ? null : label}</span>
    </button>
  )
}
