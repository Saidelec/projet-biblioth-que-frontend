import { API_URL } from "@/services/api.js"

// Petites fonctions utiles dans plusieurs pages

// Adresse complete d'une image sauvegardee par multer dans le backend
// ex: "1731900000000-123.jpg" -> "http://localhost:5000/uploads/1731900000000-123.jpg"
export const imageUrl = (nomFichier) => (nomFichier ? `${API_URL}/uploads/${nomFichier}` : null)

// "2026-12-10" -> "10 déc. 2026"
export const formatDate = (date) => {
  if (!date) return "—"
  const [annee, mois, jour] = String(date).slice(0, 10).split("-").map(Number)
  return new Date(annee, mois - 1, jour).toLocaleDateString("fr-CA", {
    day: "numeric", month: "short", year: "numeric"
  })
}

// Transformer l'erreur renvoyee par axios en messages lisibles.
// Le backend renvoie soit { message: "..." }
// soit { errors: [{ path: "email", msg: "..." }] } (express-validator)
export const lireErreurApi = (error) => {
  const data = error.response?.data
  const champs = {}
  if (data?.errors) {
    data.errors.forEach((e) => { if (e.path && !champs[e.path]) champs[e.path] = e.msg })
  }
  let message = data?.message || data?.errors?.[0]?.msg
  // Sequelize renvoie "Validation error" quand une valeur "unique" existe deja (ex: ISBN, email, nom)
  if (message === "Validation error") message = "Cette valeur existe deja (ISBN, email ou nom deja utilise)"
  if (!message) {
    message = error.response
      ? "Une erreur est survenue"
      : "Impossible de joindre le serveur. Le backend est-il lance ?"
  }
  return { message, champs }
}

// Construire un FormData (necessaire quand on envoie une image avec multer).
// Les champs vides ne sont pas envoyes, SAUF ceux de la liste "textesLibres"
// (pour pouvoir vider un resume ou une description lors d'une modification).
export const versFormData = (objet, textesLibres = []) => {
  const formData = new FormData()
  Object.entries(objet).forEach(([cle, valeur]) => {
    if (valeur === null || valeur === undefined) return
    if (valeur === "" && !textesLibres.includes(cle)) return
    formData.append(cle, valeur)
  })
  return formData
}

// Date du jour + N jours au format AAAA-MM-JJ
export const dansNJours = (n) => {
  const date = new Date()
  date.setDate(date.getDate() + n)
  return date.toISOString().slice(0, 10)
}
