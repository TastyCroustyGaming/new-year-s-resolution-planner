import { LEGAL } from '@/lib/legal'

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-10 px-6 py-12 text-sm leading-relaxed text-neutral-600">
      <header className="flex flex-col gap-4">
        <a href="/" className="w-fit font-serif text-xl tracking-tight text-neutral-950">
          Vizion<span className="text-neutral-300">.</span>
        </a>
        <h1 className="text-balance font-serif text-4xl leading-tight tracking-tight text-neutral-950">{title}</h1>
        <p className="text-xs text-neutral-400">
          Dernière mise à jour / Last updated: {LEGAL.updated} · <a href="#english" className="underline">English</a>
        </p>
      </header>
      {children}
    </main>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-serif text-2xl tracking-tight text-neutral-950">{title}</h2>
      {children}
    </section>
  )
}

export function List({ children }: { children: React.ReactNode }) {
  return <ul className="flex list-disc flex-col gap-1.5 pl-5">{children}</ul>
}
