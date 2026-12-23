import { Package } from '../../shared/icons.tsx'
import { useState } from 'react'
import { formatDay } from '../../shared/dates.ts'
import type { Item } from '../../shared/db/items.ts'
import { formatMoney } from '../../shared/money.ts'
import { plain } from '../../shared/text.ts'
import { Empty, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { endingSoon } from './home.ts'

export function BelongingsTab({ belongings, today }: { belongings: Item<'belonging'>[]; today: string }) {
  const { open, create } = useDialogs()
  const [query, setQuery] = useState('')
  if (belongings.length === 0) {
    return (
      <Empty title="Onde eu guardei mesmo?" text="Anote onde está cada coisa importante. Dá para pôr o preço, a garantia e a foto da nota fiscal.">
        <button type="button" onClick={() => create('belonging')} className="button button-primary">
          Anotar o primeiro
        </button>
      </Empty>
    )
  }
  const found = belongings.filter(({ name, place, notes }) => plain(`${name} ${place} ${notes}`).includes(plain(query.trim())))
  const total = belongings.reduce((sum, { cents }) => sum + (cents ?? 0), 0)
  return (
    <>
      <Stats>
        <Stat label="Objetos" value={belongings.length} />
        <Stat label="Valor somado" value={formatMoney(total)} />
        <Stat label="Na garantia" value={belongings.filter(({ warranty }) => warranty && warranty >= today).length} />
      </Stats>
      <Section title="Objetos" onAdd={() => create('belonging')}>
        <input type="search" value={query} onChange={({ target }) => setQuery(target.value)} placeholder="Procurar objeto ou lugar" aria-label="Procurar objeto ou lugar" className="field mb-3 bg-surface" />
        {found.length === 0 ? (
          <p className="card text-muted">Nada com esse nome ou nesse lugar.</p>
        ) : (
          <Rows label="Objetos">
            {found
              .toSorted((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
              .map((item) => (
                <Row
                  key={item.id}
                  title={item.name}
                  icon={Package}
                  color="violet"
                  meta={
                    <>
                      <span className="font-semibold">{item.place || 'Lugar não anotado'}</span>
                      {item.warranty && <span className={endingSoon(item.warranty, today) ? 'font-semibold text-danger' : ''}>{item.warranty < today ? 'Garantia vencida' : `Garantia até ${formatDay(item.warranty, today)}`}</span>}
                    </>
                  }
                  end={item.cents !== null && <span className="shrink-0 text-sm text-muted">{formatMoney(item.cents)}</span>}
                  onOpen={() => open(item.id)}
                />
              ))}
          </Rows>
        )}
      </Section>
    </>
  )
}
