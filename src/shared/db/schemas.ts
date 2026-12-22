import { z } from 'zod'

// O formato de tudo o que o app guarda. Vale para gravar e para importar backup:
// assim, o que está no banco sempre cabe em um backup.
// Campo novo em um tipo já publicado = nova versão do banco, com migração e teste.

export const moment = z.iso.datetime({ precision: 3 })
const day = z.iso.date()
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const filled = z.string().regex(/\S/)
const text = z.string()
const texts = z.array(filled)
const amount = z.number().min(0)
const whole = z.int().min(0)
const color = z.enum(['blue', 'violet', 'pink', 'amber', 'cyan', 'coral'])
const level = z.enum(['high', 'medium', 'low'])
const parts = z.array(z.strictObject({ id: z.uuid(), title: filled, done: z.boolean() }))
const repeat = z.strictObject({
  unit: z.enum(['day', 'week', 'month', 'year']),
  every: z.int().min(1).max(999),
  weekdays: z.array(z.int().min(0).max(6)),
  anchor: day,
})

const base = z.strictObject({
  id: z.uuid(),
  createdAt: moment,
  updatedAt: moment,
  deletedAt: moment.nullable(),
  deletedWith: z.uuid().nullable(),
  tags: z.array(z.string()),
  favorite: z.boolean(),
})

export const taskSchema = base
  .extend({
    title: filled,
    description: text,
    dueDate: day.nullable(),
    dueTime: time.nullable(),
    priority: level.nullable(),
    listId: z.uuid().nullable(),
    subtasks: parts,
    repeat: repeat.nullable(),
    seriesId: z.uuid().nullable(),
    priorityDay: day.nullable(),
    status: z.enum(['todo', 'done']),
    completedAt: moment.nullable(),
    projectId: z.uuid().nullable(),
    column: z.uuid().nullable(),
  })
  .refine((task) => (task.status === 'done') === (task.completedAt !== null))
export const listSchema = base.extend({ name: filled })
export const tombstoneSchema = z.strictObject({ id: z.uuid(), deletedAt: moment })

