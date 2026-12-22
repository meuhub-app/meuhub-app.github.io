import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { formatDay, plusDays, useToday } from '../../shared/dates.ts'
import { db, type Task } from '../../shared/db/db.ts'
import { TaskDialog } from './TaskDialog.tsx'
import { TaskList } from './TaskList.tsx'
import { TaskRow } from './TaskRow.tsx'
import './tasks.css'
import { listTasks, updateTask } from './tasks.ts'
import { useOpenTask } from './useOpenTask.ts'
import { useTaskActions } from './useTaskActions.ts'
import { doneSince, filterTasks, nextDays, nextMonday } from './views.ts'

const LAST_REVIEW = 'lastReviewAt'

/** Revisão semanal: o que foi feito, o que atrasou, o que está sem prazo e a semana que vem. */
export function Component() {
  const tasks = useLiveQuery(listTasks)
  const lastReview = useLiveQuery(async () => (await db.device.get(LAST_REVIEW))?.value ?? null)
  const today = useToday()
  const openTask = useOpenTask()
  const { save, error, undoBar, offerUndo, toggle, complete, trash } = useTaskActions()
  const [position, setPosition] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    // Leva quem usa teclado ou leitor de tela para o começo da etapa nova.
    if (moved.current) heading.current?.focus()
  }, [position])

  if (!tasks) return null

  function go(to: number) {
    moved.current = true
    setPosition(to)
    scrollTo(0, 0)
  }

  async function finish() {
    if (await save(db.device.put({ key: LAST_REVIEW, value: today }))) go(steps.length)
  }

  async function setDueDate(task: Task, dueDate: string) {
    const { id, dueDate: oldDate, dueTime, repeat } = task
    if (!(await save(updateTask(id, { dueDate })))) return
    offerUndo({
      text: `Prazo novo: ${formatDay(dueDate, today)}`,
      undo: () => updateTask(id, { dueDate: oldDate, dueTime, repeat }),
    })
  }

  const list = (items: Task[], decide = false) => (
    <TaskList
      key={position}
      tasks={items}
      row={(task) => (
        <TaskRow
          key={task.id}
          task={task}
          today={today}
          // Nas etapas de decidir, a tarefa concluída sai da lista: precisa de "Desfazer".
          onToggle={decide ? complete : toggle}
          onOpen={openTask}
          onTrash={trash}
        >
          {decide && <DateButtons task={task} today={today} onChoose={setDueDate} />}
        </TaskRow>
      )}
    />
  )
  const done = doneSince(tasks, plusDays(today, -6), today)
  const late = filterTasks(tasks, 'atrasadas', today).filter((task) => task.status === 'todo')
  const undated = tasks.filter((task) => task.status === 'todo' && !task.dueDate)
  const next = nextDays(tasks, today, 7)

  const steps: { title: string; text: string; content: ReactNode }[] = [
    {
      title: 'O que você fez',
      text:
        done.length === 0
          ? 'Nenhuma tarefa concluída nos últimos 7 dias.'
          : done.length === 1
            ? '1 tarefa concluída nos últimos 7 dias.'
            : `${done.length} tarefas concluídas nos últimos 7 dias.`,
      content: done.length > 0 && list(done),
    },
    {
      title: 'O que atrasou',
      text: late.length === 0 ? 'Nada atrasado.' : 'Escolha uma data nova, conclua ou exclua cada uma.',
      content: late.length > 0 && list(late, true),
    },
    {
      title: 'O que está sem prazo',
      text: undated.length === 0 ? 'Nenhuma tarefa sem prazo.' : 'Dê uma data só para o que precisa de uma.',
      content: undated.length > 0 && list(undated, true),
    },
    {
      title: 'Os próximos 7 dias',
      text: next.length === 0 ? 'Nada marcado.' : 'Cabe tudo? Toque em uma tarefa para mudar a data.',
      content: next.length > 0 && list(next),
    },
  ]
  const step = steps[position]

  return (
    <>
      <Link to="/tarefas" className="button button-quiet -ml-3">
        <ArrowLeft size={20} aria-hidden />
        Tarefas
      </Link>
      <p className="mt-2 text-muted">
        {step ? `Revisão semanal, etapa ${position + 1} de ${steps.length}` : 'Revisão semanal'}
        {position === 0 && lastReview && `. A última foi ${formatDay(lastReview, today)}`}
      </p>
      <h1 ref={heading} tabIndex={-1} className="mt-1 text-[1.75rem] leading-tight font-bold outline-none!">
        {step ? step.title : 'Revisão feita'}
      </h1>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      <p className="mt-2 text-muted">{step ? step.text : 'Sua semana está em ordem.'}</p>
      {step?.content}
      <div className="mt-6 flex gap-2">
        {step && position > 0 && (
          <button type="button" onClick={() => go(position - 1)} className="button">
            Voltar
          </button>
        )}
        {step ? (
          <button
            type="button"
            onClick={() => (position + 1 < steps.length ? go(position + 1) : finish())}
            className="button button-primary"
          >
            {position + 1 < steps.length ? 'Próxima etapa' : 'Terminar revisão'}
          </button>
        ) : (
          <Link to="/" className="button button-primary">
            Ir para o Início
          </Link>
        )}
      </div>
      <TaskDialog onTrash={trash} />
      {undoBar}
    </>
  )
}

interface DateButtonsProps {
  task: Task
  today: string
  onChoose: (task: Task, dueDate: string) => void
}

function DateButtons({ task, today, onChoose }: DateButtonsProps) {
  const options = [
    ['Hoje', today],
    ['Amanhã', plusDays(today, 1)],
    ['Segunda que vem', nextMonday(today)],
  ]
  return (
    <div className="flex flex-wrap gap-2 pb-3 pl-2">
      {options.map(([label, day]) => (
        <button
          key={label}
          type="button"
          onClick={() => onChoose(task, day)}
          aria-label={`${label}: ${task.title}`}
          className="button px-3 text-sm"
        >
          {label}
        </button>
      ))}
    </div>
  )
}
