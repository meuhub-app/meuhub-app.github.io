/** Impressão digital do conteúdo: muda se um único byte mudar. */
export async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Sempre o mesmo id para o mesmo texto: fazer a mesma coisa em dois aparelhos não duplica ao mesclar. */
export async function derivedId(text: string) {
  const hash = await sha256(new TextEncoder().encode(text))
  const [a, b, c, d, e] = [[0, 8], [8, 12], [13, 16], [17, 20], [20, 32]].map(([from, to]) => hash.slice(from, to))
  return `${a}-${b}-8${c}-a${d}-${e}`
}
