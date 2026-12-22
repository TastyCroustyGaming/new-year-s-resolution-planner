import type { Metadata } from 'next'
import { LegalPage, Section } from '@/components/legal/legal-page'
import { LEGAL } from '@/lib/legal'

export const metadata: Metadata = { title: 'Mentions légales — Vizion' }

export default function LegalNoticePage() {
  return (
    <LegalPage title="Mentions légales">
      <Section title="Éditeur">
        <p>
          {LEGAL.name}
          <br />
          {LEGAL.address}
          <br />
          {LEGAL.email}
        </p>
      </Section>
      <Section title="Hébergement">
        <p>Vercel Inc. (États-Unis). Base de données : Supabase (États-Unis).</p>
      </Section>
      <Section title="Contenus générés par une IA">
        <p>
          Les conseils du guide sont produits automatiquement et peuvent être inexacts. Ils ne constituent pas un avis médical,
          juridique ou financier. En cas de détresse, appelez le 143 (La Main Tendue) ou le 147 (jeunes) en Suisse, ou le 112 en
          cas d’urgence.
        </p>
      </Section>
      <Section title="Offre">
        <p>Vizion est gratuit. Aucune offre payante n’est en vente actuellement.</p>
      </Section>
      <div id="english" className="scroll-mt-6 border-t border-neutral-200 pt-10">
        <Section title="Legal notice (English)">
          <p>
            Publisher: {LEGAL.name}, {LEGAL.address}, {LEGAL.email}. Hosting: Vercel Inc. and Supabase (United States). AI advice
            can be wrong and is not medical, legal or financial advice. Vizion is free; nothing is on sale at this time.
          </p>
        </Section>
      </div>
    </LegalPage>
  )
}
