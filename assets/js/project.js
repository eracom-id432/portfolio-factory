// Page fiche projet : projet.html?id=<id>
import { loadProjects, el, icon, externalLink, coverImg, personLabel, STYLES } from "./data.js";

const root = document.querySelector("#contenu");
const id = new URLSearchParams(location.search).get("id") || "";

function setMeta(title, description) {
  document.title = `${title} — Portfolio Factory`;
  document.querySelector('meta[name="description"]').setAttribute("content", description);
}

function message(title, text, withRetry = false) {
  const box = el("div", { class: "state error", role: "alert" },
    el("h1", { class: "visually-hidden" }, title),
    el("p", {}, el("strong", {}, title), el("br"), text),
    el("a", { class: "btn", href: "./" }, "Retour à la galerie"),
  );
  if (withRetry) {
    const retry = el("button", { type: "button", class: "btn", style: "margin-left:8px" }, "Réessayer");
    retry.addEventListener("click", start);
    box.append(retry);
  }
  root.replaceChildren(box);
  setMeta(title, text);
}

function render(p) {
  const designer = personLabel(p.designer);
  const dev = personLabel(p.developpeur);
  setMeta(p.titre, `${p.titre} : site maquetté par ${designer} et développé par ${dev}${p.annee ? `, ${p.annee}` : ""}.`);

  const cover = coverImg(p, { lazy: false });
  const facts = [
    ["Design", designer],
    ["Développement", dev],
    ["Année", p.annee ?? "Non renseignée"],
    ["Style", STYLES[p.style] || "Non renseigné"],
  ];

  root.replaceChildren(
    el("article", { class: "project" },
      p.site
        ? externalLink(p.site, { class: "project-cover", "aria-label": `Ouvrir le site « ${p.titre} » (nouvel onglet)` }, cover)
        : el("div", { class: "project-cover" }, cover),
      el("div", {},
        p.style ? el("span", { class: "tag" }, STYLES[p.style]) : null,
        el("h1", { style: p.style ? "margin-top:12px" : null }, p.titre),
        el("dl", { class: "facts" }, facts.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, String(v))])),
        p.description ? el("p", { class: "description" }, p.description) : null,
        el("div", { class: "project-actions" },
          externalLink(p.site, { class: "btn btn-primary" }, icon("web"), "Voir le site en ligne"),
          externalLink(p.telechargement, { class: "btn" }, icon("download"), "Télécharger le projet (zip)"),
        ),
        p.telechargement ? el("p", { class: "hint" }, "Le téléchargement s'ouvre sur OneDrive.") : el("p", { class: "hint" }, "Le fichier zip n'est pas encore disponible."),
      ),
    ),
  );
}

async function start() {
  root.replaceChildren(el("p", { class: "meta" }, "Chargement…"));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    return message("Projet introuvable", "L'adresse ne contient pas d'identifiant de projet valide.");
  }
  try {
    const projects = await loadProjects();
    const p = projects.find((x) => x.id === id);
    if (!p) return message("Projet introuvable", "Ce projet n'existe pas ou a été renommé.");
    render(p);
  } catch (err) {
    console.error("Chargement de data/projets.json impossible :", err);
    message("Chargement impossible", "Les données n'ont pas pu être chargées. Vérifie ta connexion puis réessaie.", true);
  }
}
start();
