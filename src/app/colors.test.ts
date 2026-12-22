import { expect, test } from 'vitest'
import css from './index.css?raw'

type Pair = [light: string, dark: string]

/** Cor única vale para os dois temas. */
function colorsIn(block: string): Record<string, Pair> {
  const color = String.raw`#\w{6}|oklch\([^()]*(?:var\(--hue\))?\)`
  const found = block.matchAll(new RegExp(`--([\\w-]+): (?:light-dark\\((${color}), (${color})\\)|(#\\w{6}));`, 'g'))
  return Object.fromEntries([...found].map(([, name, light, dark, both]) => [name, [light ?? both, dark ?? both]]))
}

function luminance(color: string) {
  const [r, g, b] = color.startsWith('#') ? fromHex(color) : fromOklch(color)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function fromHex(hex: string) {
  return [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
}

/** Contas do padrão CSS Color 4: oklch para sRGB linear. */
function fromOklch(color: string) {
  const [light, chroma, hue] = color.match(/[\d.]+/g)!.map(Number)
  const a = chroma * Math.cos((hue * Math.PI) / 180)
  const b = chroma * Math.sin((hue * Math.PI) / 180)
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)))
}

function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

const paper = css.slice(css.indexOf('@theme static'), css.indexOf('/* Cada cor'))
const accents = [...css.matchAll(/\[data-accent='(\w+)'\] \{([^}]+)\}/g)].map(([, name, block]) => {
  // O papel muda um pouco com a cor escolhida: cada uma é conferida com o seu.
  const hue = block.match(/--hue: (\d+)/)![1]
  return [name, colorsIn(paper.replaceAll('var(--hue)', hue)), colorsIn(block)] as const
})

test('as três cores de destaque existem', () => {
  expect(accents.map(([name]) => name)).toEqual(['blue', 'green', 'orange'])
})

test.each(accents)('com a cor %s, textos e bordas da folha são legíveis nos dois temas (WCAG AA)', (_name, base) => {
  for (const side of [0, 1]) {
    for (const background of ['color-page', 'color-surface', 'color-raised']) {
      for (const text of ['color-ink', 'color-muted']) {
        expect(contrast(base[text][side], base[background][side]), `${text} em ${background}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    for (const background of ['color-page', 'color-surface']) {
      expect(contrast(base['color-control'][side], base[background][side]), `borda em ${background}`).toBeGreaterThanOrEqual(3)
      expect(contrast(base['color-danger'][side], base[background][side]), `erro em ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test.each(accents)('a capa e o marca-texto da cor %s são legíveis (WCAG AA)', (_name, _base, accent) => {
  expect(contrast('#ffffff', accent.cover[0]), 'texto na capa').toBeGreaterThanOrEqual(4.5)
  expect(contrast(accent['cover-muted'][0], accent.cover[0]), 'texto menor na capa').toBeGreaterThanOrEqual(4.5)
  expect(contrast(accent['on-mark'][0], accent.mark[0]), 'texto no marca-texto').toBeGreaterThanOrEqual(4.5)
  expect(contrast(accent.mark[0], accent.cover[0]), 'botão na capa').toBeGreaterThanOrEqual(3)
})

test.each(accents)('a cor %s é legível nos dois temas (WCAG AA)', (_name, base, accent) => {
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
