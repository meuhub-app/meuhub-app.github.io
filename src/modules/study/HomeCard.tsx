import { startOfWeek } from 'date-fns'
import { Brain } from 'lucide-react'
import { useEffect } from 'react'
import { dayOf, useClock, useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { readSettings } from '../../shared/db/settings.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { plural } from '../../shared/text.ts'
import { useWeekStart } from '../../shared/weekStart.ts'
import { pomodoroDefaults, readTimer, remaining, saveTimer, settle, SETTINGS_KEY } from './pomodoro.ts'
import { isDue } from './srs.ts'
import { formatMinutes, total } from './study.ts'

export default function StudyCard() {
  const today = useToday()
  const now = useClock("yyyy-MM-dd'T'HH:mm")
  const weekStartsOn = useWeekStart()
  const due = useItems('card')?.filter((card) => isDue(card, today)).length ?? 0
  const from = dayOf(startOfWeek(new Date(`${today}T12:00`), { weekStartsOn }))
  const week = total(useItems('session')?.filter(({ day }) => day >= from) ?? [])
  const timer = readTimer()
  const left = timer?.start ? Math.ceil(remaining(timer, new Date(now).getTime()) / 60_000) : 0

  // O foco pode ter terminado com o app fechado: ao abrir o Início, o tempo já é guardado.
  useEffect(() => {
    const ended = readTimer()
    if (ended) readSettings(SETTINGS_KEY, pomodoroDefaults).then(async (settings) => {
      const next = await settle(ended, settings, Date.now())
      if (next) saveTimer(next)
    }).catch(console.error)
  }, [now])

  return (
    <HomeCard to={left > 0 ? '/estudo' : '/estudo?aba=baralhos'} title="Estudo" icon={Brain} color="cyan" value={left > 0 ? `${timer!.phase === 'focus' ? 'Foco' : 'Pausa'}: ${left} min` : due > 0 ? `${plural(due, 'cartão', 'cartões')} para rever` : 'Nada para rever'}>
      {formatMinutes(week)} nesta semana
    </HomeCard>
  )
}
