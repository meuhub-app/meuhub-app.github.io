// QR code no modo de bytes, correção de erros nível M (recupera até 15%). Norma ISO/IEC 18004.
// Índice = versão. A posição 0 não é usada.
const EC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26]
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16]
const MAX_VERSION = 20

/** Quantos bytes de dados e de correção cabem, ao todo, em uma versão. */
function rawCodewords(version: number) {
  let bits = (16 * version + 128) * version + 64
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2
    bits -= (25 * align - 10) * align - 55
    if (version >= 7) bits -= 36
  }
  return Math.floor(bits / 8)
}
const dataCodewords = (version: number) => rawCodewords(version) - EC_PER_BLOCK[version] * BLOCKS[version]

export const MAX_BYTES = dataCodewords(MAX_VERSION) - 3

/** Multiplicação no corpo GF(2^8) com o polinômio 0x11D. */
function multiply(a: number, b: number) {
  let result = 0
  for (let i = 7; i >= 0; i--) {
    result = (result << 1) ^ ((result >>> 7) * 0x11d)
    result ^= ((b >>> i) & 1) * a
  }
  return result
}

/** Bytes de correção Reed-Solomon. */
export function errorCorrection(data: number[], amount: number) {
  const divisor: number[] = Array.from({ length: amount }, (_, i) => (i === amount - 1 ? 1 : 0))
  let root = 1
  for (let i = 0; i < amount; i++) {
    for (let j = 0; j < amount; j++) divisor[j] = multiply(divisor[j], root) ^ (divisor[j + 1] ?? 0)
    root = multiply(root, 2)
  }
  const rest = Array<number>(amount).fill(0)
  for (const byte of data) {
    const factor = byte ^ rest.shift()!
    rest.push(0)
    divisor.forEach((value, i) => (rest[i] ^= multiply(value, factor)))
  }
  return rest
}

/** 15 bits: nível M (00), máscara e a proteção deles. */
export function formatBits(mask: number) {
  let rest = mask
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
  return ((mask << 10) | rest) ^ 0x5412
}

export function versionBits(version: number) {
  let rest = version
  for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25)
  return (version << 12) | rest
}

const masks = [
  (x: number, y: number) => (x + y) % 2 === 0,
  (_: number, y: number) => y % 2 === 0,
  (x: number) => x % 3 === 0,
  (x: number, y: number) => (x + y) % 3 === 0,
  (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]

/** Quadradinhos escuros, linha por linha. Nulo se o texto não cabe. */
export function qrCode(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)]
  let version = 1
  const header = () => (version < 10 ? 12 : 20)
  while (version <= MAX_VERSION && bytes.length * 8 + header() > dataCodewords(version) * 8) version++
  if (version > MAX_VERSION) return null

  const codewords = interleave(encode(bytes, version), version)
  const { cells, fixed } = drawPatterns(version)
  placeData(cells, fixed, codewords)
  const options = masks.map((mask, i) => {
    const next = cells.map((row, y) => row.map((dark, x) => (fixed[y][x] ? dark : dark !== mask(x, y))))
    drawFormat(next, i)
    return next
  })
  return options.reduce((best, option) => (penalty(option) < penalty(best) ? option : best))
}

function encode(bytes: number[], version: number) {
  const bits: number[] = []
  const add = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
  }
  add(4, 4) // Modo de bytes.
  add(bytes.length, version < 10 ? 8 : 16)
  bytes.forEach((byte) => add(byte, 8))
  const capacity = dataCodewords(version) * 8
  add(0, Math.min(4, capacity - bits.length))
  add(0, (8 - (bits.length % 8)) % 8)
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) add(pad, 8)
  return Array.from({ length: bits.length / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((byte, bit) => (byte << 1) | bit, 0))
}

