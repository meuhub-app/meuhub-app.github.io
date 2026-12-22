# Decisões

## 22/12/2026
- **Pasta `meu-hub` na pasta do usuário, fora do OneDrive.** O OneDrive tentaria sincronizar milhares de arquivos de bibliotecas.
- **Modelo oficial do Vite (React + TypeScript).** Menos configuração própria para manter.
- **oxlint veio com o modelo e foi mantido.** Aponta erros comuns de React antes de rodar. Só é usado no desenvolvimento.
- **Bibliotecas entram no passo que as usa.** Um ensaio de instalação com React Router, Dexie, zod, fflate, lucide-react, vite-plugin-pwa, fake-indexeddb e fonte Inter não apontou conflitos.
- **Dados pessoais fora do Git.** O código deve ficar público, então escola, cidade e notas ficam só no app, e os commits usam o e-mail privado do GitHub.
- **Lembrete de backup semanal até a sincronização.** Até lá, cada dado existe em um só aparelho.
- **`deletedWith` em todo registro.** Restaurar um item pai não pode trazer filhos que já estavam excluídos antes.
- **Cópia interna antes de substituir dados ou migrar o banco.** O navegador não confirma se um arquivo baixado foi salvo.
- **Fase 2 em três partes.** Era grande demais para entregar de uma vez.

## Propostas aguardando resposta
- **Endereço:** GitHub Pages em uma organização só do app (`nome.github.io`). O banco pertence ao endereço, e outro site na mesma conta dividiria o armazenamento.
