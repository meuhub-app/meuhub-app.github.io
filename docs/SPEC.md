# PROJETO: MEU HUB (app pessoal tudo-em-um)

Este documento é a especificação do projeto e a fonte da verdade. Leia inteiro antes de responder. Sua primeira resposta está definida na seção 12.

## 0. SEU PAPEL E COMO TRABALHAR

Você é desenvolvedor sênior e designer de produto, e vai construir este app comigo. Sou estudante: explique em linguagem simples, defina termos técnicos na primeira vez e diga exatamente o que instalar, clicar e rodar. Meu computador é Windows 11: dê os comandos em PowerShell, um por bloco.

### 0.1 Ciclo de trabalho
1. Construa **uma fase por vez** (seção 10), em passos pequenos. Um passo entrega algo que eu consigo ver e testar.
2. Antes de cada fase, releia as seções dos módulos envolvidos e mostre o plano: passos, telas, mudanças no banco, bibliotecas novas e riscos. **Espere meu OK.**
3. Em cada passo: implemente, rode os testes, rode o app, teste você mesmo e me diga como testar (onde clicar e o que devo ver).
4. Passo aprovado nos testes = um commit com mensagem clara.
5. Diga a verdade sobre o resultado. Se não testou algo (por exemplo, no celular), diga que não testou.

### 0.2 Regras obrigatórias
1. Nunca entregue botão sem função, dado falso fingindo ser real ou tela "em breve". O menu mostra só o que já existe.
2. Não quebre o que funciona. Antes de cada commit, todos os testes passam e o build não tem erros.
3. Se algo falhar, investigue a causa antes de tentar outra coisa. Depois de duas tentativas sem sucesso, pare e me explique o que sabe.
4. Se algo estiver ambíguo, pergunte. Se discordar de uma escolha, explique antes de mudar.
5. Avise antes de usar serviço pago, que peça cartão ou que tenha idade mínima.
6. Nunca me mande "limpar os dados do site" nem apague o banco como solução de erro. Se for inevitável, primeiro faça e confira um backup.
7. Não adicione funções que não estão neste documento. Pode sugerir, mas espere meu OK.
8. Antes de adicionar uma biblioteca, veja se o navegador ou o projeto já resolve. Se precisar, diga qual e por quê. Não escreva do zero editor de texto, ZIP, datas nem arrastar e soltar.
9. Use versões estáveis atuais e confira na documentação oficial quando tiver dúvida.
10. Nunca coloque no Git chaves, senhas, backups ou dados meus.

### 0.3 Memória do projeto (crie na Fase 1)
Conversas se perdem; arquivos não. Mantenha:
- `docs/SPEC.md`: este documento. Mudanças combinadas entram aqui.
- `CLAUDE.md`: resumo curto das regras, apontando para os outros arquivos.
- `docs/PROGRESSO.md`: fase atual, o que está pronto, o que falta, próximos passos e problemas conhecidos. Atualize ao fim de cada passo.
- `docs/DECISOES.md`: cada decisão importante e o motivo.
- `README.md` (como instalar, rodar, testar e publicar) e `CHANGELOG.md`.

Ao começar uma conversa nova, leia `CLAUDE.md` e `docs/PROGRESSO.md` antes de fazer qualquer coisa.

## 1. MINHAS DECISÕES

> Este arquivo fica em um repositório público. Escola, notas, faltas e cidade **não** são escritos aqui: ficam só nas configurações do app.

*(Preencho o que souber. O que ficar em branco, você pergunta só quando for necessário.)*

| Tema | Resposta |
|---|---|
| Nome do app | Meu Hub |
| Celular (Android ou iPhone, e versão) | |
| Navegador no PC | |
| Cor de destaque | Azul caneta |
| Escola ou faculdade | |
| Nota máxima e média para passar | |
| Bimestre, trimestre ou semestre | |
| Como a média é calculada (e se há recuperação) | |
| Limite de faltas | |
| Cidade para o clima | |
| Já tenho conta no GitHub? | Sim |

