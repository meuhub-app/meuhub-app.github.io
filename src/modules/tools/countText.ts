export function countText(text: string) {
  const words = text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  // Conta como a pessoa vê: um emoji vale um.
  const letters = [...new Intl.Segmenter('pt-BR').segment(text)].map(({ segment }) => segment)
  return {
    words,
    characters: letters.length,
    noSpaces: letters.filter((letter) => letter.trim()).length,
    sentences: text.split(/[.!?…]+(?:\s|$)|\n+/).filter((part) => /[\p{L}\p{N}]/u.test(part)).length,
    paragraphs: text.split(/\n\s*\n|\n/).filter((part) => part.trim()).length,
    /** Lendo 200 palavras por minuto. */
    minutes: Math.ceil(words / 200),
  }
}
