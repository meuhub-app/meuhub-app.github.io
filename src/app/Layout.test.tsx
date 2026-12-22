import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router'
import { expect, test, vi } from 'vitest'
import { Layout } from './Layout.tsx'
import { SettingsPage } from './SettingsPage.tsx'

// Só existem no navegador.
vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false] }) }))
vi.stubGlobal('matchMedia', () => ({ matches: false }))

test('Configurações abre com o menu, o tema claro e o coral como padrão', () => {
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
  const checked = [...html.matchAll(/<input[^>]*>/g)].map(([input]) => input).filter((input) => input.includes('type="radio"') && input.includes('checked'))
  expect(checked.map((input) => input.match(/value="(\w+)"/)?.[1])).toEqual(['light', 'orange'])
})
