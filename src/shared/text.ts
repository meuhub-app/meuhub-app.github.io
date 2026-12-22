/** Sem acentos e em minúsculas, para comparar o que foi digitado. */
export function plain(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** "1 item", "3 itens". */
export function plural(amount: number, one: string, many: string) {
  return `${amount.toLocaleString('pt-BR')} ${amount === 1 ? one : many}`
}

/** O endereço digitado, só se for de um site. Nulo para qualquer outra coisa (`javascript:`, por exemplo). */
export function safeLink(text: string) {
  const clean = text.trim()
  if (!clean) return null
  const url = /^[a-z][a-z\d+.-]*:/i.test(clean) ? clean : `https://${clean}`
  return URL.canParse(url) && /^https?:$/.test(new URL(url).protocol) && new URL(url).hostname.includes('.') ? url : null
}