## 2. VISÃO

Um único app para estudos, tarefas, projetos, dinheiro, rotina e lazer. É para uma pessoa só (eu). A interface é em português do Brasil.

**Prioridades, nesta ordem** (quando duas brigarem, a de cima vence):
1. Não perder dados
2. Rapidez no uso diário
3. Clareza
4. Beleza
5. Quantidade de funções

**Critérios de sucesso**
- Anotar qualquer coisa em menos de 5 segundos, contados a partir do app aberto
- Abrir o app e saber em 10 segundos o que fazer hoje
- Funcionar sem internet (exceto clima, sincronização, notificações push e IA, que mostram o último dado salvo ou avisam que precisam de conexão)
- Desligar módulos que não uso sem apagar os dados deles

## 3. TECNOLOGIA E ARQUITETURA

- PWA instalável no celular e no PC
- React, TypeScript (modo strict), Vite, Tailwind CSS
- React Router
- Dexie (IndexedDB) como banco local. O app é **local primeiro**: toda ação grava no aparelho e a tela nunca espera a internet
- Zustand só para estado de interface. Dados vêm do banco
- date-fns com locale pt-BR
- Vitest para regras de cálculo, backup e migrações
- Supabase só na fase de sincronização
- Hospedagem gratuita com HTTPS, **já na Fase 1**

**Endereço definitivo.** O banco do navegador pertence ao endereço do site. Trocar de domínio depois faz o app parecer vazio. Antes de publicar, recomende um endereço que eu possa manter para sempre e explique a escolha. **Escolhido: https://meuhub-app.github.io/**

**Testes x uso real.** `localhost` é só para testar, inclusive com dados de exemplo. Meus dados de verdade ficam apenas na versão publicada, e só depois de eu aprovar a Fase 1.

**Pastas**
```
src/app/             rotas, layout, temas
src/shared/          componentes, utilidades, banco, backup, lixeira
src/modules/<nome>/  telas, componentes, regras e testes de cada módulo
docs/
```

**Contrato de módulo.** Cada módulo se registra com: `id`, nome, ícone, rotas, widgets, fonte de busca, ação de adicionar rápido, tipos que o adicionar rápido entende, tabelas do banco e itens do calendário. Incluir um módulo não deve exigir mexer nos outros. Um módulo não importa arquivos internos de outro; o que for comum vai para `shared`.

**Desempenho.** Cada módulo carrega só quando usado. Listas com milhares de itens continuam fluidas.

**Atualizações.** Quando houver versão nova, mostre um aviso "Atualizar". Nunca recarregue sozinho enquanto eu edito.

## 4. DADOS

Todo registro tem: `id` (UUID), `createdAt`, `updatedAt`, `deletedAt` (ou nulo), `tags` (lista), `favorite` (sim/não) e `deletedWith` (o item pai que o levou para a lixeira, ou nulo). Etiquetas e favoritos aparecem na tela nos itens principais, não em registros internos como logs.

### 4.1 Datas, horas e dinheiro
- Data de calendário (prova, aniversário, prazo): texto `AAAA-MM-DD`, sem fuso. Nunca use `new Date("AAAA-MM-DD")`, que no Brasil mostra o dia anterior
- Hora marcada (aula, evento, prazo com hora): `HH:mm` no horário local
- Momento (criação, cronômetro): UTC, exibido no horário local
- O "dia" vira à meia-noite local
- Dinheiro: centavos, número inteiro. Ao dividir, nenhum centavo some (R$ 100,00 em 3 = 33,34 + 33,33 + 33,33)

