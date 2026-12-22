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
- **Visual de caderno, com Azul caneta como cor principal** (evoluiu para "capa e folha", no fim deste arquivo). O azul não se confunde com cores de aviso. Verde e laranja continuam disponíveis em Configurações. Ícone: o lápis que marca, em azul.
- **Letra Atkinson Hyperlegible Next.** Diferencia bem 1, l e I, e 0 e O. Vai dentro do app.
- **Um teste mede o contraste de todas as cores.** Mudar uma cor para um tom ilegível impede a publicação.
- **Tema, cor e menu recolhido ficam no localStorage, não no banco.** Precisam ser lidos antes de a tela aparecer, senão ela pisca na cor errada.
- **Endereços internos com `#`** (ex.: `/#/configuracoes`). O GitHub Pages não sabe abrir rotas internas direto e mostraria erro ao recarregar.
- **Edição salva a cada letra, direto no banco.** Título vazio não é salvo: volta o que estava antes de editar.
- **Tarefa nova é salva ao confirmar.** Até lá, o texto fica como rascunho no localStorage e volta se o app fechar.
- **Se o banco não conseguir salvar, o texto continua na tela** com um aviso que explica o motivo.
- **O contrato de módulo começa só com o que já é usado** (nome, ícone, rotas e adicionar). Busca, widgets, tabelas e calendário entram quando existirem.
- **O banco se chama `meu-hub`.** Versão publicada não muda: cada mudança cria a próxima, com migração e teste.
- **Banco na versão 2: lixeira, registros mínimos, cópias internas e dados do aparelho.** A cópia de antes da migração é feita dentro da própria migração: se algo falhar, tudo volta ao que era.
- **O "Desfazer" some em 10 segundos**, mas a tarefa continua na Lixeira por 30 dias.
- **O registro mínimo guarda o momento da exclusão, não o da limpeza.** Assim, uma edição feita depois da exclusão em outro aparelho ainda vence.
- **vite-plugin-pwa (com Workbox) guarda o app inteiro no aparelho.** Versão nova espera o toque em "Atualizar" e nunca recarrega sozinha.
- **O app pede armazenamento protegido ao abrir.** O navegador decide; o resultado aparece em Configurações.
- **O `npm audit` aponta 4 alertas moderados no Workbox**, que só roda no build. No que vai para o app são zero. Não usar `npm audit fix --force`: ele instala uma versão incompatível.
- **O navegador embutido do Claude não aceita service worker.** Testar instalação e uso offline no Edge ou no Chrome.
- **O backup leva tarefas, lixeira, registros mínimos, tema e cor.** Ficam de fora o que é só do aparelho (data do último backup, menu recolhido) e o rascunho de tarefa ainda não salva.
- **O arquivo de backup não tem senha**, e a tela avisa isso.
- **O lembrete conta desde a primeira tarefa** e pode ser adiado por um dia.
- **Mesclar: vence a mudança mais recente, por item.** No empate a regra é fixa, para celular e PC chegarem ao mesmo resultado. Vale o relógio de cada aparelho: um relógio errado pode fazer vencer a versão errada, por isso a prévia mostra os conflitos.
- **Importar e voltar atrás são tudo ou nada**, e sempre guardam antes uma cópia interna. Ficam as 3 mais novas.
- **O backup leva uma impressão digital (SHA-256) do conteúdo.** Um arquivo que mudou depois de exportado é recusado.
- **zod confere o arquivo importado.** Campo faltando, desconhecido ou inválido recusa o arquivo inteiro.
- **Ao fechar a edição, a linha mostra o texto digitado sem esperar o banco ser relido.** Com listas enormes a releitura demora, e reabrir a edição nesse intervalo partiria do texto velho.

## Fase 2a
- **Tarefa sem prazo aparece na visão Todas.** Ela não cabe nas outras quatro.
- **Tarefa repetida atrasada:** ao concluir, a próxima cai na primeira data futura.
- **Excluir uma lista mantém as tarefas**, que só ficam sem lista.
- **Concluir uma tarefa conclui também as subtarefas abertas**, com "Desfazer".
- **Clima fica para a 2c**, com os widgets: depende de internet e da cidade.
- **date-fns faz as contas de data.** Já estava no SPEC.
- **Repetição conta sempre a partir da data original (âncora)**, para o dia 31 voltar depois de um mês curto. Mudar o prazo na mão muda a âncora.
- **A próxima cópia tem um id calculado da série e da data.** Se dois aparelhos concluírem a mesma tarefa, mesclar não duplica a próxima.

## Visual novo: capa e folha
- **Toda tela é uma capa colorida em cima e uma folha embaixo** (`src/shared/Screen.tsx`). A capa tem a mesma cor nos dois temas; só a folha fica clara ou escura.
- **Cada cor é um par, caneta e marca-texto:** azul com amarelo, verde com rosa, laranja com azul-claro. O marca-texto só aparece no que está feito, no botão principal da capa e nos avisos.
- **As visões são abas de caderno** coladas na folha, para ficar claro o que cada uma muda.
- **O dia de hoje é o maior elemento do Início**, com os próximos 7 dias ao lado e um ponto por tarefa.
- **A prioridade do dia não se repete nas listas do Início.**
- **No celular, excluir fica dentro da tarefa**, e não em cada linha: menos toque errado. No PC, a lixeira aparece com o mouse ou com o Tab.
- **Continua uma letra só**, agora com pesos maiores nos títulos. Nenhuma biblioteca nova.
