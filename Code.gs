// Mon Colis : enregistre les demandes de devis dans l'onglet « Demande de devis ».
// Ce script doit être créé depuis le Google Sheet lui-même (Extensions > Apps Script).
const ONGLET = "Demande de devis";

// [champ envoyé par le site, titre de colonne]
const COLONNES = [
  ["date", "Date"], ["nom", "Nom"], ["prenom", "Prénom"], ["contact", "Contact"],
  ["destination", "Destination"], ["poids", "Poids (kg)"], ["electronique", "Électronique (unités)"],
  ["pieces", "Pièces (unités)"], ["formule", "Formule"], ["estimation", "Estimation"],
  ["precisions", "Précisions"], ["consentement", "Consentement"]
];

// Ouvrir l'adresse /exec dans un navigateur permet de vérifier l'installation.
function doGet() {
  const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET);
  return reponse({ ok: !!feuille, message: feuille ? "Script actif, onglet trouvé" : "Onglet introuvable : " + ONGLET });
}

function doPost(e) {
  const verrou = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return reponse({ ok: false, error: "rejet" }); // piège anti-robots
    if (!p.nom || !p.prenom || !p.contact || p.consentement !== "Oui") return reponse({ ok: false, error: "incomplet" });

    verrou.waitLock(10000);
    const feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET);
    if (!feuille) return reponse({ ok: false, error: "Onglet introuvable : " + ONGLET });

    // Les colonnes sont retrouvées par leur titre en ligne 1 ; celles qui manquent sont ajoutées à droite.
    const titres = feuille.getLastColumn() ? feuille.getRange(1, 1, 1, feuille.getLastColumn()).getValues()[0] : [];
    const ligne = titres.map(function () { return ""; });
    COLONNES.forEach(function (c) {
      let i = titres.findIndex(function (t) { return simple(t) === simple(c[1]) || simple(t) === c[0]; });
      if (i < 0) {
        i = titres.push(c[1]) - 1;
        feuille.getRange(1, i + 1).setValue(c[1]);
      }
      ligne[i] = c[0] === "date" ? new Date() : nettoyer(p[c[0]]);
    });
    feuille.appendRow(ligne);
    return reponse({ ok: true });
  } catch (err) {
    console.error(err);
    return reponse({ ok: false, error: "serveur" });
  } finally {
    verrou.releaseLock();
  }
}

// Titre sans accents, majuscules ni espaces superflus
function simple(t) {
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// Limite la longueur et empêche qu'une saisie soit exécutée comme formule.
function nettoyer(v) {
  const t = String(v || "").slice(0, 1000);
  return /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
}

function reponse(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
