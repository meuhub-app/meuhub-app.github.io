import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { useToday } from '../../shared/dates.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { useTab } from '../../shared/useTab.tsx'
import { DecksTab } from './DecksTab.tsx'
import { EnemTab } from './EnemTab.tsx'
import { EssaysTab } from './EssaysTab.tsx'
import { FocusTab } from './FocusTab.tsx'
import { studyForms } from './forms.tsx'
import { MistakesTab } from './MistakesTab.tsx'
import { PlanTab } from './PlanTab.tsx'
import { QuizzesTab } from './QuizzesTab.tsx'
import { isDue } from './srs.ts'

const tabs = { foco: 'Foco', baralhos: 'Baralhos', quizzes: 'Quizzes', plano: 'Plano', erros: 'Erros', redacao: 'Redação', enem: 'ENEM' }
const views = { foco: FocusTab, baralhos: DecksTab, quizzes: QuizzesTab, plano: PlanTab, erros: MistakesTab, redacao: EssaysTab, enem: EnemTab }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const due = useItems('card')?.filter((card) => isDue(card, today)).length
  const View = views[tab]
  return (
    <Screen title="Estudo" text={due === undefined ? '' : due === 0 ? 'Nenhum cartão para rever hoje' : `${plural(due, 'cartão', 'cartões')} para rever hoje`} cover={{ color: 'cyan', art: 'study' }}>
      {nav}
      <View />
      <Dialogs forms={studyForms} />
    </Screen>
  )
}
