import { ArrowLeft } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Link } from 'react-router'

interface ScreenProps {
  title: string
  /** Título menor, para quando o destaque da capa é outra coisa. */
  quiet?: boolean
  /** Linha embaixo do título. */
  text?: ReactNode
  back?: { to: string; label: string }
  /** Botão ao lado do título. */
  action?: ReactNode
  /** O resto da capa. */
  top?: ReactNode
  /** Abas coladas na folha. */
  tabs?: ReactNode
  headingRef?: Ref<HTMLHeadingElement>
  children: ReactNode
}

/** O formato de toda tela com menu: a capa colorida em cima e a folha embaixo. */
export function Screen({ title, quiet, text, back, action, top, tabs, headingRef, children }: ScreenProps) {
  return (
    <div className="flex flex-1 flex-col bg-cover">
      <header className="on-cover">
        <div className={`screen pt-5 md:pt-9 ${tabs ? 'pb-5' : 'pb-6 md:pb-8'}`}>
          {back && (
            <Link to={back.to} className="button button-quiet mb-1 -ml-3">
              <ArrowLeft size={20} aria-hidden />
              {back.label}
            </Link>
          )}
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1
                ref={headingRef}
                tabIndex={headingRef ? -1 : undefined}
                className={`outline-none! ${quiet ? 'text-xl font-semibold' : 'text-4xl leading-none font-extrabold tracking-[-0.03em] md:text-5xl'}`}
              >
                {title}
              </h1>
              {text !== undefined && <p className="mt-2.5 min-h-6 max-w-prose text-muted">{text}</p>}
            </div>
            {action}
          </div>
          {top}
        </div>
        {tabs}
      </header>
      <div className={tabs ? 'paper paper-tabs' : 'paper'}>
        <div className="screen">{children}</div>
      </div>
    </div>
  )
}
