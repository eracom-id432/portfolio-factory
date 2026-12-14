// Page galerie : rendu des cartes, filtres (style, année, recherche), tri.
// L'état des filtres est gardé dans l'adresse (#style=galerie&annee=2026) pour partager un lien filtré.
import { loadProjects, el, icon, externalLink, coverImg, STYLES } from "./data.js";

const $ = (s) => document.querySelector(s);
const grid = $("#grille");
const counter = $("#compteur");
const empty = $("#vide");
const errorBox = $("#erreur");
const resetBtn = $("#reset");
const yearSelect = $("#filtre-annee");
const sortSelect = $("#filtre-tri");
const search = $("#filtre-recherche");
const styleChips = [...document.querySelectorAll("#filtre-style .chip")];

const DEFAULT = { style: "", annee: "", tri: "recent", q: "" };
let state = { ...DEFAULT };
let projects = [];

// ---------- État <-> URL ----------
function readHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  const s = { ...DEFAULT };
  if (STYLES[params.get("style")]) s.style = params.get("style");
  if (/^\d{4}$/.test(params.get("annee") || "")) s.annee = params.get("annee");
  if (["recent", "titre", "designer"].includes(params.get("tri"))) s.tri = params.get("tri");
  s.q = (params.get("q") || "").slice(0, 80);
  return s;
}

function writeHash() {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) if (v && v !== DEFAULT[k]) params.set(k, v);
  const hash = params.toString();
  history.replaceState(null, "", hash ? `#${hash}` : location.pathname + location.search);
}

function syncControls() {
  styleChips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.style === state.style)));
  yearSelect.value = state.annee;
  if (yearSelect.value !== state.annee) { state.annee = ""; yearSelect.value = ""; } // année absente des données
  sortSelect.value = state.tri;
  search.value = state.q;
}

// ---------- Filtre & tri ----------
const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const collator = new Intl.Collator("fr", { sensitivity: "base" });

function visibleProjects() {
  const q = fold(state.q.trim());
  const list = projects.filter((p) => {
    if (state.style && p.style !== state.style) return false;
    if (state.annee && String(p.annee) !== state.annee) return false;
    if (q) {
      const hay = fold([p.titre, p.designer.nom, p.developpeur.nom, p.designer.classe, p.developpeur.classe].join(" "));
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const byTitle = (a, b) => collator.compare(a.titre, b.titre);
  if (state.tri === "titre") list.sort(byTitle);
  else if (state.tri === "designer") list.sort((a, b) => collator.compare(a.designer.nom, b.designer.nom) || byTitle(a, b));
  else list.sort((a, b) => (b.annee ?? 0) - (a.annee ?? 0) || byTitle(a, b));
  return list;
}

// ---------- Rendu ----------
function card(p) {
  const detail = `projet.html?id=${encodeURIComponent(p.id)}`;
  const cover = p.site
    ? externalLink(p.site, { class: "card-cover", tabindex: "-1", "aria-hidden": "true" }, coverImg(p, { alt: "" }))
    : el("a", { class: "card-cover", href: detail, tabindex: "-1", "aria-hidden": "true" }, coverImg(p, { alt: "" }));

  return el("li", { class: "card" },
    cover,
    el("div", { class: "card-body" },
      el("h2", { class: "card-title" }, el("a", { href: detail }, p.titre)),
      el("div", { class: "card-actions" },
        externalLink(p.telechargement, { class: "icon-btn", "aria-label": `Télécharger le projet « ${p.titre} » (zip, OneDrive)`, title: "Télécharger (zip)" }, icon("download")),
        externalLink(p.site, { class: "icon-btn", "aria-label": `Voir le site « ${p.titre} » en ligne (nouvel onglet)`, title: "Voir le site en ligne" }, icon("web")),
      ),
    ),
  );
}

function render() {
  const list = visibleProjects();
  grid.replaceChildren(...list.map(card));
  grid.setAttribute("aria-busy", "false");
  const filtered = state.style || state.annee || state.q;
  counter.textContent = filtered
    ? `${list.length} projet${list.length > 1 ? "s" : ""} sur ${projects.length}`
    : `${projects.length} projet${projects.length > 1 ? "s" : ""}`;
  empty.hidden = list.length > 0;
  grid.hidden = list.length === 0;
  resetBtn.hidden = !filtered;
}

function update(patch) {
  state = { ...state, ...patch };
  syncControls();
  writeHash();
  render();
}

function fillYears() {
  const years = [...new Set(projects.map((p) => p.annee).filter(Boolean))].sort((a, b) => b - a);
  yearSelect.replaceChildren(el("option", { value: "" }, "Toutes"), ...years.map((y) => el("option", { value: String(y) }, String(y))));
}

// ---------- Événements ----------
styleChips.forEach((c) => c.addEventListener("click", () => update({ style: c.dataset.style })));
yearSelect.addEventListener("change", () => update({ annee: yearSelect.value }));
sortSelect.addEventListener("change", () => update({ tri: sortSelect.value }));
let timer;
search.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => update({ q: search.value.slice(0, 80) }), 150);
});
const reset = () => { update({ ...DEFAULT }); search.focus(); };
resetBtn.addEventListener("click", reset);
empty.querySelector("[data-reset]").addEventListener("click", reset);
window.addEventListener("hashchange", () => { state = readHash(); syncControls(); render(); });

// ---------- Démarrage ----------
async function start() {
  errorBox.hidden = true;
  grid.hidden = false;
  grid.setAttribute("aria-busy", "true");
  counter.textContent = "Chargement…";
  try {
    projects = await loadProjects();
    fillYears();
    state = readHash();
    syncControls();
    render();
  } catch (err) {
    console.error("Chargement de data/projets.json impossible :", err);
    grid.replaceChildren();
    grid.hidden = true;
    counter.textContent = "";
    errorBox.hidden = false;
  }
}
$("#reessayer").addEventListener("click", start);
start();
