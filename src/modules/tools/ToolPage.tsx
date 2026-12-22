import { Suspense } from 'react'
import { Navigate, useParams } from 'react-router'
import { Screen } from '../../shared/Screen.tsx'
import { tools } from './tools.ts'

export function Component() {
  const { id = '' } = useParams()
  if (!Object.hasOwn(tools, id)) return <Navigate to="/ferramentas" replace />
  const { name, View } = tools[id]
  return (
    <Screen title={name} back={{ to: '/ferramentas', label: 'Ferramentas' }}>
      <Suspense fallback={null}>
        <View />
      </Suspense>
    </Screen>
  )
}
