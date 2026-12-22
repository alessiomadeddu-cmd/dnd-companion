// Genera src/data/spellsSrd.json in italiano.
//
// Fonti:
// - Testi italiani: System Reference Document 5.1 italiano ufficiale di
//   Wizards of the Coast, CC-BY-4.0, sezione "Descrizioni degli incantesimi"
//   (pagine stampate 129-222 del PDF).
// - Slug, classi e nome inglese (alias di ricerca): catalogo SRD 2014 di
//   Open5e, usato solo per abbinare ogni testo italiano alla voce esistente.
//
// L'abbinamento avviene per firma (livello, scuola, tempo, gittata, durata,
// concentrazione, rituale, componenti V/S/M). La firma è unica per 305
// incantesimi; i 14 in gruppi ambigui e i 3 con scuola diversa tra SRD
// italiano e Open5e sono abbinati a mano in ABBINAMENTI_MANUALI.
//
// Requisito: pdftotext (poppler) nel PATH, per leggere le coordinate delle
// parole e ricostruire le due colonne del PDF.
// Uso: node scripts/genera-catalogo-incantesimi.mjs
//      SRD_IT_PDF=/percorso/SRD_CC_v5.1_IT.pdf node scripts/... (PDF locale)

import { execFile } from "node:child_process";
import { mkdtemp, readFile, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const URL_OPEN5E =
  "https://api.open5e.com/v2/spells/?document__key=srd-2014&limit=400";
const URL_PDF_IT =
  "https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1_IT.pdf";
const PAGINA_INIZIO = 129; // prima pagina "Descrizioni degli incantesimi"
const PAGINA_FINE = 222; // ultima pagina (Zona di verità)

const percorsoOutput = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "data",
  "spellsSrd.json",
);

// Abbinamenti manuali nome italiano -> slug inglese.
// Gruppi con firma identica (14 incantesimi):
// - Anatema/Benedizione/Risata incontenibile, Caratteristica potenziata/
//   Movimenti del ragno/Pelle coriacea, Dardo di fuoco/Deflagrazione occulta,
//   Fiamma sacra/Raggio di gelo, Mani brucianti/Onda tonante,
//   Muro di forza/Muro di pietra.
// Scuola diversa tra SRD italiano e Open5e (3): Cura ferite di massa e
// Guarigione di massa sono Invocazione nel SRD italiano (Evocazione in
// Open5e), Rinascita è Necromanzia (Evocazione in Open5e).
const ABBINAMENTI_MANUALI = {
  Anatema: "bane",
  Benedizione: "bless",
  "Risata incontenibile": "hideous-laughter",
  "Caratteristica potenziata": "enhance-ability",
  "Movimenti del ragno": "spider-climb",
  "Pelle coriacea": "barkskin",
  "Dardo di fuoco": "fire-bolt",
  "Deflagrazione occulta": "eldritch-blast",
  "Fiamma sacra": "sacred-flame",
  "Raggio di gelo": "ray-of-frost",
  "Mani brucianti": "burning-hands",
  "Onda tonante": "thunderwave",
  "Muro di forza": "wall-of-force",
  "Muro di pietra": "wall-of-stone",
  "Cura ferite di massa": "mass-cure-wounds",
  "Guarigione di massa": "mass-heal",
  Rinascita: "revivify",
};

// Open5e non associa la classe paladino ad alcun incantesimo SRD:
// integrazione manuale per i due incantesimi da paladino presenti nel SRD.
const CLASSI_MANUALI = { "branding-smite": ["paladin"], "find-steed": ["paladin"] };

const SCUOLE_EN = {
  Abiurazione: "Abjuration",
  Evocazione: "Conjuration",
  Divinazione: "Divination",
  Ammaliamento: "Enchantment",
  Invocazione: "Evocation",
  Illusione: "Illusion",
  Necromanzia: "Necromancy",
  Trasmutazione: "Transmutation",
};

function senzaPrefissoSrd(chiave) {
  return String(chiave ?? "").replace(/^srd_/, "");
}

