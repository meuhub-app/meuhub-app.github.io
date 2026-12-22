import { useState } from 'react'
import { appearance, applyAppearance, readPreference, type AppearanceName } from '../shared/preference.ts'
import { Screen } from '../shared/Screen.tsx'
import { ConnectSettings } from './ConnectSettings.tsx'
import { ModuleSettings } from './ModuleSettings.tsx'
import { InstallSettings, StorageSettings } from './DeviceSettings.tsx'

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
  return (
    <Screen title="Configurações" cover={{ color: 'amber', art: 'settings' }}>
      <section className="card mt-4">
        <h2 className="heading">Aparência</h2>
        <AppearanceChoice name="theme" legend="Tema" />
        <AppearanceChoice name="accent" legend="Cor de destaque" />
      </section>
      <ModuleSettings />
      <ConnectSettings />
      <InstallSettings />
      <StorageSettings />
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
