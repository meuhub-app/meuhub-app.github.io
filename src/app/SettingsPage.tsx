import { useState } from 'react'
import { appearance, applyAppearance, readPreference, type AppearanceName } from '../shared/preference.ts'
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
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold">Configurações</h1>
      <h2 className="mt-8 text-[1.375rem] leading-snug font-bold">Aparência</h2>
      <AppearanceChoice name="theme" legend="Tema" />
      <AppearanceChoice name="accent" legend="Cor de destaque" />
      <InstallSettings />
      <StorageSettings />
    </>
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
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <label
            key={value}
            className="relative inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-control px-4 has-checked:border-accent has-checked:bg-surface has-checked:font-semibold has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={chosen === value}
              onChange={() => choose(value)}
              className="sr-only"
            />
            {name === 'accent' && <span data-accent={value} aria-hidden className="size-5 rounded-full bg-fill" />}
            {labels[value]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