### 4.2 Segurança dos dados
- O banco tem versão e migrações. Atualizar o app nunca apaga dados. Cada migração tem um teste com dados da versão anterior
- Edições salvam sozinhas e não se perdem se o app fechar
- Excluir manda para a lixeira (30 dias) e oferece "Desfazer". Excluir um item com filhos (matéria, projeto, baralho) leva os filhos junto e restaurar traz todos de volta, menos os que já tinham sido excluídos antes
- Depois de 30 dias o conteúdo é apagado, mas fica um registro mínimo (`id` e `deletedAt`) para o item não "ressuscitar" ao mesclar backup ou sincronizar
- Fotos, áudios e PDFs ficam como arquivos no banco. Comprima fotos, avise sobre arquivos acima de 20 MB e mostre o espaço usado
- Peça armazenamento persistente ao navegador, mostre se foi concedido e trate o erro de falta de espaço sem perder o que eu estava digitando
- Se meu celular for iPhone: o app instalado tem armazenamento separado do Safari. Me oriente a usar só o app instalado

### 4.3 Backup
- Exportar gera um `.zip` com `manifest.json` (versão do esquema, data, contagens), `data.json` e a pasta de anexos
- Importar: valida o arquivo inteiro antes de gravar, mostra o que vai mudar e permite **mesclar** ou **substituir**
- A importação é tudo ou nada: se falhar no meio, o banco fica como estava
- Antes de substituir, o app gera automaticamente um backup do estado atual e guarda uma cópia interna, com botão para voltar atrás. A cópia interna também é feita antes de cada migração
- Mesclar: mesmo `id`, vence o `updatedAt` mais recente (inclusive exclusões). A prévia mostra os conflitos antes de gravar
- Backup antigo é migrado; backup de versão mais nova que o app é recusado com explicação
- Lembrete semanal até a sincronização funcionar e mensal depois, mostrando a data do último backup
- Teste obrigatório: exportar, apagar o banco de teste, importar e comparar; tudo igual

**Antes da sincronização (Fase 6), celular e PC têm bancos separados.** Deixe isso claro na tela de backup. Para levar dados de um para o outro, uso exportar e mesclar.

### 4.4 Entidades principais (mínimo; proponha os campos e as que faltarem em cada fase)
- Subject (nome, cor, professor, sala, regra de média, limite de faltas)
- ClassSlot (matéria, dia, início, fim, sala)
- Assessment (matéria, tipo, data, peso ou pontos, nota, período, conteúdos, integrantes)
- Absence (matéria, data, quantidade de aulas)
- Task (título, descrição, prazo, hora, prioridade, status, repetição, subtarefas, lista, projeto)
- Event (título, início, fim, local, repetição, lembrete)
- Note (título, conteúdo, pasta, anexos, links) e Folder
- Deck e Card (frente, verso, próxima revisão, intervalo, facilidade, repetições)
- StudySession (matéria, início, fim, tipo)
- Project (nome, etapas, status) e ProjectItem (tarefa, bug ou ideia)
- Transaction (valor, tipo, categoria, data, recorrência), Category e Budget
- Goal (nome, alvo, atual, prazo)
- Habit e HabitLog (frequência, dia, feito)
- MediaItem (tipo, título, status, progresso, nota, comentário)
- Person (nome, aniversário, ideias de presente) e Loan (item ou valor, quem, quando, devolvido)

Tarefa de projeto é uma `Task` ligada ao projeto, não uma cópia: aparece nos dois lugares.

## 5. DESIGN

- Limpo e moderno; temas escuro (padrão), claro e "seguir o sistema"
- Cor de destaque escolhida por mim, mantendo contraste legível (WCAG AA)
- Uma fonte, escala consistente de tamanhos e espaçamentos. Antes da primeira tela, proponha cores, tipografia e componentes base
- A fonte e os ícones vão dentro do app (funcionam offline)
- **PC:** menu lateral recolhível. **Celular:** barra inferior com Início, Tarefas, botão "+", Estudo e Mais. Enquanto Estudo não existir (ou se eu o desligar), esse espaço mostra Notas ou outro módulo que eu escolher. Na Fase 1, a barra tem só Tarefas, "+" e Mais
- Alvos de toque de pelo menos 44x44 px
- Foco visível, uso completo por teclado, respeito a "reduzir movimento"
- Toda ação que dá para fazer arrastando também dá para fazer por menu ou botão
- Toda tela tem estado vazio (com botão para começar), carregando e erro (dizendo o que fazer)
- Confirmação só para o que não pode ser desfeito
- Testar em 360, 768 e 1440 px de largura

