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
- **Visual de caderno, com Azul caneta como cor principal** (substituído pela "linha do dia", no fim deste arquivo). O azul não se confunde com cores de aviso. Verde e laranja continuam disponíveis em Configurações. Ícone: o lápis que marca, em azul.
- **Letra Atkinson Hyperlegible Next** (substituída pela Inter, no fim deste arquivo).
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

## Visual: linha do dia
Escolhido pelo usuário em 22/12/2026, entre três desenhos feitos a partir das fotos da pesquisa. Substitui os visuais anteriores (caderno e "capa e folha"), de que ele não gostou.
- **O dia é uma linha do tempo.** Tarefas sem hora primeiro, depois pela hora, com um traço no momento atual.
- **A cápsula colorida é o botão de concluir.** Verde quer dizer sempre "feito", e por isso não é cor de tarefa. A prioridade do dia é a cápsula alta.
- **A cor da tarefa vem da lista dela**; sem lista, é da própria tarefa e não muda. É calculada: nada novo no banco. A janela da tarefa e o modo foco usam a mesma cor.
- **Em cima de cor viva, o texto é sempre escuro.** Branco não teria contraste suficiente (WCAG AA) nessas cores.
- **O tema claro passou a ser o padrão**, e o coral a cor padrão, porque é o desenho que o usuário escolheu. O SPEC dizia escuro. Quem já tinha escolhido tema ou cor continua com a sua escolha.
- **A cor coral é guardada com o nome antigo, `orange`**, para os backups já feitos continuarem valendo.
- **Letra Inter**, só com as letras latinas (48 KB). Substitui a Atkinson Hyperlegible Next.
- **No celular, "O que faço agora?" fica fixo em cima do menu**, ao alcance do polegar.
- **No celular, excluir fica dentro da tarefa**, e não em cada linha: menos toque errado. No PC, a lixeira aparece com o mouse ou com o Tab.
- **O ícone do app continua o lápis azul**, que o usuário escolheu.

