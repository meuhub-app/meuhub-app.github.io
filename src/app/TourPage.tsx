import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Art } from '../shared/Art.tsx'
import { backgrounds, type Color } from '../shared/colors.ts'
import { saveStoredList } from '../shared/preference.ts'
import { TOUR } from './tour.ts'

const steps: { title: string; text: string; art: string; color: Color }[] = [
  { title: 'Tudo do seu dia em um lugar', text: 'O Início junta tarefas, aulas, hábitos e o que mais você usar. Em “Arrumar”, escolha quais cartões aparecem.', art: 'agenda', color: 'blue' },
  { title: 'Escreva como você fala', text: 'Toque em “+” e escreva: “entregar relatório sexta 14h” ou “gastei 12,50 lanche”. O app entende, e você confere antes de salvar.', art: 'add', color: 'amber' },
  { title: 'Use só o que precisa', text: 'Em Configurações, desligue os módulos que não usa e mude a ordem do menu. O que está dentro deles continua guardado.', art: 'settings', color: 'violet' },
  { title: 'Seus dados são seus', text: 'Tudo fica só neste aparelho, sem conta e sem servidor. Por isso, faça backup: se o aparelho quebrar, é ele que traz tudo de volta.', art: 'backup', color: 'cyan' },
]

export function Component() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const { title, text, art, color } = steps[index]
  const last = index === steps.length - 1

  function finish() {
    saveStoredList(TOUR, ['done'])
    navigate('/', { replace: true })
  }

  return (
    <div className="screen grid min-h-[80dvh] content-center gap-5 pt-6 pb-36 md:pb-16">
      <div className={`on-bright grid h-56 place-items-end justify-center overflow-hidden rounded-[1.75rem] md:h-72 ${backgrounds[color]}`}>
        <Art name={art} className="h-44 md:h-60" />
      </div>
      <div aria-live="polite">
        <p className="text-sm font-semibold text-muted">
          {index + 1} de {steps.length}
        </p>
        <h1 className="title mt-1">{title}</h1>
        <p className="mt-2 min-h-24 max-w-prose text-lg">{text}</p>
      </div>
      <div className="flex justify-between gap-2">
        <button type="button" onClick={finish} className="button button-quiet -ml-3">
          {last ? 'Fechar' : 'Pular'}
        </button>
        <div className="flex gap-2">
          {index > 0 && (
            <button type="button" onClick={() => setIndex(index - 1)} className="button">
              Voltar
            </button>
          )}
          <button type="button" onClick={() => (last ? finish() : setIndex(index + 1))} className="button button-primary">
            {last ? 'Começar' : 'Próximo'}
          </button>
        </div>
      </div>
    </div>
  )
}
