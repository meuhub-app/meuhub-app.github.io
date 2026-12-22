import type { List } from '../../shared/db/db.ts'

export function PriorityOptions() {
  return (
    <>
      <option value="">Sem prioridade</option>
      <option value="high">Alta</option>
      <option value="medium">Média</option>
      <option value="low">Baixa</option>
    </>
  )
}

export function ListOptions({ lists }: { lists: List[] }) {
  return (
    <>
      <option value="">Sem lista</option>
      {lists.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </>
  )
}
