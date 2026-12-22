/** Explica o que dá para fazer com o WhatsApp e o Teams, sem prometer o que eles não permitem. */
export function ConnectSettings() {
  return (
    <section className="card mt-3.5">
      <h2 className="heading">WhatsApp e Teams</h2>
      <dl className="mt-3 grid max-w-prose gap-4 [&_dt]:font-semibold [&_dd]:text-muted">
        <div>
          <dt>Enviar</dt>
          <dd>Abra uma tarefa e escolha WhatsApp ou Copiar para o Teams. Você escolhe a pessoa e envia.</dd>
        </div>
        <div>
          <dt>Receber no celular (Android, com o app instalado)</dt>
          <dd>Na mensagem, toque em Compartilhar e escolha Meu Hub. Você confere a tarefa antes de salvar.</dd>
        </div>
        <div>
          <dt>Receber no PC (Chrome ou Edge)</dt>
          <dd>
            Com a extensão, selecione o texto no WhatsApp Web ou no Teams, clique com o botão direito e escolha “Criar tarefa no Meu
            Hub”. A instalação está no{' '}
            <a href="https://github.com/meuhub-app/meuhub-app.github.io#extensão-para-chrome-e-edge" target="_blank" rel="noreferrer" className="font-semibold text-accent underline">
              guia do projeto
            </a>
            .
          </dd>
        </div>
      </dl>
      <p className="mt-4 max-w-prose text-muted">O app não lê suas conversas e não responde por você.</p>
    </section>
  )
}
