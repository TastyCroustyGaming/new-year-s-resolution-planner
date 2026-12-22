import type { CSSProperties } from 'react'

export type BackgroundChoice =
  | { kind: 'plain' }
  | { kind: 'paper' }
  | { kind: 'dawn' }
  | { kind: 'custom'; url: string }

export const BACKGROUND_PRESETS: { kind: 'plain' | 'paper' | 'dawn'; label: string; style: CSSProperties }[] = [
  { kind: 'plain', label: 'Uni', style: { backgroundColor: 'var(--color-canvas)' } },
  { kind: 'paper', label: 'Papier', style: { backgroundImage: 'url(/wallpapers/paper.png)' } },
  {
    kind: 'dawn',
    label: 'Aube',
    style: {
      backgroundImage:
        'radial-gradient(at 15% 10%, var(--color-lavender) 0px, transparent 50%), radial-gradient(at 85% 0%, var(--color-blush) 0px, transparent 45%), radial-gradient(at 70% 90%, var(--color-sage) 0px, transparent 50%)',
    },
  },
]

export function backgroundStyle(choice: BackgroundChoice): CSSProperties {
  if (choice.kind === 'custom') return { backgroundImage: `url(${choice.url})` }
  return BACKGROUND_PRESETS.find((p) => p.kind === choice.kind)?.style ?? {}
}
