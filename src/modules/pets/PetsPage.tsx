import { useState, type FormEvent } from 'react'
import { Screen } from '../../shared/Screen.tsx'
import { updateItem } from '../../shared/db/items.ts'
import { Meter, Section } from '../../shared/ui.tsx'
import { useSave } from '../../shared/useSave.ts'
import { PetArt } from './PetArt.tsx'
import './pets.css'
import { ADULT, speciesNames, stageOf, stages, toGrow, type Species } from './rules.ts'
import { adopt, usePets } from './usePets.ts'

type Pet = NonNullable<ReturnType<typeof usePets>>[number]
const allSpecies = Object.keys(speciesNames) as Species[]

export function Component() {
  const pets = usePets()
  const [save, error] = useSave()
  if (!pets) return null
  const active = pets.find(({ until }) => !until)
  const canAdopt = !active || stageOf(active.food) === ADULT
  const old = pets.filter((pet) => pet !== active)

  return (
    <Screen title="Pets" text="Eles crescem quando você conclui tarefas. Nenhum fica doente, vai embora ou castiga você." cover={{ color: 'coral', art: 'pets' }}>
      <p role="alert" className="font-semibold text-danger not-empty:mt-4">
        {error}
      </p>
      {active && <Active key={active.id} pet={active} onRename={(name) => save(updateItem<'pet'>(active.id, { name }))} />}
      {canAdopt && <Adopt first={!active} onAdopt={(name, species) => save(adopt(name, species))} />}
      {old.length > 0 && (
        <Section title="Sua turma">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {old.map((pet) => (
              <li key={pet.id} className="card grid justify-items-center p-3 text-center">
                <PetArt species={pet.species} stage={stageOf(pet.food)} className="h-32" />
                <p className="font-bold wrap-anywhere">{pet.name}</p>
                <p className="text-sm text-muted">{plural(pet.food)}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Screen>
  )
}

const thanks = ['Oi!', 'Que bom te ver!', 'Mais uma tarefa?', 'Hoje vai ser bom.', 'Gosto daqui.']

function Active({ pet, onRename }: { pet: Pet; onRename: (name: string) => void }) {
  const [name, setName] = useState(pet.name)
  const [pats, setPats] = useState(0)
  const stage = stageOf(pet.food)
  const left = toGrow(pet.food)
  const [from, to] = [stages[stage].from, stages[stage + 1]?.from]

  return (
    <section aria-label={pet.name} className="card mt-4 grid items-center gap-x-8 md:grid-cols-2">
      <div className="on-bright relative grid min-h-64 place-items-end justify-center overflow-hidden rounded-[1.25rem] bg-linear-to-b from-[#cfeefb] to-[#8fdcb9] pb-4">
        <p role="status" className="absolute top-4 rounded-2xl bg-white px-4 py-2 font-semibold empty:hidden">
          {pats > 0 && thanks[pats % thanks.length]}
        </p>
        <button type="button" aria-label={`Fazer carinho em ${pet.name}`} onClick={() => setPats(pats + 1)} className="rounded-3xl">
          <PetArt key={pats} species={pet.species} stage={stage} className={`h-48 ${pats ? 'pet-jump' : 'pet'}`} />
        </button>
      </div>
      <div className="grid gap-4 py-4">
        <div>
          <label htmlFor="pet-name" className="font-semibold">
            Nome
          </label>
          <input
            id="pet-name"
            value={name}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
            onBlur={() => (name.trim() ? name.trim() !== pet.name && onRename(name.trim()) : setName(pet.name))}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
            className="field field-title mt-1.5"
          />
        </div>
        <div className="grid gap-2">
          <p className="font-semibold">
            {speciesNames[pet.species]}, {stages[stage].name.toLowerCase()}
          </p>
          <Meter value={to ? pet.food - from : 1} max={to ? to - from : 1} color="done" label={`Crescimento: ${plural(pet.food)}`} />
          <p className="text-muted">
            {left === null
              ? `Adulto, com ${plural(pet.food)}. Você já pode adotar outro.`
              : `${plural(pet.food)}. ${left === 1 ? 'Falta 1' : `Faltam ${left}`} para virar ${stages[stage + 1].name.toLowerCase()}.`}
          </p>
        </div>
      </div>
    </section>
  )
}

function Adopt({ first, onAdopt }: { first: boolean; onAdopt: (name: string, species: Species) => void }) {
  const [species, setSpecies] = useState<Species>('cat')
  const [name, setName] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    onAdopt(name, species)
    setName('')
  }

  return (
    <Section title={first ? 'Escolha seu primeiro pet' : 'Adotar outro'}>
      <form onSubmit={submit} className="card">
        <fieldset>
          <legend className="sr-only">Bicho</legend>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {allSpecies.map((kind) => (
              <label
                key={kind}
                className="grid justify-items-center gap-1 rounded-2xl bg-page p-3 font-semibold has-checked:bg-soft has-checked:outline-3 has-checked:outline-fill has-focus-visible:outline-3 has-focus-visible:outline-accent"
              >
                <input type="radio" name="species" checked={species === kind} onChange={() => setSpecies(kind)} className="sr-only" />
                <PetArt species={kind} stage={0} className="h-28" />
                {speciesNames[kind]}
              </label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="new-pet" className="mt-5 block font-semibold">
          Nome dele
        </label>
        <div className="mt-1.5 flex gap-2">
          <input id="new-pet" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} className="field" />
          <button type="submit" disabled={!name.trim()} className="button button-primary shrink-0">
            Adotar
          </button>
        </div>
      </form>
    </Section>
  )
}

function plural(food: number) {
  return food === 1 ? '1 tarefa concluída' : `${food} tarefas concluídas`
}