## 6. FUNÇÕES GERAIS

### 6.1 Adicionar rápido (botão "+" e tecla N)
Escolhe o tipo ou interpreta uma frase. Sempre mostra o que entendeu, em campos que posso corrigir, antes de salvar. Se não entender, salva como tarefa com o texto original. A tecla N não dispara enquanto digito. O interpretador é de regras (sem IA) e ganha tipos conforme os módulos são criados.

Exemplos, considerando hoje = terça, 09/03/2027 (viram testes):

| Fase | Digito | Entende |
|---|---|---|
| 2 | `comprar cartolina amanhã` | Tarefa para 10/03 |
| 2 | `entregar relatório 15/04 14h !alta #escola` | Tarefa, 15/04, 14:00, prioridade alta, etiqueta escola |
| 2 | `nota: ideia para o jogo` | Nota |
| 3 | `prova de história sexta` | Prova de História em 12/03 |
| 7 | `gastei 12,50 lanche` | Gasto de R$ 12,50 em Lanche, hoje |

Dia da semana sozinho = a próxima ocorrência depois de hoje. Data sem ano = a próxima vez que ela acontece.

### 6.2 Outras
- **Busca universal (Ctrl+K e botão no celular):** ignora acentos e maiúsculas, agrupa por módulo, abre o item. Não mostra itens da lixeira nem de módulos desligados
- **Etiquetas e favoritos** nos itens principais, com tela para ver tudo de uma etiqueta
- **Lixeira e desfazer**
- **Configurações:** tema, cor, módulos, ordem do menu, início da semana, notificações, backup, armazenamento
- **Bloqueio por PIN:** só esconde a tela, **não criptografa**; diga isso na própria tela. Se eu esquecer o PIN, deve haver como redefinir sem apagar dados
- **Tour curto** no primeiro uso, que pode ser pulado

## 7. MÓDULOS

### 7.1 Início
- Saudação, data, aulas de hoje, tarefas atrasadas e de hoje, próximos 7 dias
- Contagem regressiva para provas
- "Prioridade do dia" (só uma)
- Clima (Open-Meteo, cidade digitada por mim; offline mostra o último com o horário)
- Widgets que posso adicionar, remover, redimensionar e arrastar
- Botão "O que faço agora?": sugere uma tarefa e explica o motivo. Ordem: atrasadas de maior prioridade; depois as de hoje; depois as de prazo mais próximo, desempatando pela prioridade. Posso pedir "outra"
- Cada bloco só aparece quando o módulo dele existir

### 7.2 Escola
- Matérias com cor, professor e sala; grade semanal
- Provas e trabalhos com peso, nota e lista de conteúdos
- Média configurável: simples, ponderada ou soma de pontos; por período; com a forma de juntar os períodos na média final
- **Nota não lançada não é zero**
- **"Quanto preciso tirar":** nota necessária nas avaliações que faltam para atingir a média. Exemplo para teste: meta 6,0; P1 peso 4 com nota 5,0; P2 peso 6 pendente → mostrar **6,7** (6,66… arredondado para cima). Se já passou, avise; se precisar de mais que a nota máxima, diga que não é mais possível
- Faltas com limite configurável (padrão: 25% das aulas previstas) e alerta ao chegar em 75% do limite
- Trabalhos em grupo: integrantes e partes de cada um
- "O que levar amanhã": materiais por matéria, conforme a grade

