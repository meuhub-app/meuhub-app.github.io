import { expect, test } from 'vitest'
import css from './index.css?raw'

type Pair = [light: string, dark: string]

/** Cor única vale para os dois temas. */
function colorsIn(block: string): Record<string, Pair> {
  const found = block.matchAll(/--([\w-]+): (?:light-dark\((#\w{6}), (#\w{6})\)|(#\w{6}));/g)
  return Object.fromEntries([...found].map(([, name, light, dark, both]) => [name, [light ?? both, dark ?? both]]))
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

const base = colorsIn(css.slice(css.indexOf('@theme static'), css.indexOf('/* Cada cor')))
const accents = [...css.matchAll(/\[data-accent='(\w+)'\] \{([^}]+)\}/g)].map(([, name, block]) => [name, colorsIn(block)] as const)
const papers = ['color-page', 'color-surface', 'color-raised']

test('as três cores de destaque existem', () => {
  expect(accents.map(([name]) => name)).toEqual(['orange', 'blue', 'green'])
})

test('textos e bordas são legíveis nos dois temas (WCAG AA)', () => {
  for (const side of [0, 1]) {
    for (const background of [...papers, 'color-danger-soft']) {
      for (const text of ['color-ink', 'color-muted']) {
        expect(contrast(base[text][side], base[background][side]), `${text} em ${background}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    for (const background of ['color-page', 'color-surface', 'color-danger-soft']) {
      expect(contrast(base['color-danger'][side], base[background][side]), `erro em ${background}`).toBeGreaterThanOrEqual(4.5)
    }
    for (const background of ['color-page', 'color-surface']) {
      expect(contrast(base['color-control'][side], base[background][side]), `borda em ${background}`).toBeGreaterThanOrEqual(3)
    }
  }
})

test.each(['done', 'blue', 'violet', 'pink', 'amber', 'cyan', 'coral'])('o que vai em cima da cor viva %s é legível', (name) => {
  expect(contrast(base['color-on-bright'][0], base[`color-${name}`][0])).toBeGreaterThanOrEqual(4.5)
})

test.each(accents)('a cor de destaque %s é legível nos dois temas (WCAG AA)', (_name, accent) => {
  for (const side of [0, 1]) {
    expect(contrast(base['color-on-bright'][side], accent.fill[side]), 'em cima da cor viva').toBeGreaterThanOrEqual(4.5)
    expect(contrast(base['color-ink'][side], accent.soft[side]), 'aviso').toBeGreaterThanOrEqual(4.5)
    expect(contrast(accent.accent[side], accent.soft[side]), 'menu aberto').toBeGreaterThanOrEqual(4.5)
    for (const background of papers) {
      expect(contrast(accent.accent[side], base[background][side]), `destaque em ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})
