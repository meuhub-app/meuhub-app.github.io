interface Unit {
  name: string
  /** Quanto vale na unidade base do grupo. */
  factor: number
}

/** Temperatura fica à parte, porque os zeros são diferentes. */
export const units = {
  length: {
    name: 'Comprimento',
    units: { mm: ['milímetro', 0.001], cm: ['centímetro', 0.01], m: ['metro', 1], km: ['quilômetro', 1000], in: ['polegada', 0.0254], ft: ['pé', 0.3048], yd: ['jarda', 0.9144], mi: ['milha', 1609.344] },
  },
  mass: { name: 'Massa', units: { mg: ['miligrama', 0.001], g: ['grama', 1], kg: ['quilograma', 1000], t: ['tonelada', 1_000_000], oz: ['onça', 28.349523125], lb: ['libra', 453.59237] } },
  temperature: { name: 'Temperatura', units: { c: ['Celsius', 1], f: ['Fahrenheit', 1], k: ['Kelvin', 1] } },
  volume: { name: 'Volume', units: { ml: ['mililitro', 0.001], l: ['litro', 1], cm3: ['centímetro cúbico', 0.001], m3: ['metro cúbico', 1000], cup: ['xícara (240 ml)', 0.24], spoon: ['colher de sopa (15 ml)', 0.015], tea: ['colher de chá (5 ml)', 0.005], gal: ['galão americano', 3.785411784] } },
  area: { name: 'Área', units: { cm2: ['centímetro quadrado', 0.0001], m2: ['metro quadrado', 1], ha: ['hectare', 10_000], km2: ['quilômetro quadrado', 1_000_000] } },
  speed: { name: 'Velocidade', units: { ms: ['metro por segundo', 1], kmh: ['quilômetro por hora', 1 / 3.6], mph: ['milha por hora', 0.44704], kn: ['nó', 1852 / 3600] } },
  time: { name: 'Tempo', units: { s: ['segundo', 1], min: ['minuto', 60], h: ['hora', 3600], d: ['dia', 86_400], w: ['semana', 604_800], y: ['ano de 365 dias', 31_536_000] } },
  energy: { name: 'Energia', units: { j: ['joule', 1], kj: ['quilojoule', 1000], cal: ['caloria', 4.184], kcal: ['quilocaloria', 4184], kwh: ['quilowatt-hora', 3_600_000] } },
  data: { name: 'Dados', units: { b: ['byte', 1], kb: ['kilobyte (1.000)', 1000], mb: ['megabyte', 1e6], gb: ['gigabyte', 1e9], tb: ['terabyte', 1e12], kib: ['kibibyte (1.024)', 1024], mib: ['mebibyte', 1024 ** 2], gib: ['gibibyte', 1024 ** 3], bit: ['bit', 1 / 8] } },
} satisfies Record<string, { name: string; units: Record<string, [string, number]> }>
export type Group = keyof typeof units

export function unitsOf(group: Group): Record<string, Unit> {
  return Object.fromEntries(Object.entries(units[group].units as Record<string, [string, number]>).map(([id, [name, factor]]) => [id, { name, factor }]))
}

export function convert(value: number, group: Group, from: string, to: string) {
  if (group === 'temperature') return clean(fromCelsius(toCelsius(value, from), to))
  const list = unitsOf(group)
  return clean((value * list[from].factor) / list[to].factor)
}

const toCelsius = (value: number, unit: string) => (unit === 'f' ? ((value - 32) * 5) / 9 : unit === 'k' ? value - 273.15 : value)
const fromCelsius = (value: number, unit: string) => (unit === 'f' ? (value * 9) / 5 + 32 : unit === 'k' ? value + 273.15 : value)
const clean = (value: number) => Number(value.toPrecision(12))
