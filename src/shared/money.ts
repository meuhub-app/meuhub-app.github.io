const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** 1250 → "R$ 12,50". Dinheiro é sempre um número inteiro de centavos. */
export function formatMoney(cents: number) {
  return currency.format(cents / 100)
}

/** "12,50", "1.234,5" ou "12.50" → centavos. Nulo se não for um valor. */
export function parseMoney(text: string) {
  const clean = text.replace(/R\$|\s/g, '')
  // Sem vírgula, um ponto seguido de 1 ou 2 números no fim é o decimal ("12.50"); os outros separam milhares.
  const normal = clean.includes(',') ? clean.replaceAll('.', '').replace(',', '.') : clean.replace(/\.(?=\d{3}(\D|$))/g, '')
  if (!/^\d{1,10}(\.\d{0,2})?$/.test(normal)) return null
  const [whole, part = ''] = normal.split('.')
  return Number(whole) * 100 + Number(part.padEnd(2, '0'))
}

/** Divide sem perder centavo: R$ 100,00 em 3 = 33,34 + 33,33 + 33,33. */
export function splitMoney(cents: number, people: number) {
  const each = Math.floor(cents / people)
  return Array.from({ length: people }, (_, i) => each + (i < cents % people ? 1 : 0))
}

/** "7,5" → 7.5. Nulo se não for um número. */
export function parseNumber(text: string) {
  const normal = text.trim().replace(',', '.')
  return /^\d+(\.\d*)?$/.test(normal) ? Number(normal) : null
}

export function formatNumber(value: number, digits = 2) {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: digits })
}
