/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Publicado no GitHub Pages em https://kevymluccas.github.io/painel-financeiro-vue/
export default defineConfig({
  base: '/painel-financeiro-vue/',
  plugins: [vue()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
