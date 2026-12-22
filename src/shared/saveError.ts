/** Explica em português por que algo não foi salvo no banco. */
export function saveErrorMessage(error: unknown) {
  // O Dexie às vezes embrulha a falta de espaço em outro erro.
  const { name, inner } = error as { name?: string; inner?: { name?: string } }
  return name === 'QuotaExceededError' || inner?.name === 'QuotaExceededError'
    ? 'Falta espaço no aparelho, e a mudança não foi salva. Libere espaço e tente de novo.'
    : 'A mudança não foi salva. Tente de novo; se continuar, feche e abra o app.'
}
