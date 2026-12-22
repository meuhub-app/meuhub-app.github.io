import { useEffect, useState } from 'react'
import { useClock } from '../../shared/dates.ts'
import { useSettings } from '../../shared/db/settings.ts'
import { readStored, savePreference } from '../../shared/preference.ts'
import { loadForecast, nowhere, SETTINGS_KEY, type Forecast, type Place } from './weather.ts'

const CACHE = 'forecast'
const HOUR = 60 * 60 * 1000
interface Saved {
  place: string
  at: number
  forecast: Forecast
}

function readSaved(): Saved | null {
  try {
    return JSON.parse(readStored(CACHE) || 'null')
  } catch {
    return null
  }
}

/** A última previsão, com o horário dela. Busca outra a cada hora; sem internet, fica a que já tinha. */
export function useWeather() {
  const place = useSettings<Place & Record<string, string | number>>(SETTINGS_KEY, nowhere)
  const id = place?.name ? `${place.latitude} ${place.longitude}` : ''
  const [saved, setSaved] = useState(readSaved)
  const [failed, setFailed] = useState(false)
  const hour = useClock('yyyy-MM-dd HH')

  useEffect(() => {
    if (!place || !id) return
    const last = readSaved()
    if (last?.place === id && Date.now() - last.at < HOUR) return
    let active = true
    loadForecast(place).then(
      (forecast) => {
        const next = { place: id, at: Date.now(), forecast }
        savePreference(CACHE, JSON.stringify(next))
        if (!active) return
        setSaved(next)
        setFailed(false)
      },
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
    // `place` muda de referência a cada gravação; o que importa é a posição.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id, hour])

  return { place, failed, saved: saved?.place === id ? saved : null }
}
