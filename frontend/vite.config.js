import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      jspdf: 'jspdf/dist/jspdf.es.min.js',
      canvg: path.resolve(__dirname, 'src/utils/dummyCanvg.js'),
      html2canvas: path.resolve(__dirname, 'src/utils/dummyCanvg.js'),
      dompurify: path.resolve(__dirname, 'src/utils/dummyCanvg.js')
    }
  }
})

