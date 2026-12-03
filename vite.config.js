import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The production build is served by GitHub Pages at
// https://shaelyn-l.github.io/ICS-684/, so its files live under /ICS-684/.
// `npm run preview` serves the build at the same path; `npm run dev` keeps serving
// from / (http://localhost:5173/).
// Data and image paths use import.meta.env.BASE_URL, so they follow this setting.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'build' || isPreview ? '/ICS-684/' : '/',
}))
