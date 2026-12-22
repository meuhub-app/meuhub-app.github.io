export const RECEIVED = 'received-draft'
const TITLE = 120
const MAX = 5000

/** Mensagem curta vira a frase da tarefa. Comprida ou com várias linhas, também vai inteira para a descrição. */
export function splitMessage(message: string) {
  const text = message.replaceAll('\r\n', '\n').trim().slice(0, MAX)
  const [first] = text.split('\n')
  if (text === first && text.length <= TITLE) return { phrase: text, description: '' }
  const cut = first.length > TITLE ? `${first.slice(0, first.lastIndexOf(' ', TITLE) > 0 ? first.lastIndexOf(' ', TITLE) : TITLE)}...` : first
  return { phrase: cut, description: text }
}
