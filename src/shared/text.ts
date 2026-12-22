/** Sem acentos e em minúsculas, para comparar o que foi digitado. */
export function plain(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** "1 item", "3 itens". */
export function plural(amount: number, one: string, many: string) {
  return `${amount.toLocaleString('pt-BR')} ${amount === 1 ? one : many}`
}
