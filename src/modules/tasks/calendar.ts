import type { CalendarItem } from '../../shared/module.ts'
import { colorOf } from '../../shared/colors.ts'
import { listTasks, updateTask } from './tasks.ts'
import { TASK_PARAM } from './useOpenTask.ts'

export async function calendar(from: string, to: string): Promise<CalendarItem[]> {
  return (await listTasks())
    .filter(({ dueDate }) => dueDate && dueDate >= from && dueDate <= to)
    .map((task) => ({
      id: task.id,
      day: task.dueDate!,
      time: task.dueTime,
      title: task.title,
      label: 'Tarefa',
      color: colorOf(task.listId ?? task.seriesId ?? task.id),
      to: `/tarefas?${TASK_PARAM}=${task.id}`,
      done: task.status === 'done',
      move: async (day, time) => {
        await updateTask(task.id, { dueDate: day, ...(time && { dueTime: time }) })
        return () => updateTask(task.id, { dueDate: task.dueDate, dueTime: task.dueTime, repeat: task.repeat })
      },
    }))
}
