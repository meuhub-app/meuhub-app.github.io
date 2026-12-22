import { useState } from 'react'
import { appearance, applyAppearance, readPreference, type AppearanceName } from '../shared/preference.ts'
import { Screen } from '../shared/Screen.tsx'
import { InstallSettings, StorageSettings } from './DeviceSettings.tsx'

const labels = {
  dark: 'Escuro',
  light: 'Claro',
  system: 'Seguir o sistema',
  blue: 'Azul caneta',
  green: 'Verde lousa',
  orange: 'Laranja lápis',
}

export function SettingsPage() {
  return (
    <Screen title="Configurações">
      <h2 className="heading">Aparência</h2>
      <AppearanceChoice name="theme" legend="Tema" />
      <AppearanceChoice name="accent" legend="Cor de destaque" />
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
      <div className="flex flex-wrap gap-3">
        {values.map((value) => (
          <label
            key={value}
            className="relative inline-flex min-h-12 items-center gap-3 rounded-xl bg-surface px-4 has-checked:font-bold has-checked:ring-3 has-checked:ring-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-5 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={chosen === value}
              onChange={() => choose(value)}
              className="sr-only"
            />
            {name === 'accent' && <Notebook accent={value} />}
            {labels[value]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Um caderninho com a capa e o marca-texto da cor. */
function Notebook({ accent }: { accent: string }) {
  return (
    <span data-accent={accent} aria-hidden className="my-2.5 flex h-11 w-8 items-end rounded-sm rounded-r-lg bg-cover pb-2">
      <span className="h-2.5 w-6 bg-[var(--mark)]" />
    </span>
  )
}
