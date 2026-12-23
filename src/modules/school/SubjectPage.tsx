import { CalendarX, FileText, NotebookText, Pencil } from '../../shared/icons.tsx'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { formatDay, useToday } from '../../shared/dates.ts'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { createItem, useItem, useItems } from '../../shared/db/items.ts'
import { moveToTrash } from '../../shared/db/trash.ts'
import { Screen } from '../../shared/Screen.tsx'
import { Empty, Meter, Pills, Row, Rows, Section, Stat, Stats } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useUndo } from '../../shared/useUndo.tsx'
import { absenceText, countdown, formatGrade, neededText, termNames } from './format.ts'
import { schoolForms } from './forms.tsx'
import { absences, average, needed, yearResult } from './grades.ts'
import { classesOn, plannedClasses, useSchool, weekdayNames } from './school.ts'

export function Component() {
  const { id = '' } = useParams()
  const subject = useItem('subject', id)
  const settings = useSchool()
  const slots = useItems('classSlot', id)
  const assessments = useItems('assessment', id)
  const missed = useItems('absence', id)
  const today = useToday()
  const { open, create } = useDialogs()
  const [chosen, setTerm] = useState<string>()
  const [save, error] = useSave()
  const { undoBar, offerUndo } = useUndo(save)
  if (subject === null) {
    return (
      <div className="screen pt-10">
        <Empty title="Esta matéria não está aqui" text="Ela pode estar na lixeira.">
          <Link to="/escola" className="button button-primary">
            Ver as matérias
          </Link>
        </Empty>
      </div>
    )
  }
  if (!subject || !settings || !slots || !assessments || !missed) return null

  const names = termNames(settings)
  const term = Math.min(Number(chosen ?? settings.currentTerm), settings.terms)
  const own = assessments.filter((item) => item.term === term).toSorted((a, b) => (a.day < b.day ? -1 : 1))
  const year = yearResult(assessments, settings)
  const total = missed.reduce((sum, { amount }) => sum + amount, 0)
  const absence = absences(plannedClasses(subject, slots, settings), settings.absenceLimit, total)
  const todayClasses = classesOn(today, slots, settings).length

  async function missToday() {
    const amount = Math.max(1, todayClasses)
    let created = ''
    if (await save(createItem('absence', { day: today, amount, reason: '' }, { parentId: id }).then((item) => (created = item.id))))
      offerUndo({ text: amount === 1 ? '1 falta anotada' : `${amount} faltas anotadas`, undo: () => moveToTrash(created) })
  }

  return (
    <Screen
      title={subject.name}
      text={[subject.teacher, subject.room].filter(Boolean).join(', ') || undefined}
      back={{ to: '/escola', label: 'Escola' }}
      cover={{ color: subject.color, art: 'school' }}
      action={
        <button type="button" onClick={() => open(subject.id)} className="button">
          <Pencil size={18} aria-hidden />
          Editar matéria
        </button>
      }
    >
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <Section title="Notas" onAdd={() => create('assessment', { parentId: id, term })}>
        {settings.terms > 1 && <Pills label="Período" options={Object.fromEntries(names.map((name, i) => [i + 1, name])) as Record<string, string>} value={String(term)} onChange={setTerm} />}
        <Stats>
          <Stat label={`Média do ${names[term - 1]}`} value={formatGrade(average(own, settings.method))} note={`Para passar: ${formatGrade(settings.pass)}`} />
          <Stat label="No que falta" value={<span className="block text-lg leading-snug">{neededText(needed(own, settings), settings.method === 'sum')}</span>} />
          <Stat label="Média do ano até agora" value={formatGrade(year.average)} />
          <Stat
            label="Nos períodos sem nota"
            value={<span className="block text-lg leading-snug">{year.neededPerTerm === null ? '-' : year.neededPerTerm === 0 ? 'Já atingiu a média do ano' : `Média ${formatGrade(year.neededPerTerm)} em cada um`}</span>}
          />
        </Stats>
        {own.length > 0 && (
          <div className="mt-4">
            <Rows label="Provas e trabalhos">
              {own.map((item) => (
                <Row
                  key={item.id}
                  title={item.title}
                  icon={item.type === 'exam' ? FileText : NotebookText}
                  color={subject.color}
                  onOpen={() => open(item.id)}
                  meta={
                    <>
                      <span>{formatDay(item.day, today)}</span>
                      {settings.method !== 'simple' && <span>{settings.method === 'sum' ? `Vale ${formatGrade(item.weight)}` : `Peso ${formatGrade(item.weight)}`}</span>}
                    </>
                  }
                  end={<span className="font-bold">{item.grade !== null ? formatGrade(item.grade) : item.day >= today ? countdown(item.day, today) : 'sem nota'}</span>}
                />
              ))}
            </Rows>
          </div>
        )}
      </Section>
      <Section title="Faltas" onAdd={() => create('absence', { parentId: id })}>
        <div className="card grid gap-3">
          <p className={`font-semibold ${absence.level === 'ok' ? '' : 'text-danger'}`}>
            {absence.level === 'warning' && 'Atenção: '}
            {absenceText(absence, total)}
          </p>
          {absence.limit > 0 ? (
            <Meter value={total} max={absence.limit} color={absence.level === 'ok' ? subject.color : 'danger'} label={absenceText(absence, total)} />
          ) : (
            <p className="text-sm text-muted">Monte a grade ou escreva as aulas previstas para ver o limite.</p>
          )}
          <button type="button" onClick={missToday} className="button justify-self-start">
            <CalendarX size={20} aria-hidden />
            Faltei hoje
          </button>
        </div>
        {missed.length > 0 && (
          <div className="mt-3">
            <Rows label="Faltas">
              {missed
                .toSorted((a, b) => (a.day < b.day ? 1 : -1))
                .map((item) => (
                  <Row key={item.id} title={`${formatDay(item.day, today)}, ${item.amount} ${item.amount === 1 ? 'aula' : 'aulas'}`} meta={item.reason || undefined} onOpen={() => open(item.id)} />
                ))}
            </Rows>
          </div>
        )}
      </Section>
      <Section title="Aulas" onAdd={() => create('classSlot', { parentId: id })}>
        {slots.length === 0 ? (
          <p className="card text-muted">Nenhuma aula na grade.</p>
        ) : (
          <Rows label="Aulas">
            {slots
              .toSorted((a, b) => a.weekday - b.weekday || (a.start < b.start ? -1 : 1))
              .map((slot) => (
                <Row key={slot.id} title={weekdayNames[slot.weekday]} meta={`${slot.start} às ${slot.end}${slot.room ? `, ${slot.room}` : ''}`} onOpen={() => open(slot.id)} />
              ))}
          </Rows>
        )}
      </Section>
      {subject.materials.length > 0 && (
        <Section title="O que levar">
          <p className="card">{subject.materials.join(', ')}</p>
        </Section>
      )}
      <Dialogs forms={schoolForms(settings)} />
      {undoBar}
    </Screen>
  )
}
