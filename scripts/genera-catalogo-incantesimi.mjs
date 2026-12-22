// Genera src/data/spellsSrd.json dal catalogo incantesimi SRD 2014 di Open5e.
//
// Fonte: System Reference Document 5.1 (Wizards of the Coast), CC-BY-4.0,
// via Open5e API v2. Vedi sezione "Attribuzioni" nel README.
//
// Uso: node scripts/genera-catalogo-incantesimi.mjs

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const URL_INIZIALE =
  "https://api.open5e.com/v2/spells/?document__key=srd-2014&limit=400";

const percorsoOutput = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "data",
  "spellsSrd.json",
);

// Le chiavi Open5e degli incantesimi e delle classi SRD hanno prefisso "srd_".
function senzaPrefissoSrd(chiave) {
  return String(chiave ?? "").replace(/^srd_/, "");
}

function componenti(incantesimo) {
  const parti = [];
  if (incantesimo.verbal) parti.push("V");
  if (incantesimo.somatic) parti.push("S");
  if (incantesimo.material) {
    const materiale = String(incantesimo.material_specified ?? "").trim();
    parti.push(materiale ? `M (${materiale})` : "M");
  }
  return parti.join(", ");
}

function concentrazione(incantesimo) {
  if (typeof incantesimo.concentration === "boolean") {
    return incantesimo.concentration;
  }
  // Fallback se il campo manca nella fonte: la durata SRD in quel caso
  // inizia con "Concentration, up to ...".
  return /^concentration/i.test(String(incantesimo.duration ?? "").trim());
}

// Open5e non associa la classe paladino ad alcun incantesimo SRD:
// integrazione manuale per i due incantesimi da paladino presenti nel SRD.
const CLASSI_MANUALI = { "branding-smite": ["paladin"], "find-steed": ["paladin"] };

function classiDi(incantesimo) {
  const classi = (incantesimo.classes ?? [])
    .map((classe) => senzaPrefissoSrd(classe?.key))
    .filter(Boolean);
  return classi.length ? classi : (CLASSI_MANUALI[senzaPrefissoSrd(incantesimo.key)] ?? []);
}

function trasforma(incantesimo) {
  return {
    slug: senzaPrefissoSrd(incantesimo.key),
    nome: incantesimo.name ?? "",
    livello: incantesimo.level ?? 0,
    scuola: incantesimo.school?.name ?? "",
    tempoLancio: incantesimo.casting_time ?? "",
    gittata: incantesimo.range_text ?? "",
    componenti: componenti(incantesimo),
    durata: incantesimo.duration ?? "",
    concentrazione: concentrazione(incantesimo),
    rituale: Boolean(incantesimo.ritual),
    classi: classiDi(incantesimo),
    descrizione: incantesimo.desc ?? "",
    livelliSuperiori: incantesimo.higher_level ?? "",
  };
}

async function scaricaTutti() {
  const risultati = [];
  let url = URL_INIZIALE;
  while (url) {
    const risposta = await fetch(url, {
      headers: {
        // Senza User-Agent esplicito l'API risponde 403.
        "User-Agent": "dnd-companion-catalogo/1.0 (script generazione dati SRD)",
        Accept: "application/json",
      },
    });
    if (!risposta.ok) {
      throw new Error(`Open5e ha risposto ${risposta.status} per ${url}`);
    }
    const dati = await risposta.json();
    if (!Array.isArray(dati.results)) {
      throw new Error(`Risposta Open5e senza array "results" per ${url}`);
    }
    risultati.push(...dati.results);
    url = dati.next ?? null;
  }
  return risultati;
}

const grezzi = await scaricaTutti();

const catalogo = grezzi
  .map(trasforma)
  .sort(
    (a, b) =>
      a.livello - b.livello || a.nome.localeCompare(b.nome, "en"),
  );

await mkdir(dirname(percorsoOutput), { recursive: true });
const contenuto = `${JSON.stringify(catalogo, null, 2)}\n`;
await writeFile(percorsoOutput, contenuto, "utf8");

const perLivello = {};
for (const incantesimo of catalogo) {
  perLivello[incantesimo.livello] = (perLivello[incantesimo.livello] ?? 0) + 1;
}

console.log(`Incantesimi scritti: ${catalogo.length}`);
console.log(
  `Per livello: ${Object.entries(perLivello)
    .map(([livello, conteggio]) => `${livello}:${conteggio}`)
    .join(" ")}`,
);
console.log(`File: ${percorsoOutput} (${Buffer.byteLength(contenuto)} byte)`);
