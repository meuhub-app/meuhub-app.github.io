import { useState } from 'react'
import { saveStoredList, useStoredList } from '../shared/preference.ts'
import { NOTICES, QUIET, usualQuiet } from './reminders.ts'

const read = () => ('Notification' in globalThis ? Notification.permission : 'unsupported')

export function NoticeSettings() {
  const on = useStoredList(NOTICES).includes('on')
  const stored = useStoredList(QUIET)
  const quiet = stored.length === 2 ? stored : usualQuiet
  const [permission, setPermission] = useState<string>(read)

  async function toggle() {
    saveStoredList(NOTICES, on ? [] : ['on'])
    // Só pede a permissão aqui, quando a pessoa liga.
    if (!on && permission === 'default') setPermission(await Notification.requestPermission())
  }

  return (
    <section className="card mt-3.5">
      <h2 className="heading">Avisos</h2>
      <label className="mt-2 flex min-h-12 items-center gap-3 font-semibold">
        <span className="flex-1">Avisar de compromissos e remédios</span>
        <input type="checkbox" className="check" checked={on} onChange={toggle} />
      </label>
      <p className="max-w-prose text-muted">
        Compromissos com hora: 10 minutos antes. Remédios: na hora. Só funciona com o app aberto. Com ele fechado, nada toca: para isso, baixe o arquivo do calendário na Agenda ou em Saúde.
      </p>
      {on && (
        <>
          {permission !== 'granted' && (
            <p className="mt-3 max-w-prose font-semibold">
              {permission === 'unsupported'
                ? 'Este navegador não mostra notificações. Os avisos aparecem só dentro do app.'
                : 'As notificações estão bloqueadas neste navegador. Os avisos aparecem só dentro do app. Para liberar, use o cadeado ao lado do endereço do site.'}
            </p>
          )}
          <fieldset className="mt-4">
            <legend className="mb-1.5 font-semibold">Horário de silêncio</legend>
            <div className="flex max-w-xs items-center gap-2">
              {['Começo', 'Fim'].map((label, i) => (
                <input key={label} type="time" aria-label={`${label} do silêncio`} value={quiet[i]} onChange={({ target }) => target.value && saveStoredList(QUIET, quiet.with(i, target.value))} className="field" />
              ))}
            </div>
            <p className="mt-1.5 text-sm text-muted">Neste horário, o aviso aparece só dentro do app, sem notificação.</p>
          </fieldset>
        </>
      )}
    </section>
  )
}
