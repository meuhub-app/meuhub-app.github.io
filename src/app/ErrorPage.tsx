export function ErrorPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-[1.75rem] leading-tight font-bold">Esta tela não abriu</h1>
      <p className="mt-3 text-muted">Algo deu errado ao montar a tela. Recarregue para tentar de novo.</p>
      <button
        type="button"
        onClick={() => location.reload()}
        className="mt-6 min-h-11 rounded-lg bg-fill px-5 font-semibold text-on-fill"
      >
        Recarregar
      </button>
    </main>
  )
}
