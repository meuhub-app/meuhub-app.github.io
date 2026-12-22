// Parte do service worker: recebe o texto que outro app compartilhou (WhatsApp, por exemplo).
// O texto vai para depois do #, que o navegador nunca envia pela internet.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'POST' || !url.pathname.endsWith('/receber')) return
  event.respondWith(
    (async () => {
      const data = await event.request.formData().catch(() => new FormData())
      const text = ['title', 'text', 'url'].map((name) => data.get(name)).filter(Boolean).join('\n')
      return Response.redirect(`${self.registration.scope}#/receber?texto=${encodeURIComponent(text)}`, 303)
    })(),
  )
})
