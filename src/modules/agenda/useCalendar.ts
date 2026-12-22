import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import type { AppModule, CalendarItem } from '../../shared/module.ts'

type Source = (from: string, to: string) => Promise<CalendarItem[]>

export const byTime = (a: CalendarItem, b: CalendarItem) => (`${a.day}${a.time ?? ''}` < `${b.day}${b.time ?? ''}` ? -1 : 1)

/** Junta o que todos os módulos ligados têm para mostrar entre dois dias. */
export function useCalendar(from: string, to: string) {
  const modules = useOutletContext<AppModule[]>()
  const [sources, setSources] = useState<Source[]>()
  const ids = modules.map(({ id }) => id).join(' ')

  useEffect(() => {
    let current = true
    Promise.all(modules.flatMap(({ calendar }) => (calendar ? [calendar()] : []))).then((loaded) => current && setSources(loaded.map(({ calendar }) => calendar)))
    return () => {
      current = false
    }
    // `modules` é uma lista nova a cada tela; o que importa é quais estão ligados.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  return useLiveQuery(async () => sources && (await Promise.all(sources.map((source) => source(from, to)))).flat().toSorted(byTime), [sources, from, to])
}
