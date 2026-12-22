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

## WhatsApp e Teams
O app não lê suas conversas e não responde por você. O que ele faz:

- **Enviar:** abra uma tarefa e escolha "WhatsApp" ou "Copiar para o Teams". Você escolhe a pessoa e envia.
- **Receber no celular Android:** com o app instalado, toque em Compartilhar na mensagem e escolha Meu Hub.
- **Receber no PC:** use a extensão abaixo.

O texto recebido aparece como rascunho. Só vira tarefa quando você confirma.

### Extensão para Chrome e Edge
Extensão é um programinha que roda dentro do navegador. Esta só recebe o texto que você selecionar e clicar; não lê a página.

1. Abra https://github.com/meuhub-app/meuhub-app.github.io, clique em **Code** e em **Download ZIP**.
2. No Windows, clique com o botão direito no arquivo baixado e escolha **Extrair tudo**. Guarde a pasta em um lugar fixo: se ela for apagada, a extensão para.
3. No navegador, abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
4. Ligue o **Modo do desenvolvedor**. Ele é necessário porque a extensão não está na loja.
5. Clique em **Carregar sem compactação** (no Edge, **Carregar descompactada**) e escolha a pasta `extensao`, que está dentro da pasta extraída.
6. No WhatsApp Web ou no Teams pelo navegador, selecione um texto, clique com o botão direito e escolha **Criar tarefa no Meu Hub**.

A extensão não aparece no aplicativo do WhatsApp ou do Teams para Windows, só nas versões abertas no navegador.

## Clima
A previsão vem do Open-Meteo, grátis e sem conta. Só o nome que você procura e a posição da cidade escolhida são enviados. É a única parte do app que consulta outro site.

## Avisos e PIN
Em Configurações. Os avisos só funcionam com o app aberto; para tocar com ele fechado, baixe o arquivo do calendário na Agenda ou em Saúde. O PIN esconde a tela, mas não criptografa os dados.

## Celular e PC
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
