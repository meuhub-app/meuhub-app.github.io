import { useState } from 'react'
import { Stat, Stats } from '../../shared/ui.tsx'
import { countText } from './countText.ts'

export default function WordsTool() {
  const [text, setText] = useState('')
  const { words, characters, noSpaces, sentences, paragraphs, minutes } = countText(text)
  return (
    <>
      <textarea aria-label="Texto" placeholder="Cole ou escreva o texto aqui" value={text} onChange={(event) => setText(event.target.value)} className="field field-sizing-content max-h-[60dvh] min-h-52 bg-surface py-3" />
      <p className="mt-2 text-sm text-muted">O texto não fica guardado.</p>
      <Stats>
        <Stat label="Palavras" value={words.toLocaleString('pt-BR')} />
        <Stat label="Letras e sinais" value={characters.toLocaleString('pt-BR')} note={`${noSpaces.toLocaleString('pt-BR')} sem espaços`} />
        <Stat label="Frases" value={sentences} note={paragraphs === 1 ? '1 parágrafo' : `${paragraphs} parágrafos`} />
        <Stat label="Tempo de leitura" value={`${minutes} min`} note="200 palavras por minuto" />
      </Stats>
    </>
  )
}