function componentiSig(componenti) {
  return ["V", "S", "M"]
    .filter((c) => new RegExp(`(^|, )${c}(,| \\(|$)`).test(componenti))
    .join("");
}

function componentiEn(incantesimo) {
  const parti = [];
  if (incantesimo.verbal) parti.push("V");
  if (incantesimo.somatic) parti.push("S");
  if (incantesimo.material) parti.push("M");
  return parti.join("");
}

function concentrazioneEn(incantesimo) {
  if (typeof incantesimo.concentration === "boolean") return incantesimo.concentration;
  return /^concentration/i.test(String(incantesimo.duration ?? "").trim());
}

// --- Normalizzazioni per la firma di abbinamento (solo confronto) ---

function tempoSig(tempoIt) {
  if (tempoIt.startsWith("1 reazione")) return "reaction";
  // Crescita vegetale: "1 azione o 8 ore", Open5e registra "action".
  if (tempoIt === "1 azione o 8 ore") return "action";
  return {
    "1 azione": "action",
    "1 azione bonus": "bonus-action",
    "1 minuto": "1minute",
    "10 minuti": "10minutes",
    "1 ora": "1hour",
    "8 ore": "8hours",
    "12 ore": "12hours",
    "24 ore": "24hours",
  }[tempoIt] ?? tempoIt;
}

function gittataSig(gittataIt) {
  const g = gittataIt.trim();
  if (g === "Contatto") return "Touch";
  if (g.startsWith("Incantatore")) return "Self";
  if (g === "Vista") return "Sight";
  if (g === "Speciale") return "Special";
  if (g === "Illimitata") return "Unlimited";
  let m = g.match(/^([\d,]+) metri$/);
  if (m) return `${Math.round(parseFloat(m[1].replace(",", ".")) / 0.3)} feet`;
  m = g.match(/^([\d,]+) km$/);
  if (m) {
    const miglia = Math.round(parseFloat(m[1].replace(",", ".")) / 1.5);
    return miglia === 1 ? "1 mile" : `${miglia} miles`;
  }
  return g;
}

function durataSig(durataIt) {
  const concentrazione = /^concentrazione/i.test(durataIt);
  const t = durataIt.replace(/^Concentrazione, fino a /i, "").replace(/\.$/, "");
  const mappa = {
    Istantanea: "instantaneous",
    "1 round": "1 round",
    "1 minuto": "1 minute",
    "un minuto": "1 minute",
    "10 minuti": "10 minutes",
    "1 ora": "1 hour",
    "2 ore": "2 hours",
    "8 ore": "8 hours",
    "24 ore": "24 hours",
    "1 giorno": "24 hours",
    "7 giorni": "7 days",
    "10 giorni": "10 days",
    "30 giorni": "30 days",
    "Fino a 1 minuto": "1 minute",
    "Fino a 1 ora": "1 hour",
    "Fino a 8 ore": "8 hours",
    "Finché non viene dissolto": "until dispelled",
    "Finché non viene dissolto o innescato": "until dispelled or triggered",
    Speciale: "special",
  };
  return { durata: mappa[t] ?? t, concentrazione };
}

function firmaIt(inc) {
  const { durata, concentrazione } = durataSig(inc.durata);
  return [
    inc.livello, SCUOLE_EN[inc.scuola], tempoSig(inc.tempoLancio),
    gittataSig(inc.gittata), durata, concentrazione, inc.rituale,
    componentiSig(inc.componenti),
  ].join("|");
}

function firmaEn(inc) {
  return [
    inc.level ?? 0, inc.school?.name ?? "", inc.casting_time ?? "",
    inc.range_text ?? "", inc.duration ?? "", concentrazioneEn(inc),
    Boolean(inc.ritual), componentiEn(inc),
  ].join("|");
}

// --- Estrazione dal PDF italiano ---

