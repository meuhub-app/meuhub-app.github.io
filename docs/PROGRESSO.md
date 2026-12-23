# Progresso

**Agora:** pacotes de funções novas, com imagens novas (o usuário pediu todos em 22/12/2026) · **Último concluído:** troca das 167 imagens pelas enviadas pelo usuário · **Atualizado em:** 22/12/2026

## Pacotes (a ordem está no fim da seção 10 do SPEC)
- [x] 1. WhatsApp, Teams, extensão, pets, busca e imagens novas
- [x] 2. Notas
- [x] 3. Ferramentas (falta juntar PDFs, que precisa do OK para uma biblioteca)
- [x] 4. Escola e agenda
- [x] 5. Estudo
- [x] 6. Hábitos e saúde
- [x] 7. Dinheiro, lazer, pessoas, casa, projetos e lembranças
- [x] 8a. Clima, avisos com o app aberto, PIN, tour, cidade do estudo, ordem do menu, início da semana e enviar o backup
- [ ] 8b. Sincronizar celular e PC, e avisos com o app fechado (precisa de uma conta em um servidor: ver "Decidir antes da fase")
- [ ] 8c. Assistente de IA (tem custo; precisa do 8b)

**Não testado no Pacote 1** (depende das contas e aparelhos do usuário): abrir o WhatsApp de verdade, compartilhar no Android, a extensão instalada no Chrome ou Edge.
**Não testado no Pacote 2:** gravar áudio com um microfone de verdade e tirar foto pela câmera do celular.
**Não testado no Pacote 3:** ler o QR code com a câmera de um celular.
**Não testado no Pacote 4:** abrir o arquivo `.ics` no calendário de um celular, e arrastar itens da agenda com o mouse (a regra por trás tem teste; criar bloco arrastando foi testado).
**Não testado no Pacote 5:** ouvir o som do fim do foco (o painel de testes não tem som).

**Não testado no Pacote 7:** arrastar os cartões do quadro com o mouse (mover pela lista do cartão foi testado, e o desfazer também), e baixar o arquivo de aniversários para um celular.

**Não testado no Pacote 8a:** a notificação do sistema (o navegador do painel de testes bloqueia; o aviso dentro do app foi testado), o toque nela, e enviar o backup para outro app. Trancar depois de 5 minutos fora foi testado simulando o relógio.

**Conferido em 22/12/2026, em todas as telas (67):** 768 e 1440 px, e tema escuro em 1440 px, sem texto cortado, botão pequeno, contraste baixo nem erro no console. Com 5.000 tarefas, Início, Tarefas, Agenda e Busca abrem em menos de meio segundo neste PC.

**Imagens novas, conferidas em 22/12/2026:** 65 telas em 390 e 768 px no claro e em 1440 px no escuro, sem erro; atualizar da versão anterior e abrir sem internet também testados. Não testado: celular de verdade e o ícone na tela inicial.

**Atualização e modo sem internet, testados em 22/12/2026 com a versão pronta** (`npm run preview`; o painel do Claude não instala o service worker em sites de fora): Pacote 7 com dados, "Atualizar" para a versão nova sem perder nada, e o app abrindo com o servidor desligado.

**Publicação:** o GitHub às vezes falha na entrega com "Fetching artifact metadata failed", depois de testes e build passarem. Repetir a publicação resolveu nas duas vezes.

## Fase 1 (aprovada pelo usuário em 22/12/2026)
- [x] 1. Projeto e documentos
- [x] 2. Publicação em https://meuhub-app.github.io/ (falta o usuário abrir no celular)
- [x] 3. Proposta visual (aprovada)
- [x] 4. Layout e temas (falta o usuário testar no celular)
- [x] 5. Tarefa mínima com salvamento automático (falta o usuário testar no celular)
- [x] 6. Lixeira e desfazer
- [x] 7. App instalável, offline, aviso "Atualizar" e espaço usado (falta o usuário instalar no celular)
- [x] 8. Exportar backup e lembrete
- [x] 9. Importar backup (mesclar, substituir, voltar atrás)
- [x] 10. Revisão final

**A partir de agora pode haver dados reais no site publicado.** Toda mudança no banco precisa de migração testada. O usuário aprovou sem dizer se testou no celular.

## Fase 2a
- [x] 1. Descrição, prazo, hora, prioridade e etiquetas
- [x] 2. Visões: Hoje, Próximos, Atrasadas, Concluídas e Todas
- [x] 3. Listas e subtarefas
- [x] 4. Repetição
- [x] 5. Adicionar por frase e tecla N
- [x] 6. Tela Início
- [x] 7. "O que faço agora?" e modo foco
- [x] 8. Revisão semanal guiada
- [x] 9. Revisão final

## Depois da Fase 2a: visual novo (pedido do usuário em 22/12/2026)
- [x] Pesquisa: 481 páginas de 325 sites. Parou antes do fim, a pedido do usuário (o navegador abria muitas janelas e o Avast bloqueou um site).
- [x] Primeira tentativa, "capa e folha" (d36598d): o usuário **não gostou**. Não voltar a ela nem ao visual de caderno.
- [x] Três desenhos novos a partir das fotos da pesquisa. O usuário escolheu o **Linha do dia**. Motivos em `DECISOES.md`.
- [x] Aplicado no app inteiro. Conferido em 360, 768 e 1440 px, com as 3 cores e os temas claro e escuro: contraste, tamanho dos botões, teclado, telas vazias, importar backup e 5.000 tarefas.
- [ ] O usuário ver no celular e no PC e dizer se aprova.
- **Não testado:** celular de verdade, iPhone, Firefox, e abrir sem internet no navegador do usuário (no painel de testes funcionou).

**Testes neste PC:** não abrir navegador escondido (as janelas aparecem no Alt+Tab do usuário). Testar no painel do Claude, uma página por vez.

## Falta responder
- Qual é o celular (Android ou iPhone) e o navegador do PC. O app cobre os dois, mas a orientação de instalar muda.

## Para o próximo passo
- **Fase 6:** o lembrete de backup passa de semanal para mensal quando a sincronização funcionar.
- **Celular real:** com 5.000 tarefas e processador 4x mais lento, as telas abrem em cerca de 1 segundo no PC. Medir em um celular de verdade.

## Decidir antes da fase
- **Fase 3:** faltas precisam de início, fim e feriados do período; essa entidade não está no SPEC.
- **Fase 4:** o que vem depois de "Fácil" em cartão novo; "Difícil" com intervalo de 1 dia fica preso em 1 dia.
- **Fase 6 (Supabase, lido em 22/12/2026 em supabase.com/terms, /privacy e /pricing):** não é para menores de 13 anos. Os termos dizem que o serviço é principalmente para uso profissional, e quem abre a conta declara não ser consumidor. Plano grátis: banco de 500 MB, 1 GB de arquivos, 5 GB de tráfego por mês, 2 projetos, **pausa depois de 1 semana sem uso** e sem backup automático. A página de preços não diz se pede cartão; os termos permitem que peçam. Falta o usuário decidir. A biblioteca `@supabase/supabase-js` também precisa de OK.

## Problemas conhecidos
Nenhum.
