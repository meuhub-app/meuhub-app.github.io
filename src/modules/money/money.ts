import { addMonths, differenceInCalendarDays, parseISO } from 'date-fns'
import { dayOf, plusDays } from '../../shared/dates.ts'
import { db } from '../../shared/db/db.ts'
import { listItems, putItem, type Item } from '../../shared/db/items.ts'
import { readSettings, saveSettings } from '../../shared/db/settings.ts'
import { derivedId } from '../../shared/ids.ts'
import { parseMoney } from '../../shared/money.ts'
import { datesBetween } from '../../shared/repeat.ts'
import { plain } from '../../shared/text.ts'

export type Transaction = Item<'transaction'>
const usual = ['Lanche', 'Transporte', 'Passeio', 'Jogos', 'Roupas', 'Presente', 'Escola', 'Mesada']

/** As categorias que a pessoa já usou, e as mais comuns. */
export function categoriesOf(used: { category: string }[]) {
  const names = new Map([...usual, ...used.map(({ category }) => category)].map((name) => [plain(name), name]))
  return [...names.values()].toSorted((a, b) => a.localeCompare(b, 'pt-BR'))
}

const spending = /^\s*(gastei|paguei|recebi)\s+(?:R\$\s*)?(\d[\d.,]*)(?:\s*(?:reais|real)(?!\p{L}))?(?:\s+(.*))?$/iu

/** "gastei 12,50 lanche" → gasto de R$ 12,50 em Lanche, hoje. */
export function readSpending(text: string, today: string, categories: string[]) {
  const [, verb, value, after = ''] = text.match(spending) ?? []
  const cents = value ? parseMoney(value) : null
  if (!cents) return null
  let rest = after.trim()
  const when = rest.match(/(?:^|\s)(hoje|ontem)$/i)
  if (when) rest = rest.slice(0, when.index).trim()
  rest = rest.replace(/^(?:com|em|no|na|nos|nas|de|do|da|o|a|um|uma)\s+/i, '')
  // Primeiro uma categoria conhecida, que pode ter várias palavras. Senão, a primeira palavra.
  const known = categories.toSorted((a, b) => b.length - a.length).find((name) => `${plain(rest)} `.startsWith(`${plain(name)} `))
  const word = known ? rest.slice(0, known.length) : rest.split(/\s+/)[0]
  return {
    type: verb.toLowerCase() === 'recebi' ? 'in' : 'out',
    cents,
    category: known ?? (word ? word[0].toLocaleUpperCase('pt-BR') + word.slice(1) : 'Outros'),
    day: when?.[1].toLowerCase() === 'ontem' ? plusDays(today, -1) : today,
    note: rest.slice(word.length).trim(),
  }
}

export async function understandSpending(text: string, today: string) {
  return spending.test(text) ? readSpending(text, today, categoriesOf(await listItems('transaction'))) : null
}

export const sum = (list: { cents: number }[]) => list.reduce((total, { cents }) => total + cents, 0)
/** `month` é "2027-03"; com "2027", vale o ano. */
export const inMonth = (list: Transaction[], month: string, type: Transaction['type']) => list.filter((item) => item.type === type && item.day.startsWith(month))
export const otherMonth = (month: string, amount: number) => dayOf(addMonths(parseISO(`${month}-01`), amount)).slice(0, 7)

/** Maiúsculas e acentos não separam uma categoria em duas. */
export function byCategory(list: Transaction[]) {
  const groups = new Map<string, { category: string; cents: number }>()
  for (const { category, cents } of list) {
    const key = plain(category)
    groups.set(key, { category: groups.get(key)?.category ?? category, cents: (groups.get(key)?.cents ?? 0) + cents })
  }
  return [...groups.values()].toSorted((a, b) => b.cents - a.cents)
}

export function budgetLevel(spent: number, limit: number) {
  if (spent >= limit) return 'over'
  return spent * 100 >= limit * 80 ? 'near' : 'ok'
}

/** Quanto falta para o objetivo, e quanto guardar por semana até o prazo. */
export function savingPlan({ target, saved, day }: Pick<Item<'goal'>, 'target' | 'saved' | 'day'>, today: string) {
  const missing = Math.max(0, target - saved)
  if (!day || missing === 0) return { missing, weekly: null }
  const weeks = Math.max(1, Math.ceil(differenceInCalendarDays(parseISO(day), parseISO(today)) / 7))
  return { missing, weekly: Math.ceil(missing / weeks) }
}

/** Quanto uma conta que se repete pesa em um mês comum. */
export function monthlyCents({ cents, repeat: { unit, every, weekdays } }: Pick<Item<'recurring'>, 'cents' | 'repeat'>) {
  const times = { day: 365 / 12, week: (52 / 12) * Math.max(1, weekdays.length), month: 1, year: 1 / 12 }[unit]
  return Math.round((cents * times) / every)
}

const LAUNCHED = 'money-launched'

/**
 * Lança o que venceu até hoje. Cada ocorrência tem um id calculado (conta + dia), então não entra duas vezes,
 * nem em dois aparelhos. O último dia conferido fica guardado: mudar a data da conta não relança o passado,
 * e um lançamento que a pessoa apagou não volta.
 */
export async function launchDue(today: string) {
  const checked = await readSettings<Record<string, string>>(LAUNCHED, {})
  const news: Record<string, string> = {}
  for (const { id, type, cents, category, note, repeat, until } of await listItems('recurring')) {
    if (checked[id] >= today) continue
    const from = checked[id] ? plusDays(checked[id], 1) : repeat.anchor
    const to = until && until < today ? until : today
    for (const day of from <= to ? datesBetween(repeat, from, to) : []) {
      const key = await derivedId(`recurring ${id} ${day}`)
      if ((await db.items.get(key)) || (await db.tombstones.get(key))) continue
      await putItem(key, 'transaction', { type, cents, category, day, note })
    }
    news[id] = today
  }
  if (Object.keys(news).length > 0) await saveSettings(LAUNCHED, {}, news)
}
