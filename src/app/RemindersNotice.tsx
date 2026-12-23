import { useLiveQuery } from 'dexie-react-hooks'
import { Bell } from '../shared/icons.tsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useClock } from '../shared/dates.ts'
import type { AppModule } from '../shared/module.ts'
import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { addMarks, DISMISSED, dueReminders, isQuiet, loadSources, markOf, NOTICES, QUIET, readReminders, SENT, showNotification, usualQuiet, type Source } from './reminders.ts'

export function RemindersNotice({ modules }: { modules: AppModule[] }) {
  return useStoredList(NOTICES).includes('on') ? <Active modules={modules} /> : null
}

/** Confere a cada meio minuto, enquanto o app está aberto. Fechado, um app web não consegue avisar. */
function Active({ modules }: { modules: AppModule[] }) {
  const [day, time] = useClock('yyyy-MM-dd HH:mm').split(' ')
  const ids = modules.map(({ id }) => id).join(' ')
  const [sources, setSources] = useState<Source[]>([])
  useEffect(() => {
    let current = true
    loadSources(modules).then((loaded) => current && setSources(loaded), console.warn)
    return () => {
      current = false
    }
    // `modules` é uma lista nova a cada tela; o que importa é quais estão ligados.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])
  const all = useLiveQuery(() => readReminders(sources, day), [sources, day])
  const quiet = useStoredList(QUIET)
  const sent = useStoredList(SENT)
  const dismissed = useStoredList(DISMISSED)
  const due = dueReminders(all ?? [], time)
  const shown = due.filter((item) => !dismissed.includes(markOf(item, day)))
  const silent = isQuiet(time, quiet.length === 2 ? quiet : usualQuiet)
  const fresh = silent ? [] : due.filter((item) => !sent.includes(markOf(item, day)))
  const news = fresh.map((item) => markOf(item, day)).join(' ')

  useEffect(() => {
    if (!news || !('Notification' in globalThis) || Notification.permission !== 'granted') return
    // Marca antes de mostrar: melhor perder um aviso do que repetir sem parar.
    saveStoredList(SENT, addMarks(sent, news.split(' '), day))
    for (const item of fresh) showNotification(item, markOf(item, day)).catch(console.warn)
    // Só os avisos novos contam; o resto muda a cada tela.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [news])

  return (
    <div role="status">
      {shown.length > 0 && (
        <div className="notice flex flex-wrap items-center justify-between gap-3">
          <ul className="grid min-w-0 flex-1 gap-1">
            {shown.map((item) => (
              <li key={item.id}>
                <Link to={item.to} className="flex min-h-11 items-center gap-2.5 rounded-xl font-semibold">
                  <Bell size={18} aria-hidden className="shrink-0" />
                  <span className="wrap-anywhere">
                    {item.time} {item.title} <span className="font-normal text-muted">{item.label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => saveStoredList(DISMISSED, addMarks(dismissed, shown.map((item) => markOf(item, day)), day))} className="button">
            Entendi
          </button>
        </div>
      )}
    </div>
  )
}
