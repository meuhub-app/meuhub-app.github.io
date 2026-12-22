import { expect, test } from 'vitest'
import { cityFloors, PLOTS } from './city.ts'

test('a cidade só cresce: um prédio por hora, e depois mais andares', () => {
  const built = (hours: number) => cityFloors(hours).filter(Boolean).length
  expect([0, 1, 5, PLOTS, 100].map(built)).toEqual([0, 1, 5, PLOTS, PLOTS])
  for (let hours = 0; hours < 400; hours++) {
    const before = cityFloors(hours)
    const after = cityFloors(hours + 1)
    expect(after.every((floors, i) => floors >= before[i])).toBe(true)
  }
  expect(Math.max(...cityFloors(5000))).toBeLessThanOrEqual(8)
})