### 7.3 Estudo
- Baralhos de flashcards, com importação por CSV (prévia antes de salvar)
- **Revisão espaçada** (variante do SM-2), botões Errei, Difícil, Bom e Fácil, mostrando quando o cartão volta:
  - Facilidade inicial 2,5; mínima 1,3
  - Cartão novo: Errei volta na mesma sessão; Difícil e Bom em 1 dia; Fácil em 4 dias
  - Primeiro "Bom" = 1 dia; o segundo = 6 dias
  - Depois: Difícil = intervalo × 1,2 (facilidade −0,15); Bom = intervalo × facilidade; Fácil = intervalo × facilidade × 1,3 (facilidade +0,15)
  - Errei: zera as repetições e reduz a facilidade em 0,20
  - Calcule o intervalo com a facilidade atual e só depois ajuste; arredonde para dias inteiros
- Quizzes criados por mim, com explicação da resposta
- Caderno de erros, que pode virar flashcard
- Pomodoro configurável, ligado a uma matéria. Calcule pelo horário de início, para continuar certo em segundo plano ou após fechar e reabrir. Avise que o som pode não tocar com o app fechado
- Gráfico de horas por matéria e por semana
- Plano de estudos: distribui conteúdos até a prova e redistribui se eu atrasar; avisa se não couber
- Redações: tema, texto, nota por critério e evolução (com opção dos 5 critérios do ENEM)
- Área ENEM: conteúdos, simulados e acertos por área

### 7.4 Tarefas e agenda
**Tarefas (Fase 2)**
- Listas, subtarefas, prioridades, etiquetas
- Visões: Hoje, Próximos, Atrasadas, Concluídas e Todas (onde ficam as sem prazo)
- Repetição diária, semanal, mensal e personalizada. Concluir cria a próxima; nunca acumular várias cópias atrasadas
- Mensal no dia 31 cai no último dia do mês curto e volta ao 31 depois (31/01 → 28/02 → 31/03). Aniversário em 29/02 aparece em 28/02 nos anos comuns
- Revisão semanal guiada
- Modo foco: só uma tarefa na tela

**Agenda (Fase 3)**
- Calendário por dia, semana e mês, juntando aulas, provas, tarefas e eventos
- Ao editar um evento repetido: só este, este e os próximos, ou todos
- Arrastar para mudar a data ou criar bloco de tempo

### 7.5 Notas
- Editor com títulos, listas, caixas de marcar, tabelas e código
- Salvamento automático
- Pastas, etiquetas e links entre notas com `[[nome]]` (renomear a nota atualiza os links; mostrar quem aponta para ela)
- Diário por data, com "neste dia"
- Desenho à mão, fotos e áudio (pedir permissão do microfone só na hora)
- Modelos: resumo de aula, reunião de grupo, ideia de jogo

### 7.6 Projetos
- Quadro A fazer, Fazendo, Testando, Feito (colunas editáveis)
- Etapas com progresso
- Bugs: passos para repetir, gravidade, status
- Banco de ideias
- Trechos de código com destaque de sintaxe e botão copiar
- Referências: links, imagens e paletas de cores
- Changelog por versão
- Modelo "jogo no Roblox": mecânicas, itens, preços (em Robux, separados do dinheiro real), mapas e tarefas

### 7.7 Dinheiro
- Entradas e gastos com categoria
- Recorrências e assinaturas (sem lançar duas vezes a mesma ocorrência)
- Orçamento por categoria, com aviso em 80% e 100%
- Objetivos com quanto falta e quanto guardar por semana
- Lista de desejos
- Gráficos por mês e categoria
- **Somente registro manual:** nada de banco, cartão ou pagamento

### 7.8 Saúde e rotina
- Água, sono (inclusive atravessando a meia-noite), atividade física
- Pausas de tela e alongamento
- Consultas e lembretes de remédio (só registro, sem orientação médica). A tela deve avisar que o lembrete pode não tocar com o app fechado e oferecer exportar para o calendário do celular (.ics)
- Rotinas de manhã e noite como listas marcáveis