## Pacotes (a partir de 22/12/2026)
- **Uma tabela só (`items`) para todos os módulos novos**, com o tipo de cada item. Tarefas e listas continuam nas tabelas delas. Assim backup, lixeira, busca e etiquetas valem para tudo sem código repetido. Os campos de cada tipo ficam em `src/shared/db/schemas.ts` e são conferidos em toda gravação, para o backup nunca guardar algo que depois não possa ser importado.
- **Campo novo em um tipo já publicado precisa de versão nova do banco, migração e teste.**
- **Arquivos anexados ficam em outra tabela (`files`)**, para as listas abrirem sem ler fotos e áudios.
- **Excluir um item leva o que está dentro dele** (`deletedWith`), e restaurar traz tudo de volta.
- **As imagens são SVG desenhados para o app.** Funcionam sem internet, são leves (24 KB todas) e não têm dono de fora.
- **Pets contam as tarefas concluídas desde a adoção** e guardam o maior número que já tiveram: desmarcar ou apagar tarefas antigas não faz o pet encolher.
- **O texto recebido de outro app vai no endereço, depois do `#`**, parte que o navegador nunca envia pela internet. O teste `receber.test.ts` confere isso. O endereço é trocado logo em seguida, para a mensagem não ficar no histórico.
- **A extensão só pede a permissão do menu do botão direito** e só aparece no WhatsApp Web e no Teams.
- **Teams tem botão de copiar**, e não de abrir a conversa: o Teams novo ignora o texto que vem pronto no link.
- **Desligar módulo, ordem e tamanho dos cartões do Início ficam em cada aparelho**, fora do backup, como o tema.
- **Notas são texto comum com sinais simples (Markdown)**, com botões que escrevem os sinais. Um editor visual exigiria uma biblioteca grande. A tela "Ver" monta elementos do React, nunca HTML: nada digitado ou importado é executado.
- **Só endereços `http` e `https` viram link.**
- **Os links `[[nome]]` mudam quando a pessoa termina de editar o título**, e não a cada letra. Se outra nota ainda tem o nome antigo, os links continuam com ela.
- **Fotos são reduzidas para até 1600 px (WebP)** e o áudio é gravado em 32 kbps, com até 30 minutos, para caber no aparelho e no backup.
- **Nota aberta e deixada em branco some sozinha** depois de 10 minutos.
- **A frase do botão "+" pode ser de outro módulo.** O app avisa o que entendeu e abre o formulário preenchido; nada é salvo sem a pessoa confirmar.
- **O QR code é calculado pelo próprio app** (cerca de 200 linhas), sem biblioteca. O teste compara com valores conhecidos da norma e lê o código de volta com um leitor escrito à parte.
- **Na calculadora, "200 + 10%" dá 220**, como na calculadora do celular.
- **Sorteios e senhas usam o gerador seguro do navegador**, sem dar mais chance a nenhum resultado.
- **Aulas previstas no ano:** contadas pelas datas do ano letivo ou, sem elas, 40 semanas de grade. A pessoa pode escrever o número certo.
- **A nota necessária é sempre arredondada para cima** (6,66 vira 6,7). Recuperação ainda não entra na conta.
- **A janela do evento tem "Salvar"**, ao contrário das outras: em um evento repetido é preciso escolher antes o que muda. Os dias trocados viram um evento separado, e a série guarda a exceção.
- **Arrastar um evento repetido muda só aquele dia.** Para mudar a série, abra o evento.
- **Avisos com hora marcada saem pelo calendário do celular** (arquivo `.ics`): um app web fechado não consegue tocar alarme sem um servidor.
- **Revisão espaçada:** cartão novo ou recém-errado não perde facilidade de novo ao errar na mesma sessão; a perda conta uma vez por esquecimento. "Fácil" nunca volta antes de "Bom".
- **Tempo de revisão entra nas horas de estudo**, com no máximo 1 minuto por cartão: deixar a tela aberta não conta.
- **O foco é calculado pelo horário de início.** Terminado com o app fechado, é guardado na próxima vez que o Início ou o Estudo abrir. O id do registro vem do horário, para nunca contar em dobro.
- **O relógio do foco fica só neste aparelho**; o tempo estudado entra no backup.
- **O plano de estudos não é gravado:** é refeito a partir de hoje, com o que ainda não foi marcado. Por isso nunca fica velho.
- **Planilhas do Excel antigas** (Windows-1252) são reconhecidas, para "ã" não virar outro sinal.
- **O XP não é guardado: é calculado dos registros.** Por isso desmarcar tira o XP, e marcar de novo não dá em dobro. Uma tarefa concluída que foi para a lixeira conta até ser apagada de vez.
- **Conquista ganha fica guardada com a data**, mesmo se os registros forem apagados.
- **As missões saem da data**, sem sorteio: são as mesmas no celular e no PC. Não dão XP a mais, porque o SPEC limita o XP a tarefas, hábitos e estudo.
- **Marcação de hábito, remédio e rotina tem id calculado** (item + dia): marcar nos dois aparelhos não duplica ao juntar.
- **Remédios não entram na Agenda**, para não encher todos os dias; vão direto para o arquivo do calendário, repetindo todo dia.
- **A última coluna do quadro é a das tarefas concluídas**, sem guardar nada a mais: concluir em Tarefas ou mover para lá é a mesma coisa.
- **Projetos usa Tarefas só por `src/modules/tasks/public.ts`.** É a exceção combinada à regra de um módulo não importar o outro.
- **Conta que se repete é lançada quando o app abre**, com id calculado (conta + dia) e o último dia conferido guardado. Não lança duas vezes, não relança o passado se a data mudar, e não traz de volta o que foi apagado. Excluir a conta não apaga os gastos já feitos.
- **Cápsula do tempo não é cofre:** o app esconde o texto até o dia, mas quem abrir o arquivo do backup consegue ler. A tela diz isso.
- **Lugares visitados é uma lista, e não um mapa desenhado:** o mapa precisaria de uma biblioteca e de baixar mapas. O botão abre o OpenStreetMap com o nome do lugar.
- **Juntar PDFs precisa de uma biblioteca** (`pdf-lib`): o formato é complicado demais para escrever do zero com segurança. Espera o OK do usuário.
