import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({ base: './', plugins: [react(), tailwindcss(), VitePWA({
  registerType: 'autoUpdate',
  workbox: { globPatterns: ['**/*.{js,css,html,png,woff2}'], maximumFileSizeToCacheInBytes: 5_000_000 },
  manifest: { name: 'TradeControl', short_name: 'TradeControl', lang: 'pt-BR', display: 'standalone', start_url: './', scope: './', theme_color: '#0e2a47', background_color: '#f2f5f8',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] },
})] })
