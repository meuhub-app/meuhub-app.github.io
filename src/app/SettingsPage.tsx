import { useState } from 'react'
import { Link } from 'react-router'
import { appearance, applyAppearance, readPreference, saveStoredList, type AppearanceName } from '../shared/preference.ts'
import { Screen } from '../shared/Screen.tsx'
import { Pills } from '../shared/ui.tsx'
import { useWeekStart, WEEK_START } from '../shared/weekStart.ts'
import { ConnectSettings } from './ConnectSettings.tsx'
import { ModuleSettings } from './ModuleSettings.tsx'
import { InstallSettings, StorageSettings } from './DeviceSettings.tsx'
import { NoticeSettings } from './NoticeSettings.tsx'
import { PinSettings } from './PinSettings.tsx'

const labels = {
  dark: 'Escuro',
  light: 'Claro',
  system: 'Seguir o sistema',
  // O nome guardado continua "orange": backups antigos usam.
  orange: 'Coral',
  blue: 'Azul',
  green: 'Verde',
}

export function SettingsPage() {
  const weekStart = useWeekStart()
  return (
    <Screen title="Configurações" cover={{ color: 'amber', art: 'settings' }}>
      <section className="card mt-4">
        <h2 className="heading">Aparência</h2>
        <AppearanceChoice name="theme" legend="Tema" />
        <AppearanceChoice name="accent" legend="Cor de destaque" />
        <h3 className="mt-5 mb-2 font-semibold">A semana começa em</h3>
        <Pills label="A semana começa em" options={{ d0: 'Domingo', d1: 'Segunda' }} value={weekStart === 1 ? 'd1' : 'd0'} onChange={(day) => saveStoredList(WEEK_START, [day.slice(1)])} />
      </section>
      <ModuleSettings />
      <NoticeSettings />
      <PinSettings />
      <ConnectSettings />
      <InstallSettings />
      <StorageSettings />
      <Link to="/tour" className="button mt-5">
        Ver como o app funciona
      </Link>
    </Screen>
  )
}

function AppearanceChoice({ name, legend }: { name: AppearanceName; legend: string }) {
  const values: readonly (keyof typeof labels)[] = appearance[name]
  const [chosen, setChosen] = useState(() => readPreference(name, values, values[0]))

  function choose(value: keyof typeof labels) {
    setChosen(value)
    applyAppearance(name, value)
  }

  return (
    <fieldset className="mt-5">
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {values.map((value) => (
          <label
            key={value}
            className="relative inline-flex min-h-12 items-center gap-2.5 rounded-full bg-raised px-5 font-semibold has-checked:bg-ink has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={chosen === value}
              onChange={() => choose(value)}
              className="sr-only"
            />
            {name === 'accent' && <span data-accent={value} aria-hidden className="-ml-2 size-7 rounded-full bg-fill" />}
            {labels[value]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
