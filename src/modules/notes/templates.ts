export const templates = {
  aula: {
    name: 'Resumo de aula',
    content: '**Matéria:** \n**Data:** \n\n## Ideias principais\n- \n\n## O que não entendi\n- \n\n## Para fazer\n- [ ] ',
  },
  reuniao: {
    name: 'Reunião de grupo',
    content: '**Trabalho:** \n**Quem veio:** \n\n## O que decidimos\n- \n\n## Quem faz o quê\n| Pessoa | Parte | Até quando |\n|---|---|---|\n|  |  |  |\n\n## Próxima reunião\n',
  },
  jogo: {
    name: 'Ideia de jogo',
    content: '## A ideia em uma frase\n\n\n## O que o jogador faz\n1. \n\n## Por que é divertido\n- \n\n## Parecido com\n- \n\n## Primeiro teste\n- [ ] ',
  },
}
export type TemplateId = keyof typeof templates
