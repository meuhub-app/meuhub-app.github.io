import { eachDayOfInterval, getDay, parseISO } from 'date-fns'
import { dayOf, plusDays } from '../../shared/dates.ts'
import { listItems, updateItem, type Item } from '../../shared/db/items.ts'
import { readSettings, saveSettings, useSettings } from '../../shared/db/settings.ts'
import type { CalendarItem } from '../../shared/module.ts'
import { parsePhrase } from '../../shared/phrase.ts'
import { plain } from '../../shared/text.ts'
import { schoolDefaults, type SchoolSettings } from './grades.ts'

export type Subject = Item<'subject'>
export type Slot = Item<'classSlot'>
export type Assessment = Item<'assessment'>

const KEY = 'school'
const WEEKS = 40
export const readSchool = () => readSettings(KEY, schoolDefaults)
export const useSchool = () => useSettings(KEY, schoolDefaults)
export const saveSchool = (changes: Partial<SchoolSettings>) => saveSettings(KEY, schoolDefaults, changes)

export const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

/** Dentro do ano letivo, se a pessoa disse quando ele começa e termina. */
const inYear = ({ start, end }: SchoolSettings, day: string) => (!start || day >= start) && (!end || day <= end)

export function classesOn(day: string, slots: Slot[], settings: SchoolSettings) {
  const weekday = getDay(parseISO(day))
  return inYear(settings, day) ? slots.filter((slot) => slot.weekday === weekday).toSorted((a, b) => (a.start < b.start ? -1 : 1)) : []
}

/** O próximo dia com aula depois de hoje, até uma semana à frente. */
export function nextSchoolDay(today: string, slots: Slot[], settings: SchoolSettings) {
  for (let ahead = 1; ahead <= 7; ahead++) {
    const day = plusDays(today, ahead)
    const classes = classesOn(day, slots, settings)
    if (classes.length > 0) return { day, classes }
  }
  return null
}

/** Aulas previstas no ano: pelas datas do ano letivo ou, sem elas, 40 semanas. Vale o número que a pessoa escreveu, se houver. */
export function plannedClasses(subject: Subject, slots: Slot[], { start, end }: SchoolSettings) {
  if (subject.plannedClasses !== null) return subject.plannedClasses
  const own = slots.filter(({ parentId }) => parentId === subject.id)
  if (!start || !end || end < start) return own.length * WEEKS
  const days = eachDayOfInterval({ start: parseISO(start), end: parseISO(end) }).map((date) => date.getDay())
  return own.reduce((total, slot) => total + days.filter((day) => day === slot.weekday).length, 0)
}

export function materialsFor(classes: Slot[], subjects: Subject[]) {
  return [...new Set(classes.map(({ parentId }) => parentId))]
    .map((id) => subjects.find((subject) => subject.id === id))
    .filter((subject) => subject !== undefined)
    .filter(({ materials }) => materials.length > 0)
}

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  const [subjects, slots, assessments, settings] = await Promise.all([listItems('subject'), listItems('classSlot'), listItems('assessment'), readSchool()])
  const subjectOf = (id: string | null) => subjects.find((subject) => subject.id === id)
  const items: CalendarItem[] = assessments
    .filter(({ day }) => day >= from && day <= to)
    .map((item) => ({
      id: item.id,
      day: item.day,
      time: item.time,
      title: `${item.title}${subjectOf(item.parentId) ? `, ${subjectOf(item.parentId)!.name}` : ''}`,
      label: item.type === 'exam' ? 'Prova' : 'Trabalho',
      color: subjectOf(item.parentId)?.color ?? 'coral',
      to: `/escola?aba=provas&abrir=${item.id}`,
      done: item.grade !== null,
      move: async (day, time) => {
        await updateItem<'assessment'>(item.id, { day, ...(time && { time }) })
        return () => updateItem<'assessment'>(item.id, { day: item.day, time: item.time })
      },
    }))
  for (let day = from; day <= to; day = plusDays(day, 1)) {
    for (const slot of classesOn(day, slots, settings)) {
      const subject = subjectOf(slot.parentId)
      if (!subject) continue
      items.push({ id: `${slot.id} ${day}`, day, time: slot.start, end: slot.end, title: subject.name, label: 'Aula', color: subject.color, to: `/escola/${subject.id}`, silent: true })
    }
  }
  return items
}

/** "prova de história sexta": só vale se a matéria já existe. Senão, a frase continua sendo uma tarefa. */
export async function understandAssessment(text: string, today = dayOf()) {
  const type = text.match(/^\s*(prova|teste|trabalho)\b/i)?.[1]
  if (!type) return null
  const { title, dueDate, dueTime, tags } = parsePhrase(text, today)
  const words = ` ${plain(title)} `
  // O nome mais comprido primeiro: "História da Arte" antes de "História".
  const subject = (await listItems('subject')).toSorted((a, b) => b.name.length - a.name.length).find(({ name }) => words.includes(` ${plain(name)} `))
  if (!subject) return null
  const { currentTerm } = await readSchool()
  return {
    title: title[0].toUpperCase() + title.slice(1),
    type: /^trabalho$/i.test(type) ? 'work' : 'exam',
    parentId: subject.id,
    term: currentTerm,
    tags,
    ...(dueDate && { day: dueDate }),
    ...(dueTime && { time: dueTime }),
  }
}
