export function ErrorPage() {
  return (
    <main className="screen py-16">
      <div className="card">
        <h1 className="title">Esta tela não abriu</h1>
        <p className="mt-3 text-muted">Algo deu errado ao montar a tela. Recarregue para tentar de novo.</p>
        <button type="button" onClick={() => location.reload()} className="button button-primary mt-6">
          Recarregar
        </button>
      </div>
    </main>
  )
}
