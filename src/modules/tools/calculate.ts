export interface CalculateOptions {
  /** Ângulos de seno, cosseno e tangente em graus. */
  degrees?: boolean
  /** Resultado anterior, usado por "ans". */
  last?: number
}

const names = /^(asen|acos|atan|sen|sin|cos|tan|tg|log|ln|raiz|abs|ans|pi|e)/i

/** Conta escrita como texto: "2+3×4", "sen(30)", "200+10%". Erro de escrita lança uma mensagem para a pessoa. */
export function calculate(input: string, { degrees = true, last = 0 }: CalculateOptions = {}) {
  // No Brasil, ponto separa milhares só quando também há vírgula ("1.234,5").
  const text = input
    .replace(/\s+/g, '')
    .replace(/\d[\d.]*,\d+/g, (number) => number.replaceAll('.', '').replace(',', '.'))
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('√', 'raiz')
    .replaceAll('π', 'pi')
    .replaceAll('**', '^')
  let at = 0
  const take = (sign: string) => text.startsWith(sign, at) && ((at += sign.length), true)
  const angle = degrees ? Math.PI / 180 : 1

  function sum(): number {
    let value = product()
    for (;;) {
      const sign = take('+') ? 1 : take('-') ? -1 : 0
      if (!sign) return value
      const start = at
      const other = product()
      // "200 + 10%" quer dizer mais 10% de 200, como na calculadora do celular.
      const percent = /^[\d.]+%$/.test(text.slice(start, at))
      value += sign * (percent ? value * other : other)
    }
  }

  function product(): number {
    let value = signed()
    for (;;) {
      if (take('*')) value *= signed()
      else if (take('/')) {
        const other = signed()
        if (other === 0) throw new Error('Não dá para dividir por zero.')
        value /= other
      } else if (at < text.length && (text[at] === '(' || names.test(text.slice(at)))) value *= signed()
      else return value
    }
  }

  function signed(): number {
    if (take('-')) return -signed()
    if (take('+')) return signed()
    return power()
  }

  function power(): number {
    const base = suffix()
    // Da direita para a esquerda: 2^3^2 = 2^9.
    return take('^') ? base ** signed() : base
  }

  function suffix(): number {
    let value = atom()
    for (;;) {
      if (take('%')) value /= 100
      else if (take('!')) value = factorial(value)
      else return value
    }
  }

  function atom(): number {
    if (take('(')) {
      const value = sum()
      // Parêntese esquecido no fim é fechado sozinho.
      if (!take(')') && at < text.length) throw new Error('Confira a conta: falta alguma coisa.')
      return value
    }
    const number = text.slice(at).match(/^(\d+\.?\d*|\.\d+)/)?.[0]
    if (number) {
      at += number.length
      return Number(number)
    }
    const name = text.slice(at).match(names)?.[0].toLowerCase()
    if (!name) throw new Error(at < text.length ? 'Confira a conta: falta alguma coisa.' : 'A conta não terminou.')
    at += name.length
    if (name === 'pi') return Math.PI
    if (name === 'e') return Math.E
    if (name === 'ans') return last
    return apply(name, suffix(), angle)
  }

  if (!text) throw new Error('Escreva uma conta.')
  const value = sum()
  if (at < text.length) throw new Error('Confira a conta: falta alguma coisa.')
  if (!Number.isFinite(value)) throw new Error('O resultado não existe ou é grande demais.')
  // Tira o ruído dos números de computador: 0,1 + 0,2 mostra 0,3.
  return Number(value.toPrecision(13)) || 0
}

function apply(name: string, value: number, angle: number) {
  if (name === 'sen' || name === 'sin') return round(Math.sin(value * angle))
  if (name === 'cos') return round(Math.cos(value * angle))
  if (name === 'tan' || name === 'tg') {
    if (round(Math.cos(value * angle)) === 0) throw new Error('Essa tangente não existe.')
    return round(Math.tan(value * angle))
  }
  if (name === 'asen') return Math.asin(value) / angle
  if (name === 'acos') return Math.acos(value) / angle
  if (name === 'atan') return Math.atan(value) / angle
  if (name === 'abs') return Math.abs(value)
  if (name === 'raiz') {
    if (value < 0) throw new Error('Não existe raiz real de número negativo.')
    return Math.sqrt(value)
  }
  if (value <= 0) throw new Error('Só existe logaritmo de número maior que zero.')
  return name === 'log' ? Math.log10(value) : Math.log(value)
}

const round = (value: number) => Number(value.toFixed(14))

function factorial(value: number) {
  if (!Number.isInteger(value) || value < 0) throw new Error('Só existe fatorial de número inteiro, a partir de 0.')
  if (value > 170) throw new Error('O resultado não existe ou é grande demais.')
  let result = 1
  for (let i = 2; i <= value; i++) result *= i
  return result
}
