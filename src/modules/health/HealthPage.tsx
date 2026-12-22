import { useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { useSettings } from '../../shared/db/settings.ts'
import { Screen } from '../../shared/Screen.tsx'
import { useTab } from '../../shared/useTab.tsx'
import { CareTab } from './CareTab.tsx'
import { healthForms } from './forms.tsx'
import { formatLiters, healthDefaults, SETTINGS_KEY } from './health.ts'
import { MoveTab } from './MoveTab.tsx'
import { RoutinesTab } from './RoutinesTab.tsx'
import { WaterTab } from './WaterTab.tsx'

const tabs = { hoje: 'Água e sono', movimento: 'Movimento', cuidados: 'Cuidados', rotinas: 'Rotinas' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const today = useToday()
  const water = useItems('water')
  const settings = useSettings(SETTINGS_KEY, healthDefaults)
  if (!water || !settings) return null
  const drunk = water.filter(({ day }) => day === today).reduce((sum, { ml }) => sum + ml, 0)
  return (
    <Screen title="Saúde" text={`${formatLiters(drunk)} de ${formatLiters(settings.waterGoal)} de água hoje`} cover={{ color: 'cyan', art: 'health' }}>
      {nav}
      {tab === 'hoje' && <WaterTab water={water} drunk={drunk} goal={settings.waterGoal} today={today} />}
      {tab === 'movimento' && <MoveTab today={today} />}
      {tab === 'cuidados' && <CareTab today={today} />}
      {tab === 'rotinas' && <RoutinesTab today={today} />}
      <Dialogs forms={healthForms} />
    </Screen>
  )
}
