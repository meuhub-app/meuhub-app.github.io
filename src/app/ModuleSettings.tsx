import { ArrowDown, ArrowUp } from '../shared/icons.tsx'
import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { IconButton } from '../shared/ui.tsx'
import { MODULES_OFF, MODULES_ORDER, useOrderedModules } from './useModules.ts'

export function ModuleSettings() {
  const off = useStoredList(MODULES_OFF)
  const [, ...optional] = useOrderedModules()

  function move(from: number, to: number) {
    const ids = optional.map(({ id }) => id)
    const [id] = ids.splice(from, 1)
    saveStoredList(MODULES_ORDER, ids.toSpliced(to, 0, id))
  }

  return (
    <fieldset className="card mt-3.5">
      <legend className="heading float-left">Módulos</legend>
      <p className="clear-both pt-2 text-muted">Desligar esconde o módulo do menu, do Início e da busca. Os dados ficam guardados. As setas mudam a ordem do menu.</p>
      <ul className="mt-3 grid">
        {optional.map(({ id, name, icon: Icon }, i) => (
          <li key={id} className="flex items-center">
          <label className="flex min-h-12 flex-1 flex-row-reverse items-center gap-3 font-semibold">
            <span className="flex-1">{name}</span>
            <Icon size={20} aria-hidden className="text-muted" />
            <input
              type="checkbox"
              className="check"
              checked={!off.includes(id)}
              onChange={() => saveStoredList(MODULES_OFF, off.includes(id) ? off.filter((other) => other !== id) : [...off, id])}
            />
          </label>
            <IconButton label={`Subir: ${name}`} icon={ArrowUp} disabled={i === 0} onClick={() => move(i, i - 1)} />
            <IconButton label={`Descer: ${name}`} icon={ArrowDown} disabled={i === optional.length - 1} onClick={() => move(i, i + 1)} />
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
