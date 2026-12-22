// Mon Colis : enregistre les demandes de devis dans la feuille Google liée à ce script.
const FEUILLE = "Devis";
const CHAMPS = ["nom", "prenom", "contact", "destination", "poids", "electronique", "pieces", "formule", "estimation", "precisions", "consentement"];

function doPost(e) {
  const verrou = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return reponse({ ok: false, error: "rejet" }); // piège anti-robots
    if (!p.nom || !p.prenom || !p.contact || p.consentement !== "Oui") return reponse({ ok: false, error: "incomplet" });

    verrou.waitLock(10000);
    const classeur = SpreadsheetApp.getActiveSpreadsheet();
    let feuille = classeur.getSheetByName(FEUILLE);
    if (!feuille) {
      feuille = classeur.insertSheet(FEUILLE);
      feuille.appendRow(["date"].concat(CHAMPS));
      feuille.setFrozenRows(1);
    }
    feuille.appendRow([new Date()].concat(CHAMPS.map(function (c) { return nettoyer(p[c]); })));
    return reponse({ ok: true });
  } catch (err) {
    console.error(err);
    return reponse({ ok: false, error: "serveur" });
  } finally {
    verrou.releaseLock();
  }
}

// Limite la longueur et empêche qu'une saisie soit exécutée comme formule dans la feuille.
function nettoyer(v) {
  const t = String(v || "").slice(0, 1000);
  return /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
}

function reponse(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
