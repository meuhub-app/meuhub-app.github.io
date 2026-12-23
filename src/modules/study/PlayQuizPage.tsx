import { Check, X } from '../../shared/icons.tsx'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { createItems, listItems, useItem, type Item } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { useSave } from '../../shared/useSave.ts'
import { FullScreen } from './FullScreen.tsx'

export function Component() {
  const { id = '' } = useParams()
  const quiz = useItem('quiz', id)
  const [questions, setQuestions] = useState<Item<'question'>[]>()
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number>()
  const [wrong, setWrong] = useState<Item<'question'>[]>([])
  const [kept, setKept] = useState(false)
  const [save, error] = useSave()

  useEffect(() => {
    let current = true
    listItems('question', id).then((list) => current && setQuestions(list))
    return () => {
      current = false
    }
  }, [id])

  if (!questions || quiz === undefined) return null
  const back = `/estudo/quiz/${id}`
  const question = questions[index]

  function choose(option: number) {
    setChosen(option)
    if (option !== question.answer) setWrong([...wrong, question])
  }

  function restart() {
    setIndex(0)
    setChosen(undefined)
    setWrong([])
    setKept(false)
  }

  async function keep() {
    const mistakes = wrong.map(({ prompt, options, answer, explanation }) => ({ prompt, answer: options[answer], why: explanation, reviewed: false }))
    if (await save(createItems('mistake', mistakes, { parentId: quiz?.parentId ?? null }))) setKept(true)
  }

  if (!question) {
    const right = questions.length - wrong.length
    return (
      <FullScreen color="done" back={back}>
        <div className="my-auto py-8">
          <h1 className="text-[clamp(2.25rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance">
            {questions.length === 0 ? 'Este quiz não tem perguntas' : `Você acertou ${right} de ${questions.length}`}
          </h1>
          {wrong.length > 0 && (
            <ul className="mt-6 grid gap-3">
              {wrong.map((item) => (
                <li key={item.id}>
                  <p className="font-semibold wrap-anywhere">{item.prompt}</p>
                  <p className="wrap-anywhere">Certa: {item.options[item.answer]}</p>
                </li>
              ))}
            </ul>
          )}
          <p role="alert" className="mt-4 font-semibold text-danger empty:hidden">
            {error}
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {questions.length > 0 && (
              <button type="button" onClick={restart} className="button button-primary button-large px-7">
                Fazer de novo
              </button>
            )}
            {wrong.length > 0 && (
              <button type="button" onClick={keep} disabled={kept} className="button button-large">
                {kept ? 'Guardado no caderno de erros' : `Guardar ${plural(wrong.length, 'erro', 'erros')} para rever`}
              </button>
            )}
            <Link to={back} replace className="button button-large">
              Ver o quiz
            </Link>
          </div>
        </div>
      </FullScreen>
    )
  }

  const answered = chosen !== undefined
  return (
    <FullScreen color="cyan" back={back} note={`${index + 1} de ${questions.length}`}>
      <div className="my-auto grid gap-6 py-8">
        <h1 className="text-[clamp(1.5rem,5vw,2.5rem)] leading-[1.15] font-extrabold tracking-[-0.03em] whitespace-pre-wrap wrap-anywhere">{question.prompt}</h1>
        <ul className="grid gap-2">
          {question.options.map((option, i) => {
            const right = answered && i === question.answer
            const missed = answered && i === chosen && !right
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-disabled={answered || undefined}
                  onClick={() => !answered && choose(i)}
                  className={`flex min-h-13 w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold wrap-anywhere ${right ? 'border-ink bg-done text-on-bright' : missed ? 'border-ink bg-coral text-on-bright' : 'border-transparent bg-surface text-ink'}`}
                >
                  <span className="grid size-7 shrink-0 place-items-center">{right ? <Check size={22} aria-hidden /> : missed ? <X size={22} aria-hidden /> : String.fromCharCode(65 + i)}</span>
                  <span className="min-w-0 flex-1">{option}</span>
                  {right && <span>Certa</span>}
                  {missed && <span>Sua resposta</span>}
                </button>
              </li>
            )
          })}
        </ul>
        <div role="status">
          {answered && (
            <>
              <p className="text-xl font-extrabold">{chosen === question.answer ? 'Certo!' : 'Não foi desta vez.'}</p>
              {question.explanation && <p className="mt-1 text-lg whitespace-pre-wrap wrap-anywhere">{question.explanation}</p>}
            </>
          )}
        </div>
      </div>
      {answered && (
        <button
          type="button"
          autoFocus
          onClick={() => {
            setIndex(index + 1)
            setChosen(undefined)
          }}
          className="button button-primary button-large"
        >
          {index + 1 < questions.length ? 'Próxima' : 'Ver o resultado'}
        </button>
      )}
    </FullScreen>
  )
}
