import { expect, test } from 'vitest'
import { isWet, readForecast, weatherText } from './weather.ts'

const answer = {
  current: { temperature_2m: 23.6, weather_code: 2 },
  daily: { time: ['2027-03-09', '2027-03-10'], weather_code: [2, 61], temperature_2m_min: [18.2, 17], temperature_2m_max: [27.9, 22], precipitation_probability_max: [10, null] },
}

test('lê a previsão', () => {
  expect(readForecast(answer)).toEqual({
    temperature: 23.6,
    code: 2,
    days: [
      { day: '2027-03-09', code: 2, min: 18.2, max: 27.9, rain: 10 },
      { day: '2027-03-10', code: 61, min: 17, max: 22, rain: null },
    ],
  })
})

test('recusa resposta estranha em vez de mostrar dado errado', () => {
  for (const broken of [null, {}, { current: { temperature_2m: '23' } }, { ...answer, daily: { ...answer.daily, temperature_2m_min: [18] } }, { ...answer, daily: { ...answer.daily, time: ['<b>', 'x'] } }]) expect(() => readForecast(broken)).toThrow('fora do formato')
})

test('códigos em palavras', () => {
  expect([0, 63, 95, 42].map(weatherText)).toEqual(['céu limpo', 'chuva', 'tempestade', 'tempo variável'])
  expect([isWet(3), isWet(80)]).toEqual([false, true])
})
