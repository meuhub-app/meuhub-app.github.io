import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router'
import { expect, test } from 'vitest'
import { Layout } from './Layout.tsx'
import { SettingsPage } from './SettingsPage.tsx'

test('Configurações abre com o menu, o tema escuro e o azul como padrão', () => {
  const html = renderToString(
    <MemoryRouter initialEntries={['/configuracoes']}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/configuracoes" element={<SettingsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  expect(html).toContain('aria-current="page"')
  const checked = [...html.matchAll(/<input[^>]*>/g)].map(([input]) => input).filter((input) => input.includes('checked'))
  expect(checked.map((input) => input.match(/value="(\w+)"/)?.[1])).toEqual(['dark', 'blue'])
})
