import { useEffect, useRef } from 'react'

interface UndoBarProps {
  text: string
  /** Leva o foco para "Desfazer". Use quando o item que tinha o foco sumiu da tela. */
  focus?: boolean
  onUndo: () => void
  onTimeout: () => void
}

/** Aviso que some sozinho. Dê uma `key` diferente a cada aviso, para recomeçar a contagem. */
export function UndoBar({ text, focus, onUndo, onTimeout }: UndoBarProps) {
  const timeout = useRef(onTimeout)
  useEffect(() => {
    const timer = setTimeout(() => timeout.current(), 10_000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-x-5 bottom-26 z-10 flex min-h-13.5 items-center justify-between gap-3 rounded-[1.125rem] bg-ink p-1 pl-5 font-medium text-page md:right-6 md:bottom-6 md:left-auto md:max-w-md md:min-w-80">
      {text}
      <button
        type="button"
        autoFocus={focus}
        onClick={onUndo}
        className="min-h-11 rounded-2xl px-4 font-bold underline underline-offset-3 -outline-offset-3! outline-page!"
      >
        Desfazer
      </button>
    </div>
  )
}
