import { formatDay, dayOf } from '../dates.ts'
import type { Item } from './db.ts'
import type { Kind } from './schemas.ts'

interface KindInfo<K extends Kind> {
  /** Como a pessoa chama este tipo. */
  label: string
  title: (item: Item<K>) => string
  /** A tela que mostra o item. Sem ela, ele não aparece na busca. */
  path?: (item: Item<K>) => string
  /** Outros textos em que a busca procura. */
  text?: (item: Item<K>) => string
  /** Módulo a que pertence: desligado, some da busca. */
  module?: string
}

const day = (value: string) => formatDay(value, dayOf())
const open = (path: string) => (item: { id: string }) => `${path}${path.includes('?') ? '&' : '?'}abrir=${item.id}`

export const kinds: { [K in Kind]: KindInfo<K> } = {
  settings: { label: 'Ajuste', title: () => 'Ajustes' },
  pet: { label: 'Pet', title: (pet) => pet.name, path: () => '/pets', module: 'pets' },

  folder: { label: 'Pasta', title: (folder) => folder.name, path: (folder) => `/notas?pasta=${folder.id}`, module: 'notes' },
  note: { label: 'Nota', title: (note) => note.title || (note.day ? `Diário, ${day(note.day)}` : 'Nota sem título'), path: (note) => `/notas/${note.id}`, text: (note) => note.content, module: 'notes' },
  file: { label: 'Anexo', title: (file) => file.name },

  subject: { label: 'Matéria', title: (subject) => subject.name, path: (subject) => `/escola/${subject.id}`, text: (subject) => subject.teacher, module: 'school' },
  classSlot: { label: 'Aula', title: (slot) => `Aula das ${slot.start}` },
  assessment: { label: 'Prova ou trabalho', title: (assessment) => assessment.title, path: open('/escola?aba=provas'), text: (assessment) => assessment.contents.map(({ title }) => title).join(' '), module: 'school' },
  absence: { label: 'Falta', title: (absence) => `Falta, ${day(absence.day)}` },
  event: { label: 'Evento', title: (event) => event.title, path: (event) => `/agenda?dia=${event.day}&abrir=${event.id}`, text: (event) => `${event.place} ${event.notes}`, module: 'agenda' },

  deck: { label: 'Baralho', title: (deck) => deck.name, path: (deck) => `/estudo/baralho/${deck.id}`, module: 'study' },
  card: { label: 'Cartão', title: (card) => card.front, path: (card) => `/estudo/baralho/${card.parentId}?abrir=${card.id}`, text: (card) => card.back, module: 'study' },
  session: { label: 'Sessão de estudo', title: (session) => `${session.minutes} min, ${day(session.day)}` },
  quiz: { label: 'Quiz', title: (quiz) => quiz.name, path: (quiz) => `/estudo/quiz/${quiz.id}`, module: 'study' },
  question: { label: 'Pergunta', title: (question) => question.prompt },
  mistake: { label: 'Erro anotado', title: (mistake) => mistake.prompt, path: open('/estudo?aba=erros'), text: (mistake) => `${mistake.answer} ${mistake.why}`, module: 'study' },
  essay: { label: 'Redação', title: (essay) => essay.theme, path: open('/estudo?aba=redacao'), text: (essay) => essay.text, module: 'study' },
  mock: { label: 'Simulado', title: (mock) => mock.title, path: open('/estudo?aba=enem'), module: 'study' },
  topic: { label: 'Conteúdo do ENEM', title: (topic) => topic.title, path: open('/estudo?aba=enem'), module: 'study' },

  project: { label: 'Projeto', title: (project) => project.name, path: (project) => `/projetos/${project.id}`, text: (project) => project.description, module: 'projects' },
  bug: { label: 'Bug', title: (bug) => bug.title, path: (bug) => `/projetos/${bug.parentId}?aba=bugs&abrir=${bug.id}`, text: (bug) => bug.steps, module: 'projects' },
  idea: { label: 'Ideia', title: (idea) => idea.title, path: (idea) => `/projetos/${idea.parentId}?aba=ideias&abrir=${idea.id}`, text: (idea) => idea.text, module: 'projects' },
  snippet: { label: 'Código', title: (snippet) => snippet.title, path: (snippet) => `/projetos/${snippet.parentId}?aba=codigo&abrir=${snippet.id}`, text: (snippet) => snippet.code, module: 'projects' },
  gameItem: { label: 'Parte do jogo', title: (item) => item.name, path: (item) => `/projetos/${item.parentId}?aba=jogo&abrir=${item.id}`, text: (item) => item.description, module: 'projects' },

  habit: { label: 'Hábito', title: (habit) => habit.name, path: open('/habitos'), module: 'habits' },
  habitLog: { label: 'Hábito feito', title: (log) => day(log.day) },

  water: { label: 'Água', title: (water) => `${water.ml} ml, ${day(water.day)}` },
  sleep: { label: 'Sono', title: (sleep) => `Sono, ${day(sleep.day)}` },
  exercise: { label: 'Atividade física', title: (exercise) => exercise.type, path: open('/saude?aba=movimento'), text: (exercise) => exercise.notes, module: 'health' },
  appointment: { label: 'Consulta', title: (appointment) => appointment.title, path: open('/saude?aba=cuidados'), text: (appointment) => `${appointment.place} ${appointment.notes}`, module: 'health' },
  medicine: { label: 'Remédio', title: (medicine) => medicine.name, path: open('/saude?aba=cuidados'), module: 'health' },
  medicineLog: { label: 'Remédio tomado', title: (log) => `${day(log.day)}, ${log.time}` },
  routine: { label: 'Rotina', title: (routine) => routine.name, path: open('/saude?aba=rotinas'), module: 'health' },
  routineLog: { label: 'Rotina feita', title: (log) => day(log.day) },

  transaction: { label: 'Lançamento', title: (item) => item.note || item.category, path: open('/dinheiro'), text: (item) => item.category, module: 'money' },
  recurring: { label: 'Conta que se repete', title: (item) => item.note || item.category, path: open('/dinheiro?aba=repete'), module: 'money' },
  budget: { label: 'Orçamento', title: (budget) => budget.category },
  goal: { label: 'Objetivo', title: (goal) => goal.name, path: open('/dinheiro?aba=objetivos'), module: 'money' },
  wish: { label: 'Desejo', title: (wish) => wish.name, path: open('/dinheiro?aba=objetivos'), module: 'money' },

  media: { label: 'Lazer', title: (media) => media.title, path: open('/lazer'), text: (media) => `${media.genre} ${media.comment}`, module: 'leisure' },

  person: { label: 'Pessoa', title: (person) => person.name, path: open('/pessoas'), text: (person) => person.notes, module: 'people' },
  loan: { label: 'Empréstimo', title: (loan) => loan.what, path: open('/pessoas?aba=emprestimos'), text: (loan) => loan.who, module: 'people' },
  hangout: { label: 'Rolê', title: (hangout) => hangout.title, path: open('/pessoas?aba=roles'), text: (hangout) => hangout.notes, module: 'people' },

  chore: { label: 'Tarefa de casa', title: (chore) => chore.name, path: open('/casa'), module: 'home' },
  shopping: { label: 'Item de compra', title: (item) => item.name, path: open('/casa?aba=compras'), module: 'home' },
  recipe: { label: 'Receita', title: (recipe) => recipe.name, path: open('/casa?aba=receitas'), text: (recipe) => recipe.ingredients.join(' '), module: 'home' },
  belonging: { label: 'Objeto guardado', title: (item) => item.name, path: open('/casa?aba=guardei'), text: (item) => `${item.place} ${item.notes}`, module: 'home' },
  packing: { label: 'Lista de mala', title: (list) => list.name, path: open('/casa?aba=viagens'), module: 'home' },
  trip: { label: 'Viagem', title: (trip) => trip.name, path: open('/casa?aba=viagens'), text: (trip) => `${trip.place} ${trip.notes}`, module: 'home' },

  capsule: { label: 'Cápsula do tempo', title: (capsule) => capsule.title, path: () => '/lembrancas?aba=capsulas', module: 'memories' },
  memory: { label: 'Lembrança', title: (memory) => memory.title, path: open('/lembrancas'), text: (memory) => memory.text, module: 'memories' },
  place: { label: 'Lugar', title: (place) => place.name, path: open('/lembrancas?aba=lugares'), text: (place) => `${place.country} ${place.notes}`, module: 'memories' },
}
