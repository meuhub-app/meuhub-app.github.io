import type { Species } from './rules.ts'

const files = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' })
const names = { cat: 'gato', dog: 'cachorro', capybara: 'capivara', dragon: 'dragao' }
const ages = ['filhote', 'jovem', 'adulto']

/** `stage`: 0 filhote, 1 jovem, 2 adulto. */
export function PetArt({ species, stage, className }: { species: Species; stage: number; className?: string }) {
  return <img src={files[`./art/${names[species]}-${ages[stage]}.webp`]} alt="" draggable={false} className={className} />
}