/** Os campos de cada tipo de item. O item pai (matéria, baralho, projeto...) fica em `parentId`. */
export const fields = {
  settings: z.strictObject({
    key: filled,
    values: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(z.string())])),
  }),
  pet: z.strictObject({
    name: filled,
    species: z.enum(['cat', 'dog', 'capybara', 'dragon']),
    since: moment,
    until: moment.nullable(),
    peak: whole,
  }),

  folder: z.strictObject({ name: filled }),
  note: z.strictObject({ title: text, content: text, day: day.nullable() }),
  file: z.strictObject({ name: filled, type: text, size: whole }),

  subject: z.strictObject({
    name: filled,
    color,
    teacher: text,
    room: text,
    materials: texts,
    plannedClasses: whole.nullable(),
  }),
  classSlot: z.strictObject({ weekday: z.int().min(0).max(6), start: time, end: time, room: text }),
  assessment: z.strictObject({
    title: filled,
    type: z.enum(['exam', 'work']),
    day,
    time: time.nullable(),
    weight: amount,
    grade: amount.nullable(),
    term: z.int().min(1).max(6),
    contents: parts,
    members: z.array(z.strictObject({ id: z.uuid(), name: filled, part: text })),
    notes: text,
  }),
  absence: z.strictObject({ day, amount: z.int().min(1), reason: text }),
  event: z.strictObject({
    title: filled,
    day,
    start: time.nullable(),
    end: time.nullable(),
    place: text,
    notes: text,
    color,
    repeat: repeat.nullable(),
    until: day.nullable(),
    except: z.array(day),
  }),

  deck: z.strictObject({ name: filled, color }),
  card: z.strictObject({ front: filled, back: filled, due: day, interval: whole, ease: amount, reps: whole }),
  session: z.strictObject({ day, start: moment, minutes: whole, type: z.enum(['focus', 'review', 'other']) }),
  quiz: z.strictObject({ name: filled }),
  question: z.strictObject({ prompt: filled, options: texts, answer: whole, explanation: text }),
  mistake: z.strictObject({ prompt: filled, answer: text, why: text, reviewed: z.boolean() }),
  essay: z.strictObject({ theme: filled, text, day, criteria: z.enum(['enem', 'single']), scores: z.array(amount.nullable()) }),
  mock: z.strictObject({
    title: filled,
    day,
    areas: z.array(z.strictObject({ name: filled, right: whole, total: whole })),
  }),
  topic: z.strictObject({ title: filled, area: filled, done: z.boolean() }),

  project: z.strictObject({
    name: filled,
    description: text,
    color,
    status: z.enum(['active', 'paused', 'done']),
    template: z.enum(['none', 'roblox']),
    columns: z.array(z.strictObject({ id: z.uuid(), name: filled })).min(1),
    steps: parts,
    changes: z.array(z.strictObject({ id: z.uuid(), version: filled, day, text })),
    links: z.array(z.strictObject({ id: z.uuid(), title: filled, url: z.url({ protocol: /^https?$/ }) })),
    palette: z.array(z.string().regex(/^#[0-9a-f]{6}$/i)),
  }),
  bug: z.strictObject({ title: filled, steps: text, severity: level, status: z.enum(['open', 'testing', 'fixed']) }),
  idea: z.strictObject({ title: filled, text }),
  snippet: z.strictObject({ title: filled, language: text, code: text }),
  gameItem: z.strictObject({
    name: filled,
    type: z.enum(['mechanic', 'item', 'map']),
    robux: whole.nullable(),
    description: text,
  }),

  habit: z.strictObject({
    name: filled,
    color,
    /** Dias por semana. 7 é todo dia. */
    target: z.int().min(1).max(7),
    restDays: z.int().min(0).max(6),
    since: day,
  }),
  habitLog: z.strictObject({ day }),

  water: z.strictObject({ day, ml: whole }),
  sleep: z.strictObject({ day, start: time, end: time, quality: z.int().min(1).max(5) }),
  exercise: z.strictObject({ day, type: filled, minutes: whole, notes: text }),
  appointment: z.strictObject({ title: filled, day, time: time.nullable(), place: text, notes: text }),
  medicine: z.strictObject({ name: filled, dose: text, times: z.array(time).min(1), notes: text, active: z.boolean() }),
  medicineLog: z.strictObject({ day, time }),
  routine: z.strictObject({ name: filled, period: z.enum(['morning', 'night', 'other']), steps: parts }),
  routineLog: z.strictObject({ day, done: z.array(z.uuid()) }),

  transaction: z.strictObject({ type: z.enum(['in', 'out']), cents: whole, category: filled, day, note: text }),
  recurring: z.strictObject({
    type: z.enum(['in', 'out']),
    cents: whole,
    category: filled,
    note: text,
    subscription: z.boolean(),
    repeat,
    until: day.nullable(),
  }),
  budget: z.strictObject({ category: filled, cents: whole }),
  goal: z.strictObject({ name: filled, target: whole, saved: whole, day: day.nullable() }),
  wish: z.strictObject({ name: filled, cents: whole.nullable(), link: text, done: z.boolean() }),

  media: z.strictObject({
    title: filled,
    type: z.enum(['movie', 'series', 'anime', 'book', 'game']),
    status: z.enum(['want', 'doing', 'done', 'stopped']),
    progress: whole,
    total: whole.nullable(),
    score: amount.nullable(),
    genre: text,
    comment: text,
  }),

  person: z.strictObject({ name: filled, birthday: day.nullable(), yearKnown: z.boolean(), gifts: parts, notes: text }),
  loan: z.strictObject({
    what: filled,
    cents: whole.nullable(),
    direction: z.enum(['lent', 'borrowed']),
    who: filled,
    day,
    due: day.nullable(),
    returned: z.boolean(),
  }),
  hangout: z.strictObject({
    title: filled,
    day: day.nullable(),
    people: texts,
    options: z.array(z.strictObject({ id: z.uuid(), name: filled, cents: whole, votes: whole })),
    chosen: z.uuid().nullable(),
    notes: text,
  }),

  chore: z.strictObject({ name: filled, every: z.int().min(1).max(999), last: day.nullable(), who: text }),
  shopping: z.strictObject({ name: filled, amount: text, section: text, bought: z.boolean() }),
  recipe: z.strictObject({
    name: filled,
    minutes: whole.nullable(),
    servings: whole.nullable(),
    ingredients: texts,
    steps: texts,
    link: text,
  }),
  belonging: z.strictObject({
    name: filled,
    place: text,
    cents: whole.nullable(),
    boughtDay: day.nullable(),
    warranty: day.nullable(),
    notes: text,
  }),
  packing: z.strictObject({ name: filled, items: parts }),
  trip: z.strictObject({
    name: filled,
    place: text,
    start: day,
    end: day,
    plan: z.array(z.strictObject({ id: z.uuid(), day, text: filled })),
    notes: text,
  }),

  capsule: z.strictObject({ title: filled, text, openDay: day }),
  memory: z.strictObject({ title: filled, day, text }),
  place: z.strictObject({ name: filled, country: text, day: day.nullable(), notes: text }),
}

type FieldSchemas = typeof fields
export type Kind = keyof FieldSchemas
export type Fields = { [K in Kind]: z.infer<FieldSchemas[K]> }

const schemas = Object.fromEntries(
  Object.entries(fields).map(([kind, shape]) => [
    kind,
    base.extend({ kind: z.literal(kind), parentId: z.uuid().nullable() }).extend(shape.shape),
  ]),
) as Record<string, z.ZodType>

/** Confere um item. Se algo estiver fora do formato, dá erro e nada é gravado. */
export function checkItem(item: { kind: string }) {
  if (!Object.hasOwn(schemas, item.kind)) throw new Error(`Tipo desconhecido: ${item.kind}`)
  schemas[item.kind].parse(item)
}

export const itemSchema = z.looseObject({ kind: z.string() }).superRefine((item, context) => {
  const result = Object.hasOwn(schemas, item.kind) ? schemas[item.kind].safeParse(item) : undefined
  if (!result?.success) context.addIssue({ code: 'custom', message: result?.error.message ?? `Tipo desconhecido: ${item.kind}` })
})
