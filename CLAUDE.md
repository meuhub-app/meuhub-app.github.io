# Meu Hub

App pessoal (PWA) em português do Brasil, para uma pessoa só. Código público; dados só no aparelho.

**Antes de fazer qualquer coisa:** leia `docs/PROGRESSO.md` (onde estamos). Antes de cada fase, releia as seções dela em `docs/SPEC.md` (a fonte da verdade). Motivos das escolhas: `docs/DECISOES.md`.

## Prioridades, nesta ordem
Não perder dados > rapidez no uso > clareza > beleza > quantidade de funções.

## Regras
- Uma fase por vez, em passos pequenos. Plano antes de cada fase e **esperar o OK**.
- Passo pronto = testes, lint e build passando + app testado de verdade + `PROGRESSO.md` atualizado + um commit.
- Dizer a verdade: o que não foi testado (ex.: celular) é dito como não testado.
- Nada de botão sem função, dado falso ou tela "em breve".
- Nenhuma função fora do SPEC e nenhuma biblioteca nova sem explicar e receber OK.
- Falhou duas vezes? Parar e explicar o que se sabe.
- Nunca apagar o banco nem mandar limpar dados do site como solução.
- Nunca colocar no Git chaves, senhas, backups ou dados pessoais (escola, cidade, e-mail).
- Avisar antes de usar serviço pago, com cartão ou com idade mínima.
- O usuário é estudante, no Windows 11: linguagem simples, termos explicados, comandos em PowerShell, um por bloco.

## Código
- `src/app` (rotas, layout, temas), `src/shared` (comum), `src/modules/<nome>` (um por módulo).
- Um módulo não importa arquivos internos de outro.
- Data de calendário é texto `AAAA-MM-DD`; nunca `new Date("AAAA-MM-DD")`. Dinheiro em centavos inteiros.

## Comandos
`npm run dev` · `npm test` · `npm run lint` · `npm run build`
