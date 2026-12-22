export function ErrorPage() {
  return (
    <main className="on-cover min-h-dvh">
      <div className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="text-4xl leading-none font-extrabold tracking-[-0.03em]">Esta tela não abriu</h1>
        <p className="mt-3 text-muted">Algo deu errado ao montar a tela. Recarregue para tentar de novo.</p>
        <button type="button" onClick={() => location.reload()} className="button button-primary mt-6">
          Recarregar
        </button>
      </div>
    </main>
  )
}
