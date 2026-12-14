import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"

// Configuration de Vite (l'outil qui lance le site en developpement)
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // "@" veut dire le dossier src/ (ex: import api from "@/services/api.js")
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    port: 5173
  }
})
