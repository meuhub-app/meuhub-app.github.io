// Só recebe o texto que a pessoa selecionou e clicou. Não lê a página nem as conversas.
const APP = 'https://meuhub-app.github.io/'

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'criar-tarefa',
    title: 'Criar tarefa no Meu Hub',
    contexts: ['selection'],
    documentUrlPatterns: [
      'https://web.whatsapp.com/*',
      'https://teams.microsoft.com/*',
      'https://teams.cloud.microsoft/*',
      'https://teams.live.com/*',
    ],
  })
})

chrome.contextMenus.onClicked.addListener(({ selectionText }) => {
  // Depois do #, o texto fica só no navegador: não vai para nenhum servidor.
  const text = encodeURIComponent((selectionText ?? '').slice(0, 5000))
  chrome.tabs.create({ url: `${APP}#/receber?texto=${text}` })
})
