// Regles de validation des formulaires (cote frontend)
// Ce sont les MEMES regles que le backend (dossier validations/ du projet 1),
// comme ca l'utilisateur voit l'erreur tout de suite, sans attendre la reponse de l'API.
//
// Chaque regle retourne un message d'erreur, ou "" si la valeur est correcte.

export const requis = (valeur, nomChamp = "Ce champ") =>
  valeur === null || valeur === undefined || String(valeur).trim() === ""
    ? `${nomChamp} est requis`
    : ""

export const longueurMax = (valeur, max) =>
  valeur && String(valeur).trim().length > max ? `Maximum ${max} caracteres` : ""

export const email = (valeur) =>
  valeur && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur) ? "L'email n'est pas valide" : ""

// Meme regle que le backend: 8 caracteres minimum, une majuscule et un chiffre
export const motDePasse = (valeur) => {
  if (!valeur) return ""
  if (valeur.length < 8) return "Le mot de passe doit avoir au moins 8 caracteres"
  if (!/[A-Z]/.test(valeur)) return "Le mot de passe doit contenir une majuscule"
  if (!/[0-9]/.test(valeur)) return "Le mot de passe doit contenir un chiffre"
  return ""
}

export const entier = (valeur, min, max) => {
  if (valeur === "" || valeur === null || valeur === undefined) return ""
  const nombre = Number(valeur)
  if (!Number.isInteger(nombre)) return "Doit etre un nombre entier"
  if (min !== undefined && nombre < min) return `Doit etre au moins ${min}`
  if (max !== undefined && nombre > max) return `Doit etre au maximum ${max}`
  return ""
}

// ISBN-10 ou ISBN-13 avec verification de la cle (comme isISBN() du backend)
export const isbn = (valeur) => {
  if (!valeur) return ""
  const chiffres = String(valeur).replace(/[-\s]/g, "")
  if (/^\d{9}[\dX]$/i.test(chiffres)) {
    let somme = 0
    for (let i = 0; i < 10; i++) {
      const c = chiffres[i].toUpperCase() === "X" ? 10 : Number(chiffres[i])
      somme += c * (10 - i)
    }
    return somme % 11 === 0 ? "" : "L'ISBN n'est pas valide (10 ou 13 chiffres)"
  }
  if (/^\d{13}$/.test(chiffres)) {
    let somme = 0
    for (let i = 0; i < 13; i++) somme += Number(chiffres[i]) * (i % 2 === 0 ? 1 : 3)
    return somme % 10 === 0 ? "" : "L'ISBN n'est pas valide (10 ou 13 chiffres)"
  }
  return "L'ISBN n'est pas valide (10 ou 13 chiffres)"
}

// La date doit etre dans le passe (ex: date de naissance)
export const datePassee = (valeur) => {
  if (!valeur) return ""
  const aujourdhui = new Date().toISOString().slice(0, 10)
  return valeur >= aujourdhui ? "La date doit etre dans le passe" : ""
}

// La date doit etre dans le futur (ex: date de retour prevue)
export const dateFuture = (valeur) => {
  if (!valeur) return ""
  const aujourdhui = new Date().toISOString().slice(0, 10)
  return valeur <= aujourdhui ? "La date doit etre dans le futur" : ""
}

// Image: meme regle que multer dans le backend (jpeg, png, webp, gif et 2 Mo max)
export const image = (fichier) => {
  if (!fichier) return ""
  const typesAcceptes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
  if (!typesAcceptes.includes(fichier.type)) return "Seules les images (jpeg, png, webp, gif) sont acceptees"
  if (fichier.size > 2 * 1024 * 1024) return "L'image ne doit pas depasser 2 Mo"
  return ""
}

// Applique plusieurs regles et garde la PREMIERE erreur trouvee
export const valider = (...resultats) => resultats.find((message) => message) || ""

// Vrai si l'objet d'erreurs ne contient aucun message
export const estValide = (erreurs) => Object.values(erreurs).every((message) => !message)