function decodificaEntita(testo) {
  return testo
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

// Ricostruisce le righe in ordine di lettura: colonna sinistra poi destra,
// per ogni pagina. Le parole portano coordinate dal bbox di pdftotext.
function righeDaBbox(xhtml) {
  const pagine = xhtml.split("<page ").slice(1);
  const righe = [];
  pagine.forEach((pagina, indice) => {
    const parole = [];
    const regex = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)<\/word>/g;
    for (const m of pagina.matchAll(regex)) {
      const [, x, y, , yMax, testo] = m;
      const parola = {
        x: parseFloat(x), y: parseFloat(y),
        altezza: parseFloat(yMax) - parseFloat(y),
        testo: decodificaEntita(testo),
      };
      if (parola.y < 735) parole.push(parola); // via il piè di pagina
    }
    for (const colonna of [0, 1]) {
      const inColonna = parole
        .filter((p) => (p.x < 300) === (colonna === 0))
        .sort((a, b) => a.y - b.y || a.x - b.x);
      const righeColonna = [];
      for (const parola of inColonna) {
        const ultima = righeColonna[righeColonna.length - 1];
        if (ultima && Math.abs(parola.y - ultima.y) < 2.5) ultima.parole.push(parola);
        else righeColonna.push({ pagina: PAGINA_INIZIO + indice, colonna, y: parola.y, parole: [parola] });
      }
      for (const riga of righeColonna) {
        riga.parole.sort((a, b) => a.x - b.x);
        riga.testo = riga.parole.map((p) => p.testo).join(" ");
        riga.x = riga.parole[0].x;
        riga.altezza = Math.max(...riga.parole.map((p) => p.altezza));
        delete riga.parole;
        righe.push(riga);
      }
    }
  });
  return righe;
}

const REGEX_SCUOLA =
  /^(?:Trucchetto di ([A-Za-zÀ-ÿ]+)|([A-Za-zÀ-ÿ]+) di ([1-9])° livello)( \(rituale\))?$/;

// Ricostruisce i paragrafi dalle righe: rientro = nuovo paragrafo,
// righe che iniziano con • = voci di elenco, tabelle restano riga per riga.
function paragrafiDaRighe(righe) {
  const paragrafi = [];
  let corrente = null;
  let inElenco = false;
  let inTabella = false;
  for (const riga of righe) {
    const base = riga.colonna === 0 ? 57.6 : 328.56;
    const rientrata = riga.x > base + 5 && riga.x < base + 30;
    const voceElenco = riga.testo.startsWith("•");
    // Titoli tabella (corpo maggiore) e righe tabella (corpo minore):
    // blocco unico con una riga per voce, continuazioni rientrate unite.
    if (riga.altezza > 16.2 || riga.altezza < 13) {
      if (!inTabella || riga.altezza > 16.2) {
        corrente = riga.testo;
        paragrafi.push(corrente);
      } else {
        corrente += (riga.x > base + 30 ? " " : "\n") + riga.testo;
        paragrafi[paragrafi.length - 1] = corrente;
      }
      inTabella = true;
      inElenco = false;
    } else if (voceElenco || (rientrata && !inElenco) || !corrente) {
      corrente = riga.testo;
      paragrafi.push(corrente);
      inElenco = voceElenco;
      inTabella = false;
    } else {
      corrente += ` ${riga.testo}`;
      paragrafi[paragrafi.length - 1] = corrente;
      if (!rientrata) inElenco = false;
      inTabella = false;
    }
  }
  return paragrafi
    .map((p) => p.split("\n").map((r) => r.replace(/\s+/g, " ").trim()).join("\n"))
    .filter(Boolean);
}

