import { createApp } from "vue"
import { createPinia } from "pinia"

// Bootstrap (design + responsive) et ses icones
import "bootstrap/dist/css/bootstrap.min.css"
import "bootstrap-icons/font/bootstrap-icons.css"
// Notre propre style (couleurs du site)
import "./assets/main.css"

import App from "./App.vue"
import router from "./router/index.js"

// Creation de l'application Vue
const app = createApp(App)

app.use(createPinia()) // Gestion d'etat (stores)
app.use(router)        // Navigation entre les pages

app.mount("#app")
