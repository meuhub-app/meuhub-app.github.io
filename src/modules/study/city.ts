export const PLOTS = 24
const MAX_FLOORS = 8

/** Andares de cada terreno. Cada hora de estudo ergue um prédio; com todos de pé, cada hora aumenta um deles. */
export function cityFloors(hours: number) {
  return Array.from({ length: PLOTS }, (_, plot) => {
    // Espalha as construções, em vez de encher da esquerda para a direita.
    const turn = (plot * 7) % PLOTS
    return hours > turn ? Math.min(MAX_FLOORS, 1 + ((plot * 5) % 3) + Math.floor((hours - turn - 1) / PLOTS)) : 0
  })
}
