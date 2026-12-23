import { ArrowDown, ArrowUp } from '../shared/icons.tsx'
import { useState } from 'react'
import { backgrounds } from '../shared/colors.ts'
import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { Screen } from '../shared/Screen.tsx'
import { IconButton } from '../shared/ui.tsx'
import { HOME_HIDDEN, HOME_ORDER, HOME_WIDE, inOrder } from './homeCards.ts'
import { useModules } from './useModules.ts'

/** Dá para arrastar no PC; as setas fazem o mesmo em qualquer aparelho. */
export function Component() {
  const order = useStoredList(HOME_ORDER)
  const hidden = useStoredList(HOME_HIDDEN)
  const wide = useStoredList(HOME_WIDE)
  const cards = inOrder(useModules().filter(({ HomeCard }) => HomeCard), order)
  const [dragged, setDragged] = useState<string>()

  function move(id: string, to: number) {
    const ids = cards.map((card) => card.id)
    if (to < 0 || to >= ids.length) return
    ids.splice(ids.indexOf(id), 1)
    saveStoredList(HOME_ORDER, ids.toSpliced(to, 0, id))
  }

  function flip(key: string, list: string[], id: string) {
    saveStoredList(key, list.includes(id) ? list.filter((other) => other !== id) : [...list, id])
  }

  return (
    <Screen back={{ to: '/', label: 'Início' }} title="Arrumar o Início" text="Escolha o que aparece no resumo, o tamanho e a ordem. No PC, dá para arrastar.">
      <ul className="grid gap-2.5">
        {cards.map(({ id, name, icon: Icon, color }, i) => (
          <li
            key={id}
            draggable
            onDragStart={() => setDragged(id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dragged && move(dragged, i)}
            className="card flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5"
          >
            <span className={`grid size-10.5 place-items-center rounded-full text-on-bright ${backgrounds[color]}`}>
              <Icon size={20} aria-hidden />
            </span>
            <span className="min-w-28 flex-1 font-semibold">{name}</span>
            <button type="button" aria-pressed={!hidden.includes(id)} onClick={() => flip(HOME_HIDDEN, hidden, id)} className="toggle px-4 font-semibold">
              Mostrar
            </button>
            <button type="button" aria-pressed={wide.includes(id)} onClick={() => flip(HOME_WIDE, wide, id)} className="toggle px-4 font-semibold">
              Largo
            </button>
            <span className="flex">
              <IconButton label={`Subir: ${name}`} icon={ArrowUp} disabled={i === 0} onClick={() => move(id, i - 1)} />
              <IconButton label={`Descer: ${name}`} icon={ArrowDown} disabled={i === cards.length - 1} onClick={() => move(id, i + 1)} />
            </span>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
