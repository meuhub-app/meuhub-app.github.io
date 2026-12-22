import type { Item } from '../../shared/db/items.ts'

type Assessment = Pick<Item<'assessment'>, 'grade' | 'weight' | 'term'>

export const schoolDefaults = {
  /** simple: média comum. weighted: com pesos. sum: soma de pontos. */
  method: 'weighted' as 'simple' | 'weighted' | 'sum',
  max: 10,
  pass: 6,
  terms: 4,
  termName: 'bimestre' as 'bimestre' | 'trimestre' | 'semestre',
  currentTerm: 1,
  /** Peso de cada período na média final. */
  termWeights: [] as string[],
  absenceLimit: 25,
  start: null as string | null,
  end: null as string | null,
}
export type SchoolSettings = typeof schoolDefaults
type Rules = Pick<SchoolSettings, 'method' | 'max' | 'pass'>

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
/** Uma casa, para cima: 6,66 vira 6,7, porque 6,6 não bastaria. */
export const roundUp = (value: number) => Math.ceil(Number((value * 10).toFixed(6))) / 10

/** Média do que já tem nota. Nota não lançada não é zero: fica fora da conta. Nula se não há nenhuma. */
export function average(assessments: Assessment[], method: Rules['method']) {
  const graded = assessments.filter(({ grade }) => grade !== null)
  if (graded.length === 0) return null
  const grades = graded.map(({ grade }) => grade!)
  if (method === 'sum') return sum(grades)
  if (method === 'simple') return sum(grades) / grades.length
  const weight = sum(graded.map((item) => item.weight))
  return weight > 0 ? sum(graded.map((item) => item.grade! * item.weight)) / weight : null
}

export type Needed =
  /** Não falta nenhuma avaliação. */
  | { state: 'closed'; passed: boolean }
  /** Já atingiu a média, mesmo tirando zero no que falta. */
  | { state: 'passed' }
  | { state: 'impossible'; needed: number; most: number }
  | { state: 'needs'; needed: number; most: number }

/** A nota necessária em cada avaliação que falta. Na soma de pontos, quantos pontos faltam ao todo. */
export function needed(assessments: Assessment[], { method, max, pass }: Rules): Needed | null {
  if (assessments.length === 0) return null
  const pending = assessments.filter(({ grade }) => grade === null)
  const graded = assessments.filter(({ grade }) => grade !== null)
  if (pending.length === 0) return { state: 'closed', passed: average(graded, method)! >= pass - 1e-9 }

  const weightOf = (item: Assessment) => (method === 'simple' ? 1 : item.weight)
  const left = sum(pending.map(weightOf))
  const missing =
    method === 'sum'
      ? pass - sum(graded.map(({ grade }) => grade!))
      : left > 0
        ? (pass * sum(assessments.map(weightOf)) - sum(graded.map((item) => item.grade! * weightOf(item)))) / left
        : pass
  const most = method === 'sum' ? left : max
  if (missing <= 1e-9) return { state: 'passed' }
  return { state: missing > most + 1e-9 ? 'impossible' : 'needs', needed: roundUp(missing), most }
}

export function termWeight({ termWeights }: Pick<SchoolSettings, 'termWeights'>, term: number) {
  const weight = Number((termWeights[term - 1] ?? '1').replace(',', '.'))
  return Number.isFinite(weight) && weight >= 0 ? weight : 1
}

/** Média do ano até agora e quanto falta nos períodos sem nenhuma nota, se os outros ficarem como estão. */
export function yearResult(assessments: Assessment[], settings: SchoolSettings) {
  const terms = Array.from({ length: settings.terms }, (_, i) => ({
    term: i + 1,
    weight: termWeight(settings, i + 1),
    average: average(assessments.filter(({ term }) => term === i + 1), settings.method),
  }))
  const known = terms.filter((term) => term.average !== null)
  const left = terms.filter((term) => term.average === null)
  const weight = sum(known.map((term) => term.weight))
  const points = sum(known.map((term) => term.average! * term.weight))
  const leftWeight = sum(left.map((term) => term.weight))
  const missing = leftWeight > 0 ? (settings.pass * (weight + leftWeight) - points) / leftWeight : null
  return {
    terms,
    average: weight > 0 ? points / weight : null,
    left: left.length,
    /** Nulo se não falta nenhum período, ou se nada foi lançado ainda. */
    neededPerTerm: missing === null || weight === 0 ? null : Math.max(0, roundUp(missing)),
  }
}

/** O aviso chega em 75% do limite, antes de ser tarde. */
export function absences(planned: number, limitPercent: number, missed: number) {
  const limit = Math.floor((planned * limitPercent) / 100)
  const level = missed > limit ? 'over' : missed >= limit * 0.75 && missed > 0 ? 'warning' : 'ok'
  return { limit, left: Math.max(0, limit - missed), level: level as 'ok' | 'warning' | 'over' }
}
