import { CircleHelp } from '../../shared/icons.tsx'
import { colorOf } from '../../shared/colors.ts'
import { useItems } from '../../shared/db/items.ts'
import { plural } from '../../shared/text.ts'
import { Empty, Row, Rows, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'

export function QuizzesTab() {
  const quizzes = useItems('quiz')
  const questions = useItems('question')
  const subjects = useItems('subject')
  const { create } = useDialogs()
  if (!quizzes || !questions || !subjects) return null
  if (quizzes.length === 0) {
    return (
      <Empty title="Faça as suas perguntas" text="Escreva perguntas de múltipla escolha com a explicação da resposta e teste o que você sabe antes da prova.">
        <button type="button" onClick={() => create('quiz')} className="button button-primary">
          Criar quiz
        </button>
      </Empty>
    )
  }
  return (
    <Section title="Quizzes" onAdd={() => create('quiz')}>
      <Rows label="Quizzes">
        {quizzes.map((quiz) => {
          const subject = subjects.find(({ id }) => id === quiz.parentId)
          return (
            <Row
              key={quiz.id}
              title={quiz.name}
              icon={CircleHelp}
              color={subject?.color ?? colorOf(quiz.id)}
              to={`/estudo/quiz/${quiz.id}`}
              meta={
                <>
                  <span>{plural(questions.filter(({ parentId }) => parentId === quiz.id).length, 'pergunta', 'perguntas')}</span>
                  {subject && <span>{subject.name}</span>}
                </>
              }
            />
          )
        })}
      </Rows>
    </Section>
  )
}
