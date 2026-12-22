# Progresso

**Fase atual:** 1 (Base) · **Último passo concluído:** 5 · **Atualizado em:** 22/12/2026

## Fase 1
- [x] 1. Projeto e documentos
- [x] 2. Publicação em https://meuhub-app.github.io/ (falta o usuário abrir no celular)
- [x] 3. Proposta visual (aprovada)
- [x] 4. Layout e temas (falta o usuário testar no celular)
- [x] 5. Tarefa mínima com salvamento automático (falta o usuário testar no celular)
- [ ] 6. Lixeira e desfazer
- [ ] 7. App instalável, offline, aviso "Atualizar" e espaço usado
- [ ] 8. Exportar backup e lembrete
- [ ] 9. Importar backup (mesclar, substituir, voltar atrás)
- [ ] 10. Revisão final

## Falta responder
- Celular e navegador do PC (passo 7)

## Para o próximo passo
- **Passo 6:** ainda não dá para excluir uma tarefa. `listTasks` passa a esconder as que estão na lixeira.
- **Passo 7:** gerar os ícones de instalação a partir de `public/favicon.svg`.
- **Passo 8:** incluir no backup o tema e a cor, que ficam no localStorage.
- **Fase 2:** com 5.000 tarefas, cada letra digitada leva até 49 ms no PC. Medir no celular.

## Decidir antes da fase
- **Fase 3:** faltas precisam de início, fim e feriados do período; essa entidade não está no SPEC.
- **Fase 4:** o que vem depois de "Fácil" em cartão novo; "Difícil" com intervalo de 1 dia fica preso em 1 dia.
- **Fase 6:** idade mínima e limites atuais do Supabase.

## Problemas conhecidos
Nenhum.
