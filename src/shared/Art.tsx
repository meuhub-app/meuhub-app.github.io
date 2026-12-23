const files = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' })

/** Ilustração de `src/shared/art`. Só enfeita: quem usa leitor de tela não perde nada. */
export function Art({ name, className }: { name: string; className?: string }) {
  return <img src={files[`./art/${name}.webp`]} alt="" className={className} draggable={false} />
}
