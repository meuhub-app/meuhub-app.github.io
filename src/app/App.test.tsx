import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App.tsx'

test('a tela inicial mostra o nome do app', () => {
  expect(renderToString(<App />)).toContain('Meu Hub')
})
