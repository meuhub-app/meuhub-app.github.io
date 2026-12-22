import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Versão nova espera o toque em "Atualizar"; nunca recarrega sozinha.
      registerType: 'prompt',
      workbox: { globPatterns: ['**/*.{html,js,css,woff2,svg,png}'] },
      manifest: {
        id: '/',
        name: 'Meu Hub',
        short_name: 'Meu Hub',
        description: 'Tarefas e estudos em um só lugar, guardados no aparelho.',
        lang: 'pt-BR',
        display: 'standalone',
        // A capa azul, que é a padrão.
        theme_color: '#2447c5',
        background_color: '#2447c5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // O teste de contraste lê as cores direto do index.css.
  test: { css: true },
})