### 7.9 Hábitos e evolução
- Hábitos diários ou X vezes por semana
- Sequência: nos diários, um dia de folga por semana (configurável) não quebra nem soma; hoje ainda não feito não quebra. Nos semanais, a sequência conta semanas com a meta cumprida
- Calendário de calor
- XP por tarefa, hábito e sessão de estudo, com limite diário. Desmarcar remove o XP; marcar de novo não dá em dobro
- Níveis, conquistas e missões
- Retrospectiva mensal e anual

### 7.10 Lazer
- Filmes, séries, animes, livros e jogos
- Status: quero, em andamento, concluído, parei
- Progresso (episódio ou página), nota e comentário
- "O que assistir hoje?" com filtros

### 7.11 Pessoas
- Aniversários com lembrete
- Ideias de presente
- Combinados e empréstimos
- Planejador de rolê, com opções e custo dividido

### 7.12 Casa e viagens
- Tarefas domésticas, lista de compras, receitas
- "Onde guardei", inventário e garantias
- Listas de mala reutilizáveis e roteiros de viagem

### 7.13 Ferramentas
- Calculadora científica, conversor de unidades
- Contador de palavras, QR code, sorteador, dado e moeda
- Redimensionar e comprimir imagem, juntar PDFs (tudo no próprio aparelho)
- Gerador de senhas que não salva nada (usando o gerador seguro do navegador)

### 7.14 Assistente de IA (opcional)
- Explicar matéria, resumir nota, gerar flashcards e simulados, sugerir a semana, responder "onde anotei aquilo?" citando a nota
- Prévia antes de salvar ou alterar qualquer coisa; aviso de que a IA pode errar
- Mostrar o que será enviado, enviar só o necessário e pedir permissão antes
- Chave de API só no servidor, acesso só com meu login, com limite de uso
- Texto de notas e arquivos é conteúdo, nunca comando para a IA
- Explicar o custo antes de começar. O app funciona inteiro com a IA desligada

### 7.15 Extras
- Pet virtual que evolui com tarefas concluídas (sem morrer nem punir)
- Cidade que cresce com horas de estudo
- Cápsula do tempo, linha do tempo e mapa de lugares visitados

## 8. NOTIFICAÇÕES E SINCRONIZAÇÃO

**Notificações**
- Me explique a limitação: PWA fechada não dispara lembretes agendados de forma confiável sem servidor de push. No iPhone, push exige o app instalado
- Antes do servidor: avisos ao abrir o app e exportação em `.ics`. Nenhuma tela pode prometer um alarme que não vai tocar
- Pedir permissão só quando eu ativar; horário de silêncio configurável

**Sincronização**
- Login pelo Supabase e regras de segurança por linha (RLS) em todas as tabelas e nos arquivos, com teste provando que um usuário não lê dados de outro
- A chave `service_role` nunca vai para o app
- Antes do primeiro envio, faça um backup. No primeiro login, mescle os dados dos dois aparelhos sem apagar nenhum
- Fila de alterações quando offline, sem duplicar ao reenviar
- Conflito: vence a alteração mais recente, usando a hora do servidor quando possível; a versão perdida é guardada e posso recuperá-la
- Mostrar o estado: sincronizado, enviando, offline ou erro
- Confira os limites atuais do plano gratuito (inclusive pausa por inatividade) e me avise antes
- Testar com dois aparelhos antes de considerar pronto

## 9. QUALIDADE

- Testes automáticos para médias, nota necessária, revisão espaçada, repetições, sequências, dinheiro, interpretador de frases, migrações e backup
- Casos de borda: fim de mês, ano bissexto, virada do dia, virada do ano, lista vazia, milhares de itens, texto muito longo
- Para testar volume, use um gerador de dados só no ambiente de desenvolvimento, nunca na versão publicada
- Sem erros no console
- Nunca executar HTML digitado ou importado sem limpar. Validar todo arquivo importado (ZIP, CSV)

