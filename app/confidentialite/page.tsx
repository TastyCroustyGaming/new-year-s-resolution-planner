import type { Metadata } from 'next'
import { AnalyticsOptOut } from '@/components/legal/analytics-opt-out'
import { LegalPage, List, Section } from '@/components/legal/legal-page'
import { LEGAL } from '@/lib/legal'

export const metadata: Metadata = { title: 'Confidentialité — Vizion' }

export default function PrivacyPage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <Section title="Nous contacter">
        <p>
          Pour toute question sur vos données : {LEGAL.email}.
        </p>
      </Section>

      <Section title="Quelles données, et pourquoi">
        <List>
          <li>
            <strong>Votre plan</strong> : résolutions, objectifs, notes, points de suivi, lettres à vous-même et réglages. Pour
            faire fonctionner le service que vous demandez.
          </li>
          <li>
            <strong>Votre compte</strong> : avec Google, votre adresse e-mail, votre nom et votre photo de profil. Sans compte,
            un identifiant invité anonyme permet de garder votre plan.
          </li>
          <li>
            <strong>Usage de l’IA</strong> : le nombre de demandes, pour appliquer les limites de chaque offre et éviter les
            abus.
          </li>
          <li>
            <strong>Rappel par e-mail</strong> : seulement si vous l’activez. À la fréquence choisie, votre adresse e-mail, les titres de
            vos résolutions en cours et leur suivi sont transmis à Brevo pour composer et envoyer le message. Vous l’arrêtez dans
            les paramètres ou par le lien présent dans chaque e-mail.
          </li>
          <li>
            <strong>Premium</strong> : les 50 premiers comptes le reçoivent gratuitement, et leur numéro d’ordre est enregistré. Si
            vous demandez à être prévenu de la mise en vente, votre adresse sert à cet unique message.
          </li>
          <li>
            <strong>Sécurité et mesure d’audience</strong> : adresse IP (limitation des abus, vérification anti-robot) et
            statistiques de visite sans cookie.
          </li>
        </List>
        <p>
          Une résolution peut révéler des informations sensibles, par exemple sur votre santé. N’écrivez que ce que vous voulez
          conserver ici.
        </p>
      </Section>

      <Section title="Le guide IA">
        <p>
          Rien n’est envoyé à l’IA avant votre accord. Ensuite, le titre et la description de vos résolutions, vos objectifs,
          notes, avancement et messages sont transmis à Google (API Gemini) pour rédiger les réponses. Vos lettres à vous-même ne
          sont jamais envoyées à l’IA. Les conversations avec le guide sont enregistrées dans votre navigateur, pas dans notre
          base de données. Les réponses sont générées automatiquement, peuvent contenir des erreurs et ne remplacent pas un avis
          médical, juridique ou financier. Vous pouvez retirer votre accord dans les paramètres.
        </p>
      </Section>

      <Section title="Prestataires et transferts à l’étranger">
        <List>
          <li>Supabase : base de données et comptes (États-Unis).</li>
          <li>Vercel : hébergement du site et mesure d’audience (États-Unis, réseau mondial).</li>
          <li>Google : connexion Google et API Gemini (États-Unis et autres pays).</li>
          <li>Cloudflare : vérification anti-robot Turnstile (réseau mondial).</li>
          <li>
            Brevo : envoi des e-mails de rappel (France, Union européenne). Brevo peut mesurer l’ouverture des e-mails et les
            clics sur leurs liens.
          </li>
        </List>
        <p>
          Ces transferts hors de Suisse et de l’Union européenne s’appuient sur les garanties prévues par les conditions de
          traitement des données de ces prestataires (clauses contractuelles types ou Data Privacy Framework). Nous ne vendons
          pas vos données et n’affichons pas de publicité.
        </p>
      </Section>

      <Section title="Stockage dans votre navigateur">
        <p>
          Nous utilisons uniquement ce qui sert au fonctionnement : la session de connexion, la langue, le thème, le fond, votre
          accord pour l’IA, les conversations avec le guide et une copie de secours de ce qui n’a pas encore été enregistré.
          Aucun cookie publicitaire.
        </p>
        <AnalyticsOptOut label="Ne pas compter mes visites dans la mesure d’audience" />
      </Section>

      <Section title="Durée de conservation">
        <p>
          Votre plan est conservé jusqu’à ce que vous le supprimiez. « Supprimer mon compte et mes données », dans les
          paramètres, efface aussi un compte invité. Les journaux techniques des prestataires suivent leurs propres délais.
        </p>
      </Section>

      <Section title="Vos droits">
        <p>
          Vous pouvez accéder à vos données, les télécharger, les corriger, les supprimer, vous opposer à leur traitement et
          retirer votre accord. Le téléchargement et la suppression sont disponibles dans les paramètres ; pour le reste,
          écrivez à {LEGAL.email}. Vous pouvez aussi saisir le Préposé fédéral à la protection des données et à la transparence
          (PFPDT) en Suisse, ou l’autorité de protection des données de votre pays.
        </p>
      </Section>

      <Section title="Âge">
        <p>Le guide IA est réservé aux personnes de 18 ans et plus.</p>
      </Section>

      <div id="english" className="flex scroll-mt-6 flex-col gap-10 border-t border-neutral-200 pt-10">
        <Section title="Privacy policy (English summary)">
          <p>
            Controller: {LEGAL.email}.
          </p>
          <List>
            <li>
              We process your plan (resolutions, goals, notes, check-ins, letters, settings), your Google name, email and picture
              if you sign in, or an anonymous guest ID, AI usage counts, a launch-notification request if you make one, IP
              addresses for abuse prevention, and cookie-free visit statistics.
            </li>
            <li>
              If you turn on the e-mail reminder, your e-mail address and the titles and progress of your open resolutions are
              sent to Brevo (France), which may measure opens and clicks. You can stop it in the settings or from any reminder.
            </li>
            <li>
              Nothing is sent to the AI before you agree. Your resolutions, goals, notes, progress and messages are then sent to
              Google (Gemini API). Your letters are never sent. Chats are kept in your browser.
            </li>
            <li>
              Providers: Supabase and Vercel (United States), Google, Cloudflare. Transfers rely on the safeguards in their data
              processing terms. We do not sell data or show ads.
            </li>
            <li>
              Data is kept until you delete it. You can download or delete it in the settings, object, withdraw consent, or
              complain to the Swiss FDPIC or your local authority.
            </li>
            <li>The AI guide is for people aged 18 or over.</li>
          </List>
        </Section>
      </div>
    </LegalPage>
  )
}
