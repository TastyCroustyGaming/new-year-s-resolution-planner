import { cn } from '@/lib/utils'

type GhostButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'outline' | 'fill'
  size?: 'sm' | 'md' | 'lg'
}

export function GhostButton({ variant = 'outline', size = 'md', className, ...props }: GhostButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border border-transparent bg-transparent font-medium text-neutral-900 transition-all duration-300 ease-in-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-30',
        variant === 'outline' && 'hover:border-neutral-300 hover:bg-neutral-50',
        variant === 'fill' && 'hover:bg-neutral-900 hover:text-white',
        size === 'sm' && 'px-3 py-1.5 text-xs',
        size === 'md' && 'px-5 py-2.5 text-sm',
        size === 'lg' && 'px-8 py-4 text-base',
        className,
      )}
      {...props}
    />
  )
}
