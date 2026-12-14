// Chargement des projets et petits utilitaires partagés par les pages.
// Les données sont toujours insérées avec textContent / attributs : jamais d'innerHTML sur le JSON.

export const DATA_URL = "data/projets.json";
export const PLACEHOLDER = "covers/_placeholder.svg";

export const STYLES = {
  portfolio: "Portfolio",
  galerie: "Galerie",
  presentation: "Présentation",
  autres: "Autres",
};

/** N'accepte que les adresses https:// complètes. */
export function safeUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

/** Chemin d'image local (covers/xxx.webp) ou vide. */
export function safeCover(value) {
  return typeof value === "string" && /^covers\/[a-z0-9_-]+\.(webp|jpe?g|png|avif|svg)$/.test(value) ? value : "";
}

const text = (v) => (typeof v === "string" ? v.trim() : "");
const person = (p) => ({ nom: text(p?.nom), classe: text(p?.classe) });

/** Nettoie une entrée ; renvoie null si les champs indispensables manquent. */
function normalize(p) {
  if (!p || typeof p !== "object") return null;
  const id = text(p.id);
  const titre = text(p.titre);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || !titre) return null;
  return {
    id,
    titre,
    annee: Number.isInteger(p.annee) ? p.annee : null,
    style: STYLES[p.style] ? p.style : "",
    designer: person(p.designer),
    developpeur: person(p.developpeur),
    site: safeUrl(p.site),
    telechargement: safeUrl(p.telechargement),
    cover: safeCover(p.cover),
    description: text(p.description),
  };
}

export async function loadProjects() {
  const res = await fetch(DATA_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = await res.json();
  if (!Array.isArray(raw)) throw new Error("Format inattendu");
  const seen = new Set();
  return raw.map(normalize).filter((p) => p && !seen.has(p.id) && seen.add(p.id));
}

/** Crée un élément avec attributs et enfants (texte ou nœuds). */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "class") node.className = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const ICONS = {
  download: ["M12 3v12", "M7 10l5 5 5-5", "M5 21h14"],
  web: ["M14 4h6v6", "M20 4l-9 9", "M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"],
};

export function icon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const d of ICONS[name]) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

/** Lien externe, ou bouton désactivé si l'URL manque. */
export function externalLink(href, attrs, ...children) {
  if (href) return el("a", { ...attrs, href, target: "_blank", rel: "noopener noreferrer" }, ...children);
  const { title, ...rest } = attrs;
  if (rest["aria-label"]) rest["aria-label"] += " : pas encore disponible";
  return el("a", { ...rest, role: "link", "aria-disabled": "true", title: "Lien pas encore disponible" }, ...children);
}

export const personLabel = (p) => [p.nom, p.classe && `(${p.classe})`].filter(Boolean).join(" ") || "Non renseigné";

/** Image de couverture avec repli sur le placeholder si le fichier manque. */
export function coverImg(project, { lazy = true, alt } = {}) {
  const img = el("img", {
    src: project.cover || PLACEHOLDER,
    alt: alt ?? `Aperçu du site « ${project.titre} »`,
    width: 1600,
    height: 1000,
    loading: lazy ? "lazy" : "eager",
    decoding: "async",
  });
  img.addEventListener("error", () => { if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER; }, { once: true });
  return img;
}
