import { useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { useTab } from '../../shared/useTab.tsx'
import { BelongingsTab } from './BelongingsTab.tsx'
import { ChoresTab } from './ChoresTab.tsx'
import { homeForms } from './forms.tsx'
import { choreDue } from './home.ts'
import { RecipesTab } from './RecipesTab.tsx'
import { ShoppingTab } from './ShoppingTab.tsx'
import { TripsTab } from './TripsTab.tsx'

const tabs = { tarefas: 'Casa', compras: 'Compras', receitas: 'Receitas', guardei: 'Onde guardei', viagens: 'Viagens' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const chores = useItems('chore')
  const shopping = useItems('shopping')
  const belongings = useItems('belonging')
  if (!chores || !shopping || !belongings) return null
  const used = (names: string[]) => [...new Set(names.filter(Boolean))]
  const waiting = chores.filter((chore) => choreDue(chore, today) <= today).length
  const missing = shopping.filter(({ bought }) => !bought).length
  return (
    <Screen
      title="Casa e viagens"
      text={waiting > 0 ? plural(waiting, 'tarefa de casa para hoje', 'tarefas de casa para hoje') : missing > 0 ? plural(missing, 'item para comprar', 'itens para comprar') : 'Tudo em ordem'}
      cover={{ color: 'amber', art: 'home' }}
    >
      {nav}
      {tab === 'tarefas' && <ChoresTab chores={chores} today={today} />}
      {tab === 'compras' && <ShoppingTab items={shopping} />}
      {tab === 'receitas' && <RecipesTab />}
      {tab === 'guardei' && <BelongingsTab belongings={belongings} today={today} />}
      {tab === 'viagens' && <TripsTab today={today} />}
      <Dialogs
        forms={homeForms({
          sections: used(['Frutas e verduras', 'Padaria', 'Geladeira', 'Limpeza', ...shopping.map(({ section }) => section)]),
          places: used(belongings.map(({ place }) => place)),
          people: used(chores.map(({ who }) => who)),
        })}
      />
    </Screen>
  )
}
