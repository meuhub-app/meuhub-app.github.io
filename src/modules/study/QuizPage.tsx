import { Pencil, Play } from '../../shared/icons.tsx'
import { Link, useParams } from 'react-router'
import { Dialogs } from '../../shared/Dialogs.tsx'
import { useItem, useItems } from '../../shared/db/items.ts'
import { Screen } from '../../shared/Screen.tsx'
import { plural } from '../../shared/text.ts'
import { Empty, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'
import { studyForms } from './forms.tsx'

export function Component() {
  const { id = '' } = useParams()
  const quiz = useItem('quiz', id)
  const questions = useItems('question', id)
  const { open, create } = useDialogs()
  if (quiz === null) {
    return (
      <div className="screen pt-10">
        <Empty title="Este quiz não está aqui" text="Ele pode estar na lixeira.">
          <Link to="/estudo?aba=quizzes" className="button button-primary">
            Ver os quizzes
          </Link>
        </Empty>
      </div>
    )
  }
  if (!quiz || !questions) return null
  return (
    <Screen
      title={quiz.name}
      text={plural(questions.length, 'pergunta', 'perguntas')}
      back={{ to: '/estudo?aba=quizzes', label: 'Quizzes' }}
      cover={{ color: 'cyan', art: 'study' }}
      action={
        <>
          {questions.length > 0 && (
            <Link to={`/estudo/quiz/${id}/jogar`} className="button button-primary">
              <Play size={20} aria-hidden />
              Começar
            </Link>
          )}
          <button type="button" onClick={() => open(id)} className="button">
            <Pencil size={18} aria-hidden />
            Editar quiz
          </button>
        </>
      }
    >
      <Section title="Perguntas" onAdd={() => create('question', { parentId: id })}>
        {questions.length === 0 ? (
          <p className="card text-muted">Adicione a primeira pergunta.</p>
        ) : (
          <Rows label="Perguntas">
            {questions.map((question) => (
              <Row key={question.id} title={question.prompt} meta={`Resposta: ${question.options[question.answer]}`} onOpen={() => open(question.id)} />
            ))}
          </Rows>
        )}
      </Section>
      <Dialogs forms={studyForms} />
    </Screen>
  )
}
