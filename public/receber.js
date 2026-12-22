// Partes do service worker, que funcionam fora das telas do app.

// Recebe o texto que outro app compartilhou (WhatsApp, por exemplo).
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

// Toque em uma notificação: volta para o app, já na tela certa.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const address = `${self.registration.scope}#${event.notification.data?.to ?? '/'}`
  event.waitUntil(
    (async () => {
      const [open] = await self.clients.matchAll({ type: 'window' })
      if (!open) return self.clients.openWindow(address)
      await open.focus()
      return open.navigate(address)
    })(),
  )
})
