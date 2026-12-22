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

- **Código público no GitHub, publicado pelo GitHub Pages.** É grátis, não pede cartão e aceita a partir de 13 anos. O site só é publicado se lint, testes e build passarem.
- **O caminho do site vem do GitHub na hora do build.** Mudar de endereço não exige mexer no código.
- **Endereço definitivo: https://meuhub-app.github.io/**, em uma organização do GitHub só do app. O banco pertence ao endereço, e outro site na mesma conta dividiria o armazenamento. Por isso: não renomear a organização, não mudar o nome do repositório e não publicar outros sites nela.
