import { Calculator, CaseSensitive, Coins, Dices, ImageDown, KeyRound, QrCode, Ruler, Shuffle, type Icon as IconType } from '../../shared/icons.tsx'
import { lazy, type ComponentType } from 'react'
import type { Color } from '../../shared/colors.ts'

interface Tool {
  name: string
  about: string
  icon: IconType
  color: Color
  View: ComponentType
}

export const tools: Record<string, Tool> = {
  calculadora: { name: 'Calculadora', about: 'Contas simples e científicas', icon: Calculator, color: 'coral', View: lazy(() => import('./CalculatorTool.tsx')) },
  conversor: { name: 'Conversor', about: 'Medidas, tempo e temperatura', icon: Ruler, color: 'amber', View: lazy(() => import('./ConverterTool.tsx')) },
  palavras: { name: 'Contador de palavras', about: 'Para redações e trabalhos', icon: CaseSensitive, color: 'violet', View: lazy(() => import('./WordsTool.tsx')) },
  qr: { name: 'QR code', about: 'De um link ou texto', icon: QrCode, color: 'cyan', View: lazy(() => import('./QrTool.tsx')) },
  sorteador: { name: 'Sorteador', about: 'Nomes, números e grupos', icon: Shuffle, color: 'pink', View: lazy(() => import('./RaffleTool.tsx')) },
  dados: { name: 'Dados', about: 'De 4 a 20 lados', icon: Dices, color: 'blue', View: lazy(() => import('./DiceTool.tsx')) },
  moeda: { name: 'Cara ou coroa', about: 'Para decidir na hora', icon: Coins, color: 'amber', View: lazy(() => import('./CoinTool.tsx')) },
  senhas: { name: 'Gerador de senhas', about: 'Nada fica guardado', icon: KeyRound, color: 'violet', View: lazy(() => import('./PasswordTool.tsx')) },
  imagem: { name: 'Diminuir imagem', about: 'Tamanho e formato', icon: ImageDown, color: 'cyan', View: lazy(() => import('./ImageTool.tsx')) },
}