function incantesimiDaRighe(righe) {
  // Correzione refuso noto dell'SRD italiano (pagina 155): la riga scuola di
  // Dominare persone è fusa con il titolo Eroismo della colonna destra.
  for (const riga of righe) {
    if (riga.testo === "Ammaliamento di 5° li Eroismoello") {
      riga.testo = "Ammaliamento di 5° livello";
    }
  }
  const inizi = [];
  righe.forEach((riga, i) => {
    if (i > 0 && REGEX_SCUOLA.test(riga.testo)
      && righe[i - 1].altezza > 15 && righe[i - 1].altezza < 16.2) {
      inizi.push(i - 1);
    }
  });
  return inizi.map((inizio, indice) => {
    const fine = indice + 1 < inizi.length ? inizi[indice + 1] : righe.length;
    const segmento = righe.slice(inizio, fine);
    const m = segmento[1].testo.match(REGEX_SCUOLA);
    const scuolaGrezza = m[1] || m[2];
    const inc = {
      nome: segmento[0].testo,
      livello: m[3] ? parseInt(m[3], 10) : 0,
      // Due trucchetti hanno la scuola minuscola nel PDF ("necromanzia").
      scuola: scuolaGrezza[0].toUpperCase() + scuolaGrezza.slice(1),
      rituale: Boolean(m[4]),
    };
    let campo = null;
    let inizioDescrizione = null;
    for (let j = 2; j < segmento.length; j++) {
      const riga = segmento[j];
      // "Componente:" al singolare in un incantesimo (Contagio, pagina 145).
      const etichetta = riga.testo.match(
        /^(Tempo di lancio|Gittata|Component[ei]|Durata):\s*(.*)$/,
      );
      if (etichetta) {
        campo = etichetta[1].startsWith("Component") ? "componenti"
          : { "Tempo di lancio": "tempoLancio", Gittata: "gittata", Durata: "durata" }[etichetta[1]];
        inc[campo] = etichetta[2];
        if (campo === "durata") { inizioDescrizione = j + 1; break; }
      } else if (campo) {
        inc[campo] += ` ${riga.testo}`;
      }
    }
    if (inizioDescrizione === null) {
      throw new Error(`Durata non trovata per ${inc.nome}`);
    }
    const paragrafi = paragrafiDaRighe(segmento.slice(inizioDescrizione));
    const indiceSuperiori = paragrafi.findIndex((p) =>
      p.startsWith("Ai livelli superiori.")
      || /^I danni (di questo incantesimo|dell'incantesimo) aumentano/.test(p));
    if (indiceSuperiori >= 0) {
      inc.descrizione = paragrafi.slice(0, indiceSuperiori).join("\n\n");
      inc.livelliSuperiori = paragrafi.slice(indiceSuperiori).join("\n\n")
        .replace(/^Ai livelli superiori\.\s*/, "");
    } else {
      inc.descrizione = paragrafi.join("\n\n");
      inc.livelliSuperiori = "";
    }
    inc.concentrazione = durataSig(inc.durata).concentrazione;
    return inc;
  });
}

async function scaricaPdfIt() {
  if (process.env.SRD_IT_PDF) return process.env.SRD_IT_PDF;
  const risposta = await fetch(URL_PDF_IT, {
    headers: { "User-Agent": "dnd-companion-catalogo/1.0 (script generazione dati SRD)" },
  });
  if (!risposta.ok) throw new Error(`Download SRD italiano: HTTP ${risposta.status}`);
  const cartella = await mkdtemp(join(tmpdir(), "srd-it-"));
  const percorso = join(cartella, "SRD_CC_v5.1_IT.pdf");
  await writeFile(percorso, Buffer.from(await risposta.arrayBuffer()));
  return percorso;
}

async function scaricaOpen5e() {
  const risultati = [];
  let url = URL_OPEN5E;
  while (url) {
    const risposta = await fetch(url, {
      headers: {
        "User-Agent": "dnd-companion-catalogo/1.0 (script generazione dati SRD)",
        Accept: "application/json",
      },
    });
    if (!risposta.ok) throw new Error(`Open5e ha risposto ${risposta.status} per ${url}`);
    const dati = await risposta.json();
    if (!Array.isArray(dati.results)) throw new Error(`Risposta Open5e senza "results" per ${url}`);
    risultati.push(...dati.results);
    url = dati.next ?? null;
  }
  return risultati;
}

const [grezziEn, percorsoPdf] = await Promise.all([scaricaOpen5e(), scaricaPdfIt()]);

let bbox;
try {
  ({ stdout: bbox } = await execFileAsync(
    "pdftotext",
    ["-f", String(PAGINA_INIZIO), "-l", String(PAGINA_FINE), "-bbox", percorsoPdf, "-"],
    { maxBuffer: 64 * 1024 * 1024 },
  ));
} catch (errore) {
  throw new Error(`pdftotext non disponibile o PDF illeggibile: ${errore.message}`);
}

const incantesimiIt = incantesimiDaRighe(righeDaBbox(bbox));
if (incantesimiIt.length !== 319) {
  throw new Error(`Incantesimi italiani estratti: ${incantesimiIt.length}, attesi 319`);
}

const enPerSlug = new Map(grezziEn.map((i) => [senzaPrefissoSrd(i.key), i]));
const enPerFirma = new Map();
for (const inc of grezziEn) {
  const firma = firmaEn(inc);
  if (!enPerFirma.has(firma)) enPerFirma.set(firma, []);
  enPerFirma.get(firma).push(inc);
}

const catalogo = incantesimiIt.map((it) => {
  const slugManuale = ABBINAMENTI_MANUALI[it.nome];
  const candidati = slugManuale
    ? [enPerSlug.get(slugManuale)].filter(Boolean)
    : (enPerFirma.get(firmaIt(it)) ?? []);
  if (candidati.length !== 1) {
    throw new Error(
      `Abbinamento non univoco per ${it.nome}: ${candidati.length} candidati `
      + `(${candidati.map((c) => c.name).join(", ")})`,
    );
  }
  const en = candidati[0];
  const slug = senzaPrefissoSrd(en.key);
  const classi = (en.classes ?? [])
    .map((c) => senzaPrefissoSrd(c?.key))
    .filter(Boolean);
  return {
    slug,
    nome: it.nome,
    nomeInglese: en.name ?? "",
    livello: it.livello,
    scuola: it.scuola,
    tempoLancio: it.tempoLancio,
    gittata: it.gittata,
    componenti: it.componenti,
    durata: it.durata,
    concentrazione: it.concentrazione,
    rituale: it.rituale,
    classi: classi.length ? classi : (CLASSI_MANUALI[slug] ?? []),
    descrizione: it.descrizione,
    livelliSuperiori: it.livelliSuperiori,
  };
});

const slugVisti = new Set();
for (const inc of catalogo) {
  if (slugVisti.has(inc.slug)) throw new Error(`Slug duplicato: ${inc.slug}`);
  slugVisti.add(inc.slug);
  for (const campo of ["nome", "nomeInglese", "scuola", "tempoLancio", "gittata",
    "componenti", "durata", "descrizione"]) {
    if (!inc[campo]) throw new Error(`Campo ${campo} vuoto per ${inc.nome}`);
  }
  if (!inc.classi.length) throw new Error(`Nessuna classe per ${inc.nome}`);
}
if (catalogo.length !== grezziEn.length) {
  throw new Error(`Catalogo ${catalogo.length} voci, Open5e ${grezziEn.length}`);
}

catalogo.sort((a, b) => a.livello - b.livello || a.nome.localeCompare(b.nome, "it"));

await mkdir(dirname(percorsoOutput), { recursive: true });
const contenuto = `${JSON.stringify(catalogo, null, 2)}\n`;
await writeFile(percorsoOutput, contenuto, "utf8");

const perLivello = {};
for (const inc of catalogo) perLivello[inc.livello] = (perLivello[inc.livello] ?? 0) + 1;
console.log(`Incantesimi scritti: ${catalogo.length} (italiano, SRD 5.1 CC-BY-4.0)`);
console.log(`Per livello: ${Object.entries(perLivello).map(([l, n]) => `${l}:${n}`).join(" ")}`);
console.log(`Con livelli superiori: ${catalogo.filter((i) => i.livelliSuperiori).length}`);
console.log(`File: ${percorsoOutput} (${Buffer.byteLength(contenuto)} byte)`);
