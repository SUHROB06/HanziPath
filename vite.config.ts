import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react'
          if (id.includes('node_modules/@supabase')) return 'supabase'
          if (id.includes('node_modules/lucide-react')) return 'icons'
          if (
            id.includes('/src/data/curriculum')
            || id.includes('/src/data/hsk30Curriculum')
            || id.includes('/src/data/lessonVocabulary')
          ) return 'curriculum'
          if (id.includes('/src/data/examListeningBank') || id.includes('/src/data/examFormats')) return 'exams'
        },
      },
    },
  },
})
