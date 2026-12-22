/** Número inteiro de 0 até max - 1, com o gerador seguro do navegador e a mesma chance para todos. */
export function randomInt(max: number) {
  // A sobra da divisão daria mais chance aos primeiros números: sorteia de novo quando cai nela.
  const limit = Math.floor(2 ** 32 / max) * max
  const box = new Uint32Array(1)
  do crypto.getRandomValues(box)
  while (box[0] >= limit)
  return box[0] % max
}

export function shuffle<T>(list: T[]) {
  const next = [...list]
  for (let i = next.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

/** Divide em grupos com a diferença máxima de uma pessoa. */
export function makeGroups<T>(list: T[], amount: number) {
  const groups: T[][] = Array.from({ length: Math.max(1, Math.min(amount, list.length)) }, () => [])
  shuffle(list).forEach((item, i) => groups[i % groups.length].push(item))
  return groups
}

const sets = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%&*?-_+=.' }
export type PasswordSet = keyof typeof sets

/** Tem pelo menos um caractere de cada tipo escolhido. `clear` tira os que se confundem (l, 1, O, 0). */
export function makePassword(length: number, chosen: PasswordSet[], clear: boolean) {
  const lists = chosen.map((name) => (clear ? sets[name].replace(/[lI1O0o]/g, '') : sets[name]))
  const all = lists.join('')
  const start = lists.map((list) => list[randomInt(list.length)])
  const rest = Array.from({ length: Math.max(0, length - start.length) }, () => all[randomInt(all.length)])
  return { password: shuffle([...start, ...rest]).slice(0, length).join(''), bits: Math.floor(length * Math.log2(all.length)) }
}
