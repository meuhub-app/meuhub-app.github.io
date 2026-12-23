import { Pause, Play, SkipForward, SlidersHorizontal, Square } from '../../shared/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { AutoForm } from '../../shared/Dialogs.tsx'
import { saveSettings } from '../../shared/db/settings.ts'
import { Field } from '../../shared/Field.tsx'
import { useSave } from '../../shared/useSave.ts'
import { pause, pomodoroDefaults, readTimer, ready, recordFocus, remaining, saveTimer, settle, SETTINGS_KEY, type PomodoroSettings, type Timer } from './pomodoro.ts'

const phases = { focus: 'Foco', short: 'Pausa curta', long: 'Pausa longa' }
const RADIUS = 104
const AROUND = 2 * Math.PI * RADIUS

export function Pomodoro({ settings, subjects }: { settings: PomodoroSettings; subjects: { id: string; name: string }[] }) {
  const [timer, setTimer] = useState<Timer>(() => readTimer() ?? ready('focus', 0, null, settings))
  const [now, setNow] = useState(Date.now)
  const [message, setMessage] = useState('')
  const [save, error] = useSave()
  const sound = useRef<AudioContext>(null)
  const running = timer.start > 0 && timer.pausedAt === null
  // Parado, vale o tempo dos ajustes de agora, e não o de quando a fase ficou pronta.
  const minutes = timer.start > 0 ? timer.minutes : settings[timer.phase]
  const left = timer.start > 0 ? Math.max(0, remaining(timer, now)) : minutes * 60_000
  const seconds = Math.ceil(left / 1000)

  function change(next: Timer) {
    saveTimer(next)
    setTimer(next)
    setNow(Date.now)
  }

  useEffect(() => {
    if (!running) return
    let busy = false
    const tick = setInterval(async () => {
      const moment = Date.now()
      if (remaining(timer, moment) > 0) return setNow(moment)
      if (busy) return
      busy = true
      const saved = await save(
        settle(timer, settings, moment).then((next) => {
          if (!next) return
          saveTimer(next)
          setTimer(next)
          setMessage(timer.phase === 'focus' ? `Foco terminado: ${timer.minutes} min guardados. Hora da pausa.` : 'A pausa acabou. Pronto para outro foco?')
          if (settings.sound) beep(sound.current)
        }),
      )
      // Se a gravação falhou, tenta de novo em meio minuto, sem perder o tempo estudado.
      if (!saved) setTimeout(() => (busy = false), 30_000)
    }, 500)
    return () => clearInterval(tick)
  }, [timer, running, settings, save])

  function start() {
    // O navegador só deixa tocar som depois de um toque da pessoa.
    if (settings.sound) sound.current ??= new AudioContext()
    setMessage('')
    change({ ...ready(timer.phase, timer.round, timer.subject, settings), start: Date.now() })
  }

  async function stop() {
    let kept = 0
    if (!(await save(recordFocus(timer, Date.now()).then((amount) => (kept = amount))))) return
    setMessage(kept > 0 ? `${kept} min guardados.` : timer.phase === 'focus' ? 'Menos de 1 minuto não conta.' : '')
    change(ready('focus', timer.phase === 'long' ? 0 : timer.round, timer.subject, settings))
  }

  return (
    <section aria-label="Pomodoro" className="card mt-4 grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-10">
      <div className="relative mx-auto grid size-60 place-items-center">
        <svg viewBox="0 0 240 240" aria-hidden className="absolute inset-0 -rotate-90">
          <circle cx="120" cy="120" r={RADIUS} fill="none" strokeWidth="16" className="stroke-raised" />
          <circle cx="120" cy="120" r={RADIUS} fill="none" strokeWidth="16" strokeLinecap="round" strokeDasharray={AROUND} strokeDashoffset={AROUND * (1 - left / (minutes * 60_000))} className={timer.phase === 'focus' ? 'stroke-cyan' : 'stroke-amber'} />
        </svg>
        <div className="text-center">
          <p className="font-semibold text-muted">{phases[timer.phase]}</p>
          <p role="timer" aria-label={`Faltam ${Math.ceil(seconds / 60)} minutos`} className="text-5xl font-extrabold tracking-[-0.04em] tabular-nums">
            {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
          </p>
          <p className="text-sm text-muted">
            {timer.round} de {settings.rounds} focos
          </p>
        </div>
      </div>
      <div className="grid gap-4">
        <Field label="Matéria">
          {(id) => (
            <select id={id} value={subjects.some((subject) => subject.id === timer.subject) ? timer.subject! : ''} onChange={({ target }) => change({ ...timer, subject: target.value || null })} className="field">
              <option value="">Sem matéria</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="flex flex-wrap gap-2">
          {timer.start === 0 ? (
            <button type="button" onClick={start} className="button button-primary button-large px-7">
              <Play size={20} aria-hidden />
              {timer.phase === 'focus' ? 'Começar foco' : 'Começar pausa'}
            </button>
          ) : (
            <>
              <button type="button" onClick={() => change(pause(timer, Date.now()))} className="button button-primary button-large px-7">
                {running ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
                {running ? 'Pausar' : 'Continuar'}
              </button>
              {timer.phase === 'focus' && (
                <button type="button" onClick={stop} className="button button-large">
                  <Square size={18} aria-hidden />
                  Parar
                </button>
              )}
            </>
          )}
          {timer.phase !== 'focus' && (
            <button type="button" onClick={stop} className="button button-large">
              <SkipForward size={20} aria-hidden />
              Pular pausa
            </button>
          )}
        </div>
        <p role="status" className="font-semibold empty:hidden">
          {message}
        </p>
        <p role="alert" className="font-semibold text-danger empty:hidden">
          {error}
        </p>
        <p className="text-sm text-muted">Pode fechar o app: ele continua a conta pelo horário em que você começou. Mas o som só toca com esta tela aberta.</p>
        <details>
          <summary className="button button-quiet -ml-3 cursor-pointer list-none">
            <SlidersHorizontal size={20} aria-hidden />
            Mudar os tempos
          </summary>
          <div className="pt-3">
            <AutoForm
              id="pomodoro"
              initial={settings}
              fields={[
                { name: 'focus', label: 'Foco (min)', type: 'number', whole: true, min: 1, max: 180, half: true },
                { name: 'short', label: 'Pausa curta (min)', type: 'number', whole: true, min: 1, max: 60, half: true },
                { name: 'long', label: 'Pausa longa (min)', type: 'number', whole: true, min: 1, max: 120, half: true },
                { name: 'rounds', label: 'Focos até a longa', type: 'number', whole: true, min: 1, max: 12, half: true },
                { name: 'sound', label: 'Tocar som no fim', type: 'check' },
              ]}
              onSave={(changes) => save(saveSettings(SETTINGS_KEY, pomodoroDefaults, changes))}
            />
          </div>
        </details>
      </div>
    </section>
  )
}

/** Três toques curtos, feitos na hora, sem arquivo de som. */
function beep(context: AudioContext | null) {
  if (!context) return
  for (const i of [0, 1, 2]) {
    const tone = context.createOscillator()
    const volume = context.createGain()
    const at = context.currentTime + i * 0.35
    tone.frequency.value = 660 + i * 110
    volume.gain.setValueAtTime(0.25, at)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.3)
    tone.connect(volume).connect(context.destination)
    tone.start(at)
    tone.stop(at + 0.3)
  }
}
