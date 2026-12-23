import { HeartPulse } from '../../shared/icons.tsx'
import { useToday } from '../../shared/dates.ts'
import { useItems } from '../../shared/db/items.ts'
import { useSettings } from '../../shared/db/settings.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { formatHours, formatLiters, healthDefaults, SETTINGS_KEY, sleepMinutes } from './health.ts'

export default function HealthCard() {
  const today = useToday()
  const goal = (useSettings(SETTINGS_KEY, healthDefaults) ?? healthDefaults).waterGoal
  const drunk = useItems('water')?.filter(({ day }) => day === today).reduce((sum, { ml }) => sum + ml, 0) ?? 0
  const night = useItems('sleep')?.find(({ day }) => day === today)
  return (
    <HomeCard to="/saude" title="Saúde" icon={HeartPulse} color="cyan" value={`${formatLiters(drunk)} de água`}>
      {night ? `Dormi ${formatHours(sleepMinutes(night))}` : `Meta: ${formatLiters(goal)}`}
    </HomeCard>
  )
}