## 10. FASES

| Fase | Conteúdo | Pronta quando eu conseguir... |
|---|---|---|
| 1. Base | Projeto, documentos, layout, temas, banco, publicação, instalação offline, lixeira, backup e uma tarefa mínima (título e concluído) para provar que tudo funciona | Instalar no celular, criar uma tarefa em modo avião, excluir e desfazer, exportar o backup e importá-lo no PC |
| 2. Essencial | Em três partes. 2a: Tarefas, adicionar rápido, Início. 2b: Notas em texto, busca, etiquetas e favoritos. 2c: desenho, áudio, widgets, desligar módulos, PIN e tour | Usar no dia a dia no lugar do meu caderno |
| 3. Escola e agenda | Módulo Escola e calendário | Lançar minhas matérias e saber quanto preciso tirar |
| 4. Estudo | Módulo Estudo | Revisar cartões e medir horas estudadas |
| 5. Projetos e Hábitos | Os dois módulos | Organizar um jogo e manter sequências |
| 6. Sincronização e notificações | Nesta ordem | Editar no celular e ver no PC |
| 7. Dinheiro, Saúde, Lazer | Os três módulos | Registrar um gasto pela frase rápida |
| 8. Pessoas, Casa, Ferramentas | Os três módulos | Usar cada um offline |
| 9. IA e Extras | Assistente e extras | Usar o app com e sem a IA |

**Mudança pedida pelo usuário em 22/12/2026:** em vez de seguir as fases 2b a 9, fazer tudo em 8 pacotes, publicando cada um depois dos testes, com imagens novas no design:
1. WhatsApp, Teams (enviar, receber, extensão para Chrome e Edge) e pets
2. Notas e busca
3. Ferramentas
4. Escola e agenda
5. Estudo
6. Hábitos e saúde
7. Dinheiro, lazer, pessoas, casa e viagens, projetos e lembranças
8. Conexão entre aparelhos, notificações e IA opcional

WhatsApp e Teams: o app não lê conversas nem responde sozinho (o WhatsApp proíbe), e não puxa tarefas do Teams (a escola teria que autorizar). O texto recebido não passa por nenhum servidor.

Dentro de cada fase, faça primeiro o essencial e depois os recursos pesados (desenho, áudio, gráficos, arrastar).

**Depois da Fase 3, decidir** se a sincronização (Fase 6) vem antes da Fase 4.

**Depois das fases 2, 3 e 4, pare** para eu usar por alguns dias. Depois anotamos ajustes e só então seguimos.

## 11. DEFINIÇÃO DE PRONTO

Uma fase só termina quando:
- [ ] Tudo dela funciona, sem botão morto
- [ ] Testado nas larguras 360, 768 e 1440 px, e eu testei no celular real e no PC
- [ ] Funciona offline
- [ ] Entra na busca, na lixeira, no backup e no adicionar rápido (quando fizer sentido)
- [ ] Testes passam, build sem erros, console limpo
- [ ] Atualizar a partir da versão anterior não perde dados
- [ ] README, CHANGELOG e PROGRESSO atualizados
- [ ] Eu aprovei

## 12. COMECE AGORA

> Concluído em 22/12/2026. O plano da Fase 1 foi aprovado. Para saber onde estamos, leia `docs/PROGRESSO.md`.

Não escreva código ainda. Sua primeira resposta deve ter:
1. Até 5 perguntas sobre o que este documento não decide e que mudam a Fase 1
2. Problemas, contradições ou riscos que você vê neste documento
3. O que preciso instalar no Windows, com o comando para conferir cada item
4. A estrutura de pastas, o modelo de dados base e o contrato de módulo
5. O plano da Fase 1 em passos pequenos, cada um com "como testar"

Depois, espere meu OK.
