import { Link } from 'react-router'
import { PetArt } from './PetArt.tsx'
import './pets.css'
import { stageOf } from './rules.ts'
import { usePets } from './usePets.ts'

/** O pet na paisagem do Início. */
export default function HomeScene() {
  const pets = usePets()
  if (!pets) return null
  const pet = pets.find(({ until }) => !until) ?? pets.at(-1)
  if (!pet) {
    return (
      <Link to="/pets" className="button bg-white text-[#1a1d2e]">
        Adotar um pet
      </Link>
    )
  }
  return (
    <Link to="/pets" aria-label={`Ver ${pet.name}`} className="block rounded-3xl">
      <PetArt species={pet.species} stage={stageOf(pet.food)} className="pet h-34 md:h-50" />
    </Link>
  )
}
