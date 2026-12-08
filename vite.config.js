import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import gardenEditor from './garden-editor.js'

export default defineConfig({
  // gardenEditor only runs during `npm run dev` — it saves hobby posts & photos into the project
  plugins: [react(), gardenEditor()],
  build: { chunkSizeWarningLimit: 1200 }, // three.js world is lazy-loaded in its own chunk
})
