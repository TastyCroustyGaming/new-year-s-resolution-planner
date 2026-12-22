import { I18nProvider } from '@/lib/i18n'
import { Planner } from '@/components/planner/planner'

export default function Page() {
  return (
    <I18nProvider>
      <Planner />
    </I18nProvider>
  )
}