/** Divide em blocos, calcula a correção de cada um e embaralha, para um risco na imagem não estragar um bloco inteiro. */
function interleave(data: number[], version: number) {
  const blocks = BLOCKS[version]
  const ec = EC_PER_BLOCK[version]
  const raw = rawCodewords(version)
  const short = Math.floor(raw / blocks) - ec
  const firstLong = blocks - (raw % blocks)
  let at = 0
  const parts = Array.from({ length: blocks }, (_, i) => {
    const part = data.slice(at, (at += short + (i < firstLong ? 0 : 1)))
    return { part, correction: errorCorrection(part, ec) }
  })
  const result: number[] = []
  for (let i = 0; i <= short; i++) for (const { part } of parts) if (i < part.length) result.push(part[i])
  for (let i = 0; i < ec; i++) for (const { correction } of parts) result.push(correction[i])
  return result
}

function alignments(version: number) {
  if (version === 1) return []
  const amount = Math.floor(version / 7) + 2
  const step = Math.ceil((version * 4 + 4) / (amount * 2 - 2)) * 2
  const last = version * 4 + 10
  return [6, ...Array.from({ length: amount - 1 }, (_, i) => last - i * step).reverse()]
}

function drawPatterns(version: number) {
  const size = version * 4 + 17
  const grid = () => Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const cells = grid()
  const fixed = grid()
  const set = (x: number, y: number, dark: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    cells[y][x] = dark
    fixed[y][x] = true
  }
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const ring = Math.max(Math.abs(dx), Math.abs(dy))
        set(cx + dx, cy + dy, ring !== 2 && ring !== 4)
      }
    }
  }
  const centers = alignments(version)
  const last = centers.length - 1
  centers.forEach((cx, i) =>
    centers.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    }),
  )
  // Reserva o lugar do formato; o valor certo entra com a máscara.
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      set(8, i, false)
      set(i, 8, false)
    }
  }
  for (let i = 0; i < 8; i++) {
    set(size - 1 - i, 8, false)
    set(8, size - 1 - i, false)
  }
  if (version >= 7) {
    const bits = versionBits(version)
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      set(a, b, dark)
      set(b, a, dark)
    }
  }
  return { cells, fixed }
}

function drawFormat(cells: boolean[][], mask: number) {
  const size = cells.length
  const bits = formatBits(mask)
  const bit = (i: number) => ((bits >>> i) & 1) === 1
  for (let i = 0; i < 6; i++) cells[i][8] = bit(i)
  cells[7][8] = bit(6)
  cells[8][8] = bit(7)
  cells[8][7] = bit(8)
  for (let i = 9; i < 15; i++) cells[8][14 - i] = bit(i)
  for (let i = 0; i < 8; i++) cells[8][size - 1 - i] = bit(i)
  for (let i = 8; i < 15; i++) cells[size - 15 + i][8] = bit(i)
  cells[size - 8][8] = true
}

/** Em ziguezague, de duas em duas colunas, da direita para a esquerda. */
function placeData(cells: boolean[][], fixed: boolean[][], codewords: number[]) {
  const size = cells.length
  let i = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++) {
      const upward = ((right + 1) & 2) === 0
      const y = upward ? size - 1 - step : step
      for (const x of [right, right - 1]) {
        if (fixed[y][x] || i >= codewords.length * 8) continue
        cells[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1
        i++
      }
    }
  }
}

/** Quanto menor, mais fácil para a câmera ler. */
function penalty(cells: boolean[][]) {
  const size = cells.length
  let points = 0
  const lines = [...cells, ...cells.map((_, x) => cells.map((row) => row[x]))]
  for (const line of lines) {
    let run = 1
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++
      else {
        if (run >= 5) points += run - 2
        run = 1
      }
    }
    const text = line.map(Number).join('')
    points += 40 * (text.split(/(?=10111010000)/).length - 1 + text.split(/(?=00001011101)/).length - 1)
  }
  let dark = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (cells[y][x]) dark++
      if (y > 0 && x > 0 && cells[y][x] === cells[y - 1][x] && cells[y][x] === cells[y][x - 1] && cells[y][x] === cells[y - 1][x - 1]) points += 3
    }
  }
  return points + 10 * Math.floor(Math.abs((dark * 100) / size ** 2 - 50) / 5)
}
