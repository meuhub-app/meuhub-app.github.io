import { expect, test } from 'vitest'
import css from './index.css?raw'

type Pair = [light: string, dark: string]

function colorsIn(block: string): Record<string, Pair> {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, name, light, dark]) => [name, [light, dark]]),
  )
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

const base = colorsIn(css.slice(css.indexOf('@theme static'), css.indexOf('/* accent')))
const accents = [...css.matchAll(/\[data-accent='(\w+)'\] \{([^}]+)\}/g)].map(([, name, block]) => [name, colorsIn(block)] as const)

test('as três cores de destaque existem', () => {
  expect(accents.map(([name]) => name)).toEqual(['blue', 'green', 'orange'])
})

test.each(['claro', 'escuro'])('textos e bordas são legíveis no tema %s (WCAG AA)', (theme) => {
  const side = theme === 'claro' ? 0 : 1
  for (const background of ['color-page', 'color-surface', 'color-raised']) {
    for (const text of ['color-ink', 'color-muted']) {
      expect(contrast(base[text][side], base[background][side]), `${text} em ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  }
  for (const background of ['color-page', 'color-surface']) {
    expect(contrast(base['color-control'][side], base[background][side]), `borda em ${background}`).toBeGreaterThanOrEqual(3)
    expect(contrast(base['color-danger'][side], base[background][side]), `erro em ${background}`).toBeGreaterThanOrEqual(4.5)
  }
})

test.each(accents)('a cor %s é legível nos dois temas (WCAG AA)', (_name, accent) => {
  for (const side of [0, 1]) {
    expect(contrast(accent['on-fill'][side], accent.fill[side]), 'texto do botão').toBeGreaterThanOrEqual(4.5)
    expect(contrast(base['color-muted'][side], accent.soft[side]), 'tarefa concluída').toBeGreaterThanOrEqual(4.5)
    for (const background of ['color-page', 'color-surface', 'color-raised']) {
      expect(contrast(accent.accent[side], base[background][side]), `destaque em ${background}`).toBeGreaterThanOrEqual(4.5)
    }
    for (const background of ['color-page', 'color-surface']) {
      expect(contrast(accent.fill[side], base[background][side]), `botão em ${background}`).toBeGreaterThanOrEqual(3)
    }
  }
})
