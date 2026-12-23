import { Cloud, CloudRain, MapPin, Search, Sun } from '../../shared/icons.tsx'
import { useState, type FormEvent } from 'react'
import { dayOf, formatDay, useToday } from '../../shared/dates.ts'
import { saveSettings } from '../../shared/db/settings.ts'
import { formatNumber } from '../../shared/money.ts'
import { Screen } from '../../shared/Screen.tsx'
import { Row, Rows, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import { useWeather } from './useWeather.ts'
import { isWet, nowhere, searchPlaces, SETTINGS_KEY, weatherText, type Place } from './weather.ts'

const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const degrees = (value: number) => `${formatNumber(value, 0)}°`
const first = (text: string) => text[0].toUpperCase() + text.slice(1)

export function Component() {
  const { place, saved, failed } = useWeather()
  const today = useToday()
  const [choosing, setChoosing] = useState(false)
  if (!place) return null
  const days = saved?.forecast.days.filter(({ day }) => day >= today) ?? []
  const savedAt = saved && new Date(saved.at)
  return (
    <Screen title="Clima" text={place.name || 'Escolha a sua cidade'} cover={{ color: 'blue', art: 'weather' }}>
      {(!place.name || choosing) && <ChoosePlace onDone={() => setChoosing(false)} />}
      {place.name && !choosing && (
        <>
          {saved ? (
            <section aria-label="Agora" className="card mt-4 grid gap-1">
              <p className="text-5xl font-extrabold tracking-[-0.04em]">{degrees(saved.forecast.temperature)}</p>
              <p className="text-lg font-semibold">{first(weatherText(saved.forecast.code))}</p>
              <p className="text-sm text-muted">
                Previsão de {formatDay(dayOf(savedAt!), today)}, {time.format(savedAt!)}.{failed && ' Sem conexão agora: esta é a última que chegou.'}
              </p>
            </section>
          ) : (
            <p role="status" className="card mt-4 text-muted">
              {failed ? 'A previsão não chegou. Confira a internet: o app tenta de novo na próxima vez que você abrir esta tela.' : 'Buscando a previsão...'}
            </p>
          )}
          {days.length > 0 && (
            <Section title="Próximos dias">
              <Rows label="Próximos dias">
                {days.map(({ day, code, min, max, rain }) => (
                  <Row
                    key={day}
                    title={first(formatDay(day, today))}
                    icon={isWet(code) ? CloudRain : code <= 1 ? Sun : Cloud}
                    color={isWet(code) ? 'blue' : code <= 1 ? 'amber' : 'cyan'}
                    meta={
                      <>
                        <span>{first(weatherText(code))}</span>
                        {rain !== null && <span>chuva {rain}%</span>}
                      </>
                    }
                    end={
                      <span className="shrink-0 font-bold tabular-nums">
                        <span className="sr-only">mínima </span>
                        <span className="font-medium text-muted">{degrees(min)}</span> <span className="sr-only">máxima </span>
                        {degrees(max)}
                      </span>
                    }
                  />
                ))}
              </Rows>
            </Section>
          )}
          <button type="button" onClick={() => setChoosing(true)} className="button mt-5">
            <MapPin size={18} aria-hidden />
            Trocar de cidade
          </button>
        </>
      )}
      <p className="mt-5 max-w-prose text-sm text-muted">
        Dados do clima por{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-3">
          Open-Meteo
        </a>
        . Só o nome que você procura e a posição da cidade são enviados para lá.
      </p>
    </Screen>
  )
}

function ChoosePlace({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [found, setFound] = useState<Awaited<ReturnType<typeof searchPlaces>>>()
  const [message, setMessage] = useState('')
  const [save, error] = useSave()

  async function search(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2) return setMessage('Escreva pelo menos duas letras.')
    setFound(undefined)
    setMessage('Procurando...')
    try {
      const places = await searchPlaces(name.trim())
      setFound(places)
      setMessage(places.length > 0 ? '' : 'Nenhuma cidade com esse nome. Tente sem o estado.')
    } catch {
      setMessage('A busca não funcionou. Confira a internet e tente de novo.')
    }
  }

  async function choose(place: Place) {
    if (await save(saveSettings(SETTINGS_KEY, nowhere, place))) onDone()
  }

  return (
    <section aria-label="Escolher cidade" className="card mt-4 grid gap-3">
      <form onSubmit={search} className="grid gap-1.5">
        <label htmlFor="weather-city" className="font-semibold">
          Cidade
        </label>
        <div className="flex gap-2">
          <input id="weather-city" value={name} onChange={({ target }) => setName(target.value)} autoComplete="off" enterKeyHint="search" className="field min-w-0 flex-1" />
          <button type="submit" className="button button-primary">
            <Search size={18} aria-hidden />
            Procurar
          </button>
        </div>
      </form>
      <p role="status" className="text-muted empty:hidden">
        {message}
      </p>
      <p role="alert" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      {found && found.length > 0 && (
        <ul className="divide-y divide-line">
          {found.map(({ id, place, region }) => (
            <li key={id}>
              <button type="button" onClick={() => choose(place)} className="flex min-h-13 w-full flex-col justify-center rounded-xl text-left">
                <span className="font-semibold">{place.name}</span>
                <span className="text-sm text-muted">{region}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
