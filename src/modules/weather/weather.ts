// A previsão vem do Open-Meteo: grátis para uso pessoal, sem conta e sem chave.
// Só o nome digitado e a posição da cidade escolhida saem do aparelho.

export interface Place {
  name: string
  latitude: number
  longitude: number
}
export const nowhere = { name: '', latitude: 0, longitude: 0 }
export const SETTINGS_KEY = 'weather'

export interface Forecast {
  temperature: number
  code: number
  days: { day: string; code: number; min: number; max: number; rain: number | null }[]
}

const words: [codes: number[], text: string, wet?: boolean][] = [
  [[0], 'céu limpo'],
  [[1], 'quase sem nuvens'],
  [[2], 'algumas nuvens'],
  [[3], 'nublado'],
  [[45, 48], 'neblina'],
  [[51, 53, 55, 56, 57], 'garoa', true],
  [[61, 63, 65, 66, 67], 'chuva', true],
  [[71, 73, 75, 77, 85, 86], 'neve', true],
  [[80, 81, 82], 'pancadas de chuva', true],
  [[95, 96, 99], 'tempestade', true],
]
const find = (code: number) => words.find(([codes]) => codes.includes(code))
export const weatherText = (code: number) => find(code)?.[1] ?? 'tempo variável'
export const isWet = (code: number) => find(code)?.[2] === true

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** Confere o que veio de fora antes de mostrar. Dá erro se faltar algo. */
export function readForecast(json: any): Forecast {
  const { temperature_2m: temperature, weather_code: code } = json?.current ?? {}
  const { time, weather_code: codes, temperature_2m_min: min, temperature_2m_max: max, precipitation_probability_max: rain } = json?.daily ?? {}
  if (!isNumber(temperature) || !isNumber(code) || !Array.isArray(time)) throw new Error('Resposta do clima fora do formato')
  const days = time.map((day: unknown, i: number) => {
    if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day) || !isNumber(codes?.[i]) || !isNumber(min?.[i]) || !isNumber(max?.[i])) throw new Error('Resposta do clima fora do formato')
    return { day, code: codes[i], min: min[i], max: max[i], rain: isNumber(rain?.[i]) ? rain[i] : null }
  })
  return { temperature, code, days }
}

async function get(address: string, params: Record<string, string>) {
  const answer = await fetch(`${address}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(10_000), referrerPolicy: 'no-referrer' })
  if (!answer.ok) throw new Error(`O clima respondeu ${answer.status}`)
  return answer.json()
}

export async function loadForecast({ latitude, longitude }: Place) {
  return readForecast(
    await get('https://api.open-meteo.com/v1/forecast', {
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: '7',
    }),
  )
}

export async function searchPlaces(name: string) {
  const { results } = await get('https://geocoding-api.open-meteo.com/v1/search', { name, count: '6', language: 'pt', format: 'json' })
  return ((results ?? []) as Record<string, unknown>[])
    .filter((place) => typeof place.name === 'string' && isNumber(place.latitude) && isNumber(place.longitude))
    .map((place) => ({
      id: String(place.id),
      place: { name: place.name as string, latitude: place.latitude as number, longitude: place.longitude as number },
      region: [place.admin1, place.country].filter((part) => typeof part === 'string').join(', '),
    }))
}
