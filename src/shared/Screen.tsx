import { ArrowLeft } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Link } from 'react-router'
import { Art } from './Art.tsx'
import { backgrounds, type Color } from './colors.ts'

interface ScreenProps {
  title: string
  /** Linha em cima do título. */
  greeting?: string
  /** Linha embaixo do título. */
  text?: ReactNode
  back?: { to: string; label: string }
  /** Botão ao lado do título. */
  action?: ReactNode
  /** Ocupa mais largura no PC. */
  wide?: boolean
  headingRef?: Ref<HTMLHeadingElement>
  /** Capa colorida com uma ilustração, no lugar do título simples. */
  cover?: { color: Color; art: string | ReactNode }
  children: ReactNode
}

/** O formato de toda tela com menu: título em cima e o conteúdo embaixo. */
export function Screen({ title, greeting, text, back, action, wide, headingRef, cover, children }: ScreenProps) {
  const words = (
    <div>
      {greeting && <p className="mb-0.5 font-medium text-muted">{greeting}</p>}
      <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="title wrap-anywhere outline-none! first-letter:uppercase">
        {title}
      </h1>
    </div>
  )
  return (
    <div className={`screen pt-6 pb-36 md:pt-10 md:pb-16 ${cover ? 'pt-4 md:pt-7' : ''} ${wide ? 'screen-wide' : ''}`}>
      <header className={cover ? '' : 'mb-5 md:mb-7'}>
        {back && (
          <Link to={back.to} className="button button-quiet mb-1 -ml-3">
            <ArrowLeft size={20} aria-hidden />
            {back.label}
          </Link>
        )}
        {cover ? (
          <>
            <div className={`cover on-bright ${backgrounds[cover.color]}`}>
              {typeof cover.art === 'string' ? <Art name={cover.art} className="cover-art" /> : <div className="cover-art">{cover.art}</div>}
              {words}
              {text !== undefined && <p className="mt-1.5 min-h-6 max-w-prose font-medium">{text}</p>}
            </div>
            {action && <div className="mt-4 flex flex-wrap gap-2">{action}</div>}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 md:min-h-13.5">
              {words}
              {action}
            </div>
            {text !== undefined && <p className="mt-2 min-h-6 max-w-prose text-muted">{text}</p>}
          </>
        )}
      </header>
      {children}
    </div>
  )
}
