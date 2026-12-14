#!/usr/bin/env node
// Vérifie data/projets.json. Lancé par la GitHub Action sur chaque pull request.
// Usage : node scripts/validate.mjs [chemin/vers/projets.json]
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = process.argv[2] ? resolve(process.argv[2]) : join(root, "data", "projets.json");

const STYLES = ["portfolio", "galerie", "presentation", "autres"];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CLASSE_RE = /^[A-Z]{2,4}\d{2,4}$/;
const COVER_MAX = 500 * 1024;
const KNOWN = ["id", "titre", "annee", "style", "designer", "developpeur", "site", "telechargement", "cover", "description"];

const errors = [];
const warnings = [];

let text;
try {
  text = readFileSync(file, "utf8");
} catch {
  console.error(`✗ Fichier introuvable : ${file}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(text);
} catch (e) {
  // Indique la ligne pour aider à trouver une virgule ou un guillemet manquant
  const pos = Number((e.message.match(/position (\d+)/) || [])[1]);
  const line = Number.isFinite(pos) ? text.slice(0, pos).split("\n").length : "?";
  console.error(`✗ JSON invalide (vers la ligne ${line}) : ${e.message}`);
  console.error("  Erreurs fréquentes : virgule après le dernier élément, guillemet manquant, accolade non fermée.");
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error("✗ Le fichier doit contenir un tableau [ ... ] de projets.");
  process.exit(1);
}

const isHttps = (v) => {
  try { return new URL(v).protocol === "https:"; } catch { return false; }
};
const str = (v) => typeof v === "string" && v.trim() !== "";

const ids = new Set();
data.forEach((p, i) => {
  const where = `Projet n°${i + 1}${p && p.id ? ` (« ${p.id} »)` : ""}`;
  const err = (m) => errors.push(`${where} : ${m}`);
  const warn = (m) => warnings.push(`${where} : ${m}`);

  if (!p || typeof p !== "object" || Array.isArray(p)) return err("doit être un objet { ... }");

  for (const k of Object.keys(p)) if (!KNOWN.includes(k)) warn(`champ inconnu « ${k} » (ignoré par le site)`);

  if (!str(p.id)) err("« id » manquant");
  else if (!ID_RE.test(p.id)) err("« id » : minuscules, chiffres et tirets seulement (ex. dupont-marie)");
  else if (ids.has(p.id)) err("« id » déjà utilisé par un autre projet");
  else ids.add(p.id);

  if (!str(p.titre)) err("« titre » manquant");
  else if (p.titre.length > 120) warn("« titre » très long (> 120 caractères)");

  if (!Number.isInteger(p.annee) || p.annee < 2000 || p.annee > 2100)
    err("« annee » doit être un nombre à 4 chiffres, sans guillemets (ex. 2026)");

  if (p.style === undefined || p.style === "") warn("« style » vide : choisir " + STYLES.join(", "));
  else if (!STYLES.includes(p.style)) err(`« style » doit être l'un de : ${STYLES.join(", ")}`);

  for (const role of ["designer", "developpeur"]) {
    const r = p[role];
    if (!r || typeof r !== "object") { err(`« ${role} » manquant ({ "nom": "...", "classe": "..." })`); continue; }
    if (!str(r.nom)) err(`« ${role}.nom » manquant`);
    if (!str(r.classe)) err(`« ${role}.classe » manquante`);
    else if (!CLASSE_RE.test(r.classe)) warn(`« ${role}.classe » inhabituelle : « ${r.classe} » (ex. GR451, ID432)`);
  }

  if (!str(p.site)) err("« site » manquant");
  else if (!isHttps(p.site)) err("« site » doit être une adresse complète en https://");

  if (str(p.telechargement) && !isHttps(p.telechargement)) err("« telechargement » doit être une adresse en https://");
  if (!str(p.telechargement)) warn("pas de lien « telechargement » (bouton désactivé sur le site)");

  if (str(p.cover)) {
    if (!/^covers\/[a-z0-9-]+\.(webp|jpg|jpeg|png|avif)$/.test(p.cover)) err("« cover » doit être de la forme covers/<id>.webp (ou .jpg, .png, .avif)");
    else {
      const abs = join(root, p.cover);
      if (!existsSync(abs)) err(`image « ${p.cover} » introuvable dans le dépôt`);
      else if (statSync(abs).size > COVER_MAX) warn(`image « ${p.cover} » > 500 Ko : la compresser (webp)`);
    }
  }

  if (p.description !== undefined && typeof p.description !== "string") err("« description » doit être du texte");
});

for (const w of warnings) console.log(`! ${w}`);
for (const e of errors) console.error(`✗ ${e}`);

if (errors.length) {
  console.error(`\n${errors.length} erreur(s), ${warnings.length} avertissement(s). Corrige les erreurs puis relance.`);
  process.exit(1);
}
console.log(`\n✓ ${data.length} projets valides (${warnings.length} avertissement(s)).`);
