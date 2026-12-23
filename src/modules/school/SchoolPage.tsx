import { Backpack, FileText, NotebookText } from '../../shared/icons.tsx'
import { Link } from 'react-router'
import { backgrounds } from '../../shared/colors.ts'
import { formatDay, useToday } from '../../shared/dates.ts'
import { AutoForm, Dialogs, type FormField } from '../../shared/Dialogs.tsx'
import { useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { Empty, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { useSave } from '../../shared/useSave.ts'
import { useTab } from '../../shared/useTab.tsx'
import { absenceText, countdown, formatGrade, neededText, termNames } from './format.ts'
import { schoolForms } from './forms.tsx'
import { absences, average, needed, type SchoolSettings } from './grades.ts'
import { classesOn, materialsFor, nextSchoolDay, plannedClasses, saveSchool, useSchool, weekdayNames, type Assessment, type Slot, type Subject } from './school.ts'

const tabs = { materias: 'Matérias', grade: 'Grade', provas: 'Provas', ajustes: 'Como calcular' }

export function Component() {
  const [tab, nav] = useTab(tabs)
  const settings = useSchool()
  const subjects = useItems('subject')
  const slots = useItems('classSlot')
  const assessments = useItems('assessment')
  const today = useToday()
  const [save, error] = useSave()
  if (!settings || !subjects || !slots || !assessments) return null
  const data = { settings, subjects, slots, assessments, today }
  const classes = classesOn(today, slots, settings).length

  return (
    <Screen
      title="Escola"
      text={classes === 0 ? 'Nenhuma aula hoje' : classes === 1 ? '1 aula hoje' : `${classes} aulas hoje`}
      cover={{ color: 'amber', art: 'school' }}
    >
      {nav}
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {tab === 'materias' && <Subjects {...data} />}
      {tab === 'grade' && <Timetable {...data} />}
      {tab === 'provas' && <Assessments {...data} />}
      {tab === 'ajustes' && <Rules settings={settings} onSave={(changes) => save(saveSchool(changes))} />}
      <Dialogs forms={schoolForms(settings)} />
    </Screen>
  )
}

interface Data {
  settings: SchoolSettings
  subjects: Subject[]
  slots: Slot[]
  assessments: Assessment[]
  today: string
}

function NoSubjects() {
  const { create } = useDialogs()
  return (
    <Empty title="Comece pelas matérias" text="Depois delas vêm a grade de aulas, as provas e as faltas. O app calcula quanto você precisa tirar.">
      <button type="button" onClick={() => create('subject')} className="button button-primary">
        Adicionar matéria
      </button>
    </Empty>
  )
}

function Subjects({ settings, subjects, slots, assessments, today }: Data) {
  const { create } = useDialogs()
  const missed = useItems('absence') ?? []
  const next = nextSchoolDay(today, slots, settings)
  const materials = next ? materialsFor(next.classes, subjects) : []
  const exams = upcoming(assessments, today).slice(0, 3)
  if (subjects.length === 0) return <NoSubjects />

  return (
    <>
      {next && materials.length > 0 && (
        <Section title={`Para ${formatDay(next.day, today)}, leve`}>
          <Rows label="O que levar">
            {materials.map((subject) => (
              <Row key={subject.id} title={subject.materials.join(', ')} meta={subject.name} icon={Backpack} color={subject.color} />
            ))}
          </Rows>
        </Section>
      )}
      {exams.length > 0 && (
        <Section title="Chegando">
          <AssessmentRows list={exams} subjects={subjects} today={today} />
        </Section>
      )}
      <Section title="Matérias" onAdd={() => create('subject')}>
        <ul className="grid gap-3 md:grid-cols-2">
          {subjects.map((subject) => {
            const own = assessments.filter(({ parentId, term }) => parentId === subject.id && term === settings.currentTerm)
            const total = missed.filter(({ parentId }) => parentId === subject.id).reduce((sum, { amount }) => sum + amount, 0)
            const state = absences(plannedClasses(subject, slots, settings), settings.absenceLimit, total)
            return (
              <li key={subject.id}>
                <Link to={`/escola/${subject.id}`} className={`on-bright flex min-h-38 flex-col rounded-[1.75rem] p-5 ${backgrounds[subject.color]}`}>
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-xl leading-tight font-extrabold tracking-[-0.03em] wrap-anywhere">{subject.name}</span>
                    <span className="text-3xl leading-none font-extrabold tracking-[-0.04em]">{formatGrade(average(own, settings.method))}</span>
                  </span>
                  <span className="mt-auto pt-3 font-semibold">{neededText(needed(own, settings), settings.method === 'sum')}</span>
                  {total > 0 && <span className={state.level === 'ok' ? '' : 'font-bold'}>{state.level === 'warning' ? `Atenção: ${absenceText(state, total)}` : absenceText(state, total)}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">Notas do {termNames(settings)[settings.currentTerm - 1]}. Para mudar o período, abra “Como calcular”.</p>
      </Section>
    </>
  )
}

const upcoming = (list: Assessment[], today: string) => list.filter(({ day, grade }) => day >= today && grade === null).toSorted((a, b) => (a.day + (a.time ?? '') < b.day + (b.time ?? '') ? -1 : 1))

function AssessmentRows({ list, subjects, today }: { list: Assessment[]; subjects: Subject[]; today: string }) {
  const { open } = useDialogs()
  return (
    <Rows label="Provas e trabalhos">
      {list.map((item) => {
        const subject = subjects.find(({ id }) => id === item.parentId)
        const studied = item.contents.filter(({ done }) => done).length
        return (
          <Row
            key={item.id}
            title={item.title}
            icon={item.type === 'exam' ? FileText : NotebookText}
            color={subject?.color}
            onOpen={() => open(item.id)}
            meta={
              <>
                {subject && <span>{subject.name}</span>}
                <span>
                  {formatDay(item.day, today)}
                  {item.time && `, ${item.time}`}
                </span>
                {item.contents.length > 0 && (
                  <span>
                    {studied} de {item.contents.length} conteúdos
                  </span>
                )}
              </>
            }
            end={<span className="shrink-0 text-right font-bold">{item.grade !== null ? formatGrade(item.grade) : item.day >= today ? countdown(item.day, today) : 'sem nota'}</span>}
          />
        )
      })}
    </Rows>
  )
}

function Assessments({ subjects, assessments, today }: Data) {
  const { create } = useDialogs()
  if (subjects.length === 0) return <NoSubjects />
  const next = upcoming(assessments, today)
  const others = assessments.filter((item) => !next.includes(item)).toSorted((a, b) => (a.day < b.day ? 1 : -1))
  const waiting = others.filter(({ grade }) => grade === null)
  const graded = others.filter(({ grade }) => grade !== null)
  return (
    <>
      <Section title="Próximas" onAdd={() => create('assessment')}>
        {next.length > 0 ? <AssessmentRows list={next} subjects={subjects} today={today} /> : <p className="card text-muted">Nenhuma prova ou trabalho marcado.</p>}
      </Section>
      {waiting.length > 0 && (
        <Section title="Esperando a nota">
          <AssessmentRows list={waiting} subjects={subjects} today={today} />
        </Section>
      )}
      {graded.length > 0 && (
        <Section title="Com nota">
          <AssessmentRows list={graded} subjects={subjects} today={today} />
        </Section>
      )}
    </>
  )
}

function Timetable({ subjects, slots }: Data) {
  const { open, create } = useDialogs()
  if (subjects.length === 0) return <NoSubjects />
  // Fim de semana só aparece se tiver aula.
  const days = [1, 2, 3, 4, 5, 6, 0].filter((day) => (day >= 1 && day <= 5) || slots.some(({ weekday }) => weekday === day))
  return (
    <Section title="Grade da semana" onAdd={() => create('classSlot')}>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => (
          <section key={day} aria-label={weekdayNames[day]} className="card grid content-start gap-2 p-3!">
            <h3 className="px-1 font-bold">{weekdayNames[day]}</h3>
            {slots
              .filter(({ weekday }) => weekday === day)
              .toSorted((a, b) => (a.start < b.start ? -1 : 1))
              .map((slot) => {
                const subject = subjects.find(({ id }) => id === slot.parentId)
                return (
                  <button key={slot.id} type="button" onClick={() => open(slot.id)} className={`on-bright grid rounded-2xl px-4 py-2.5 text-left ${backgrounds[subject?.color ?? 'blue']}`}>
                    <span className="font-bold wrap-anywhere">{subject?.name}</span>
                    <span className="text-sm">
                      {slot.start} às {slot.end}
                      {(slot.room || subject?.room) && `, ${slot.room || subject?.room}`}
                    </span>
                  </button>
                )
              })}
            <button type="button" onClick={() => create('classSlot', { weekday: day })} aria-label={`Adicionar aula: ${weekdayNames[day]}`} className="button button-quiet justify-self-start text-sm">
              Adicionar aula
            </button>
          </section>
        ))}
      </div>
    </Section>
  )
}

const termOptions = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6' }

function Rules({ settings, onSave }: { settings: SchoolSettings; onSave: (changes: Partial<SchoolSettings>) => void }) {
  const fields: FormField[] = [
    { name: 'method', label: 'Como a média é feita', type: 'choice', options: { weighted: 'Com pesos', simple: 'Simples: soma e divide', sum: 'Soma de pontos' } },
    { name: 'max', label: 'Nota máxima', type: 'number', min: 1, half: true, when: ({ method }) => method !== 'sum' },
    { name: 'pass', label: 'Média para passar', type: 'number', half: true, hint: settings.method === 'sum' ? 'Pontos por período.' : undefined },
    { name: 'termName', label: 'O ano é dividido em', type: 'choice', options: { bimestre: 'Bimestres', trimestre: 'Trimestres', semestre: 'Semestres' }, half: true },
    { name: 'terms', label: 'Quantos', type: 'choice', whole: true, options: termOptions, half: true },
    { name: 'currentTerm', label: 'Período de agora', type: 'choice', whole: true, options: Object.fromEntries(termNames(settings).map((name, i) => [i + 1, name])) },
    { name: 'termWeights', label: 'Peso de cada período na média do ano', type: 'lines', hint: 'Um por linha, na ordem. Em branco, todos valem igual.' },
    { name: 'absenceLimit', label: 'Limite de faltas (%)', type: 'number', max: 100, hint: 'O comum é 25% das aulas. Confira na sua escola.' },
    { name: 'start', label: 'Começo das aulas', type: 'date', optional: true, half: true },
    { name: 'end', label: 'Fim das aulas', type: 'date', optional: true, half: true },
  ]
  return (
    <section className="card mt-4">
      <h2 className="heading mb-4">Como a sua escola calcula</h2>
      <AutoForm
        id="school"
        fields={fields}
        initial={settings}
        // Com menos períodos, o "de agora" não pode ser um que não existe mais.
        onSave={(changes) => onSave(changes.terms < settings.currentTerm ? { ...changes, currentTerm: changes.terms } : changes)}
      />
      <p className="mt-5 text-sm text-muted">Estes dados ficam só no seu aparelho. Recuperação ainda não entra na conta: lance a nota final no lugar da antiga.</p>
    </section>
  )
}
