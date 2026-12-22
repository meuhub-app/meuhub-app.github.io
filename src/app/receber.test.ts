import { expect, test, vi } from 'vitest'

test('o texto compartilhado por outro app vai para depois do #, que não sai do aparelho', async () => {
  let listen = (_event: unknown) => {}
  vi.stubGlobal('self', { addEventListener: (name: string, listener: typeof listen) => void (name === 'fetch' && (listen = listener)), registration: { scope: 'https://exemplo.com/' } })
  // @ts-expect-error: é um script comum do service worker, sem tipos.
  await import('../../public/receber.js')

  const send = (request: Request) => {
    let response: Promise<Response> | undefined
    listen({ request, respondWith: (answer: Promise<Response>) => (response = answer) })
    return response
  }
  const body = new FormData()
  body.set('text', 'Prova sexta & 8h #escola')
  const answer = await send(new Request('https://exemplo.com/receber', { method: 'POST', body }))
  expect(answer?.status).toBe(303)
  const url = new URL(answer!.headers.get('location')!)
  expect(url.search).toBe('')
  expect(url.hash).toBe(`#/receber?texto=${encodeURIComponent('Prova sexta & 8h #escola')}`)

  expect(send(new Request('https://exemplo.com/receber'))).toBeUndefined()
  expect(send(new Request('https://exemplo.com/outra', { method: 'POST' }))).toBeUndefined()
  vi.unstubAllGlobals()
})
