# Meu Hub

App pessoal para estudos, tarefas, projetos, dinheiro, rotina e lazer. Os dados ficam só no aparelho.

## Instalar
Precisa do Node.js 22.22 ou mais novo. Na pasta do projeto:

```powershell
npm install
```

## Rodar no computador
```powershell
npm run dev
```
Abra o endereço que aparecer (normalmente http://localhost:5173). Para parar, aperte `Ctrl+C`. Se aparecer `Found another Vite dev process`, o app já está ligado: abra o endereço que a mensagem mostra. Esse endereço é só para testes; não guarde dados reais nele.

## Usar no celular
Abra https://meuhub-app.github.io/ e, em Mais, Configurações, siga a parte "Aplicativo" para instalar. Depois disso o app abre sem internet.

No botão "+", escreva tudo em uma frase: `entregar relatório sexta 14h !alta #escola`. No PC, a tecla N faz o mesmo.

Celular e PC têm dados separados. Para levar de um para o outro, use Backup: exporte em um e mescle no outro.

## Testar
```powershell
npm test
```
```powershell
npm run lint
```
```powershell
npm run build
```

## Publicar
Todo envio para a `main` no GitHub roda os testes e, se passarem, publica o site em https://meuhub-app.github.io/. A configuração está em `.github/workflows/publicar.yml`.

## Documentos
[Especificação](docs/SPEC.md) · [Progresso](docs/PROGRESSO.md) · [Decisões](docs/DECISOES.md) · [Mudanças](CHANGELOG.md)
