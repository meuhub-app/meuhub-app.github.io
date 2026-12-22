import { expect, test } from 'vitest'
import { newRecord, newTask, type Task } from '../db/db.ts'
import type { BackupData } from './export.ts'
import { mergeData } from './merge.ts'

const id = '11111111-1111-4111-8111-111111111111'
const time = (hour: number) => `2027-03-01T${String(hour).padStart(2, '0')}:00:00.000Z`

function task(changes: Partial<Task> = {}): Task {
  return { ...newTask(''), id, createdAt: time(1), updatedAt: time(1), title: 'Estudar', status: 'todo', completedAt: null, ...changes }
}
const data = (tasks: Task[], tombstones: BackupData['tombstones'] = []): BackupData => ({ tasks, lists: [], items: [], tombstones })

/** O estado final depois de mesclar, para comparar. */
function merged(here: BackupData, backup: BackupData) {
  const { tasks, tombstones } = mergeData(here, backup)
  const written = new Set([...tasks, ...tombstones].map((item) => item.id))
  const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id)
  return {
    lists: [],
    items: [],
    tasks: [...here.tasks.filter((item) => !written.has(item.id)), ...tasks].toSorted(byId),
    tombstones: [...here.tombstones.filter((item) => !written.has(item.id)), ...tombstones].toSorted(byId),
  }
}

test('o que só existe no backup entra; o que só existe aqui fica', () => {
  const here = task({ id: crypto.randomUUID() })
  const plan = mergeData(data([here]), data([task(), task({ id: crypto.randomUUID(), deletedAt: time(2) })]))
  expect(plan).toMatchObject({ added: 1, addedToTrash: 1, conflicts: [] })
  expect(plan.tasks.map((item) => item.id)).not.toContain(here.id)
})

test('igual nos dois não muda nada', () => {
  expect(mergeData(data([task()]), data([task()]))).toMatchObject({ added: 0, conflicts: [], tasks: [], tombstones: [] })
})

test('diferente nos dois: vence a mudança mais recente, e o conflito aparece na prévia', () => {
  const older = task({ title: 'Antigo', updatedAt: time(2) })
  const newer = task({ title: 'Novo', updatedAt: time(3) })
  expect(mergeData(data([older]), data([newer]))).toMatchObject({
    tasks: [newer],
    conflicts: [{ winner: 'backup', here: { task: { title: 'Antigo' } }, backup: { task: { title: 'Novo' } } }],
  })
  expect(mergeData(data([newer]), data([older]))).toMatchObject({ tasks: [], conflicts: [{ winner: 'here' }] })
})

test('diferença dentro das subtarefas e listas alteradas também contam', () => {
  const part = { id: crypto.randomUUID(), title: 'Parte', done: false }
  const before = task({ subtasks: [part] })
  const after = task({ subtasks: [{ ...part, done: true }], updatedAt: time(2) })
  expect(mergeData(data([before]), data([after]))).toMatchObject({ tasks: [after], conflicts: [{ winner: 'backup' }] })

  const list = { ...newRecord(), updatedAt: time(1), name: 'Escola' }
  const renamed = { ...list, updatedAt: time(2), name: 'Faculdade' }
  expect(mergeData({ ...data([]), lists: [list] }, { ...data([]), lists: [renamed] })).toMatchObject({
    lists: [renamed],
    conflicts: [{ winner: 'backup', here: { list }, backup: { list: renamed } }],
  })
})

test('exclusão mais recente vence edição antiga, e o contrário também', () => {
  const trashed = task({ deletedAt: time(3), updatedAt: time(3) })
  expect(mergeData(data([task({ updatedAt: time(2) })]), data([trashed])).tasks).toEqual([trashed])
  expect(mergeData(data([task({ updatedAt: time(4) })]), data([trashed])).tasks).toEqual([])
})

test('item apagado de vez não ressuscita com um backup antigo', () => {
  const gone = { id, deletedAt: time(3) }
  expect(merged(data([], [gone]), data([task({ updatedAt: time(2) })]))).toEqual(data([], [gone]))
  // Nem com a cópia dele que ainda estava na lixeira, do mesmo instante.
  const inTrash = task({ deletedAt: time(3), updatedAt: time(3) })
  expect(merged(data([], [gone]), data([inTrash]))).toEqual(data([], [gone]))
  expect(merged(data([inTrash]), data([], [gone]))).toEqual(data([], [gone]))
})

test('item restaurado depois da exclusão volta, e o registro mínimo sai', () => {
  const restored = task({ updatedAt: time(5) })
  expect(merged(data([], [{ id, deletedAt: time(3) }]), data([restored]))).toEqual(data([restored]))
})

test('juntar A com B dá o mesmo que B com A, e repetir não muda nada', () => {
  let seed = 7
  const random = (max: number) => (seed = (seed * 16807) % 2147483647) % max
  const ids = Array.from({ length: 6 }, () => crypto.randomUUID())
  const side = () => {
    const tasks: Task[] = []
    const tombstones: BackupData['tombstones'] = []
    for (const itemId of ids) {
      const kind = random(4)
      const when = time(random(4))
      if (kind === 1) tombstones.push({ id: itemId, deletedAt: when })
      if (kind > 1) {
        const deletedAt = kind === 3 ? when : null
        tasks.push(task({ id: itemId, title: `T${random(3)}`, updatedAt: when, deletedAt }))
      }
    }
    return data(tasks, tombstones)
  }
  for (let round = 0; round < 500; round++) {
    const [a, b] = [side(), side()]
    const result = merged(a, b)
    expect(merged(b, a)).toEqual(result)
    expect(merged(result, b)).toEqual(result)
  }
})
