import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { modules } from './modules.ts'
import { MODULES_OFF } from './useModules.ts'

export function ModuleSettings() {
  const off = useStoredList(MODULES_OFF)
  const [, ...optional] = modules
  return (
    <fieldset className="card mt-3.5">
      <legend className="heading float-left">Módulos</legend>
      <p className="clear-both pt-2 text-muted">Desligar esconde o módulo do menu, do Início e da busca. Os dados ficam guardados.</p>
      <div className="mt-3 grid gap-x-6 md:grid-cols-2">
        {optional.map(({ id, name, icon: Icon }) => (
          <label key={id} className="flex min-h-12 items-center gap-3 font-semibold">
            <Icon size={20} aria-hidden className="text-muted" />
            <span className="flex-1">{name}</span>
            <input
              type="checkbox"
              className="check"
              checked={!off.includes(id)}
              onChange={() => saveStoredList(MODULES_OFF, off.includes(id) ? off.filter((other) => other !== id) : [...off, id])}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
