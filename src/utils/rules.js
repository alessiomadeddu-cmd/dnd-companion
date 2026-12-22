// Regole D&D quinta edizione originale (2014): funzioni pure, testate in rules.test.js
import { calcolaModificatore, calcolaBonusCompetenza, calcolaPunteggioTotale } from './calculations.js';
import { getArmatura } from '../data/equipment.js';

export const CARATTERISTICHE = ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'];
export const NOMI_CARATTERISTICHE = {
  FOR: 'Forza', DES: 'Destrezza', COS: 'Costituzione',
  INT: 'Intelligenza', SAG: 'Saggezza', CAR: 'Carisma',
};

export const SKILL = [
  { slug: 'acrobazia', nome: 'Acrobazia', caratteristica: 'DES' },
  { slug: 'addestrareAnimali', nome: 'Addestrare Animali', caratteristica: 'SAG' },
  { slug: 'arcanismo', nome: 'Arcano', caratteristica: 'INT' },
  { slug: 'atletica', nome: 'Atletica', caratteristica: 'FOR' },
  { slug: 'furtivita', nome: 'Furtività', caratteristica: 'DES' },
  { slug: 'inganno', nome: 'Inganno', caratteristica: 'CAR' },
  { slug: 'indagine', nome: 'Indagare', caratteristica: 'INT' },
  { slug: 'intimidazione', nome: 'Intimidire', caratteristica: 'CAR' },
  { slug: 'intuizione', nome: 'Intuizione', caratteristica: 'SAG' },
  { slug: 'intrattenere', nome: 'Intrattenere', caratteristica: 'CAR' },
  { slug: 'storia', nome: 'Storia', caratteristica: 'INT' },
  { slug: 'medicina', nome: 'Medicina', caratteristica: 'SAG' },
  { slug: 'natura', nome: 'Natura', caratteristica: 'INT' },
  { slug: 'percezione', nome: 'Percezione', caratteristica: 'SAG' },
  { slug: 'persuasione', nome: 'Persuasione', caratteristica: 'CAR' },
  { slug: 'rapiditaDiMano', nome: 'Rapidità di Mano', caratteristica: 'DES' },
  { slug: 'religione', nome: 'Religione', caratteristica: 'INT' },
  { slug: 'sopravvivenza', nome: 'Sopravvivenza', caratteristica: 'SAG' },
];
export const nomeSkill = (slug) => SKILL.find((s) => s.slug === slug)?.nome || slug;

// --- Dettagli classi 2014 ---
// incantatore: full | half | artificer (metà arrotondata per eccesso) | warlock | null
// (Cavaliere Arcano e Ingannatore Arcano: terzo incantatore via sottoclasse)
export const DETTAGLI_CLASSI = {
  artificer: { dadoVita: 8, ts: ['COS', 'INT'], incantatore: 'artificer', caratteristicaIncantesimi: 'INT', abilitaScelte: 2, abilita: ['arcanismo', 'storia', 'indagine', 'medicina', 'natura', 'percezione', 'rapiditaDiMano'], requisiti: { INT: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  barbarian: { dadoVita: 12, ts: ['FOR', 'COS'], incantatore: null, abilitaScelte: 2, abilita: ['addestrareAnimali', 'atletica', 'intimidazione', 'natura', 'percezione', 'sopravvivenza'], requisiti: { FOR: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  bard: { dadoVita: 8, ts: ['DES', 'CAR'], incantatore: 'full', caratteristicaIncantesimi: 'CAR', abilitaScelte: 3, abilita: 'qualsiasi', requisiti: { CAR: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  cleric: { dadoVita: 8, ts: ['SAG', 'CAR'], incantatore: 'full', caratteristicaIncantesimi: 'SAG', abilitaScelte: 2, abilita: ['storia', 'intuizione', 'medicina', 'persuasione', 'religione'], requisiti: { SAG: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  druid: { dadoVita: 8, ts: ['INT', 'SAG'], incantatore: 'full', caratteristicaIncantesimi: 'SAG', abilitaScelte: 2, abilita: ['arcanismo', 'addestrareAnimali', 'intuizione', 'medicina', 'natura', 'percezione', 'religione', 'sopravvivenza'], requisiti: { SAG: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  fighter: { dadoVita: 10, ts: ['FOR', 'COS'], incantatore: null, abilitaScelte: 2, abilita: ['acrobazia', 'addestrareAnimali', 'atletica', 'storia', 'intuizione', 'intimidazione', 'percezione', 'sopravvivenza'], requisiti: { FOR: 13, DES: 13, requisitiAlternativi: true }, livelliASI: [4, 6, 8, 12, 14, 16, 19] },
  monk: { dadoVita: 8, ts: ['FOR', 'DES'], incantatore: null, abilitaScelte: 2, abilita: ['acrobazia', 'atletica', 'storia', 'intuizione', 'religione', 'furtivita'], requisiti: { DES: 13, SAG: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  paladin: { dadoVita: 10, ts: ['SAG', 'CAR'], incantatore: 'half', caratteristicaIncantesimi: 'CAR', abilitaScelte: 2, abilita: ['atletica', 'intuizione', 'intimidazione', 'medicina', 'persuasione', 'religione'], requisiti: { FOR: 13, CAR: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  ranger: { dadoVita: 10, ts: ['FOR', 'DES'], incantatore: 'half', caratteristicaIncantesimi: 'SAG', abilitaScelte: 3, abilita: ['addestrareAnimali', 'atletica', 'intuizione', 'indagine', 'natura', 'percezione', 'furtivita', 'sopravvivenza'], requisiti: { DES: 13, SAG: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  rogue: { dadoVita: 8, ts: ['DES', 'INT'], incantatore: null, abilitaScelte: 4, abilita: ['acrobazia', 'atletica', 'inganno', 'intuizione', 'intimidazione', 'indagine', 'percezione', 'intrattenere', 'persuasione', 'rapiditaDiMano', 'furtivita'], requisiti: { DES: 13 }, livelliASI: [4, 8, 10, 12, 16, 19] },
  sorcerer: { dadoVita: 6, ts: ['COS', 'CAR'], incantatore: 'full', caratteristicaIncantesimi: 'CAR', abilitaScelte: 2, abilita: ['arcanismo', 'inganno', 'intuizione', 'intimidazione', 'persuasione', 'religione'], requisiti: { CAR: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  warlock: { dadoVita: 8, ts: ['SAG', 'CAR'], incantatore: 'warlock', caratteristicaIncantesimi: 'CAR', abilitaScelte: 2, abilita: ['arcanismo', 'inganno', 'storia', 'intimidazione', 'indagine', 'natura', 'religione'], requisiti: { CAR: 13 }, livelliASI: [4, 8, 12, 16, 19] },
  wizard: { dadoVita: 6, ts: ['INT', 'SAG'], incantatore: 'full', caratteristicaIncantesimi: 'INT', abilitaScelte: 2, abilita: ['arcanismo', 'storia', 'intuizione', 'indagine', 'medicina', 'religione'], requisiti: { INT: 13 }, livelliASI: [4, 8, 12, 16, 19] },
};
export const dettagliClasse = (slug) => DETTAGLI_CLASSI[slug] || null;

const SOTTOCLASSI_TERZO = ['eldritch-knight', 'arcane-trickster'];

// --- Punteggi caratteristica ---
export const SERIE_STANDARD = [15, 14, 13, 12, 10, 8];
export const COSTI_ACQUISTO_PUNTI = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
export const PUNTI_ACQUISTO = 27;
export const costoAcquistoPunti = (punteggi) =>
  punteggi.reduce((tot, p) => tot + (COSTI_ACQUISTO_PUNTI[p] ?? 99), 0);

// --- Punti ferita ---
export const pfLivello1 = (dadoVita, modCos) => Math.max(1, dadoVita + modCos);
export const valoreFissoDadoVita = (dadoVita) => dadoVita / 2 + 1;
export const guadagnoPfLivello = (tiroOValore, modCos) => Math.max(1, tiroOValore + modCos);

// --- Classe Armatura ---
// armatura: { caBase, maxBonusDes } oppure null; scudo: bool
export const calcolaCA = ({ armatura = null, scudo = false, modDes = 0, modCos = 0, modSag = 0, classeSlug = '', bonusExtra = 0 }) => {
  let ca;
  if (armatura) {
    const bonusDes = armatura.maxBonusDes == null ? modDes : Math.min(modDes, armatura.maxBonusDes);
    ca = armatura.caBase + bonusDes;
  } else if (classeSlug === 'barbarian') {
    ca = 10 + modDes + modCos; // Difesa senza armatura
  } else if (classeSlug === 'monk' && !scudo) {
    ca = 10 + modDes + modSag;
  } else {
    ca = 10 + modDes;
  }
  if (scudo) ca += 2;
  return ca + bonusExtra;
};

// --- Slot incantesimo ---
const SLOT_FULL = [
  {}, { 1: 2 }, { 1: 3 }, { 1: 4, 2: 2 }, { 1: 4, 2: 3 }, { 1: 4, 2: 3, 3: 2 },
  { 1: 4, 2: 3, 3: 3 }, { 1: 4, 2: 3, 3: 3, 4: 1 }, { 1: 4, 2: 3, 3: 3, 4: 2 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 }, { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 }, { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 }, { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 }, { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1, 9: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 1, 7: 1, 8: 1, 9: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 1, 8: 1, 9: 1 },
  { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 1, 9: 1 },
];
// Slot del Patto (warlock): [livelloSlot, numero]
const PATTO = [null, [1, 1], [1, 2], [2, 2], [2, 2], [3, 2], [3, 2], [4, 2], [4, 2], [5, 2], [5, 2],
  [5, 3], [5, 3], [5, 3], [5, 3], [5, 3], [5, 3], [5, 4], [5, 4], [5, 4], [5, 4]];

/** Livello da incantatore per slot combinati multiclasse (regole 2014). */
export const livelloIncantatore = (classi = []) => {
  let totale = 0;
  for (const c of classi) {
    const d = dettagliClasse(c.slug);
    if (!d) continue;
    if (d.incantatore === 'full') totale += c.livello;
    else if (d.incantatore === 'half') totale += Math.floor(c.livello / 2);
    else if (d.incantatore === 'artificer') totale += Math.ceil(c.livello / 2);
    else if (SOTTOCLASSI_TERZO.includes(c.sottoclasseSlug)) totale += Math.floor(c.livello / 3);
    // warlock: slot del Patto separati, non contano qui
  }
  return Math.min(20, totale);
};

/**
 * Slot da classi (multiclasse inclusa), conservando gli slot già usati.
 * Classe singola non incantatrice piena: usa la sua progressione (es. paladino liv.2 = 2 slot 1°).
 */
export const calcolaSlot = (classi = [], slotAttuali = {}, pattoAttuale = null) => {
  let tabella;
  const classiNote = classi.filter((c) => dettagliClasse(c.slug));
  if (classiNote.length === 1) {
    const c = classiNote[0];
    const d = dettagliClasse(c.slug);
    if (d.incantatore === 'full') tabella = SLOT_FULL[c.livello];
    else if (d.incantatore === 'half') tabella = SLOT_FULL[Math.floor(c.livello / 2)] && c.livello >= 2 ? slotMezzo(c.livello) : {};
    else if (d.incantatore === 'artificer') tabella = SLOT_FULL[Math.ceil(c.livello / 2)];
    else if (SOTTOCLASSI_TERZO.includes(c.sottoclasseSlug)) tabella = slotTerzo(c.livello);
    else tabella = {};
  } else {
    tabella = SLOT_FULL[livelloIncantatore(classi)] || {};
  }
  const slotIncantesimo = {};
  for (let i = 1; i <= 9; i++) {
    const slotMax = tabella?.[i] || 0;
    slotIncantesimo[i] = { slotMax, slotUsati: Math.min(slotAttuali?.[i]?.slotUsati || 0, slotMax) };
  }
  const warlock = classi.find((c) => c.slug === 'warlock');
  let slotPatto = { livello: 0, slotMax: 0, slotUsati: 0 };
  if (warlock && PATTO[warlock.livello]) {
    const [livello, numero] = PATTO[warlock.livello];
    slotPatto = { livello, slotMax: numero, slotUsati: Math.min(pattoAttuale?.slotUsati || 0, numero) };
  }
  return { slotIncantesimo, slotPatto };
};
// Progressioni classe singola metà/terzo incantatore (tabelle PHB)
const slotMezzo = (liv) => ({ 2: { 1: 2 }, 3: { 1: 3 }, 4: { 1: 3 }, 5: { 1: 4, 2: 2 }, 6: { 1: 4, 2: 2 }, 7: { 1: 4, 2: 3 }, 8: { 1: 4, 2: 3 }, 9: { 1: 4, 2: 3, 3: 2 }, 10: { 1: 4, 2: 3, 3: 2 }, 11: { 1: 4, 2: 3, 3: 3 }, 12: { 1: 4, 2: 3, 3: 3 }, 13: { 1: 4, 2: 3, 3: 3, 4: 1 }, 14: { 1: 4, 2: 3, 3: 3, 4: 1 }, 15: { 1: 4, 2: 3, 3: 3, 4: 2 }, 16: { 1: 4, 2: 3, 3: 3, 4: 2 }, 17: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 }, 18: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 }, 19: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 }, 20: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 } }[liv] || {});
const slotTerzo = (liv) => ({ 3: { 1: 2 }, 4: { 1: 3 }, 5: { 1: 3 }, 6: { 1: 3 }, 7: { 1: 4, 2: 2 }, 8: { 1: 4, 2: 2 }, 9: { 1: 4, 2: 2 }, 10: { 1: 4, 2: 3 }, 11: { 1: 4, 2: 3 }, 12: { 1: 4, 2: 3 }, 13: { 1: 4, 2: 3, 3: 2 }, 14: { 1: 4, 2: 3, 3: 2 }, 15: { 1: 4, 2: 3, 3: 2 }, 16: { 1: 4, 2: 3, 3: 3 }, 17: { 1: 4, 2: 3, 3: 3 }, 18: { 1: 4, 2: 3, 3: 3 }, 19: { 1: 4, 2: 3, 3: 3, 4: 1 }, 20: { 1: 4, 2: 3, 3: 3, 4: 1 } }[liv] || {});

/**
 * Varia gli slot DISPONIBILI: delta -1 = spendi uno slot, +1 = aggiungine uno.
 * Il più può superare il massimo di tabella (es. stregone che crea slot con
 * i punti stregoneria): slotUsati può diventare negativo = slot extra.
 * Il meno non scende sotto 0 disponibili. Il riposo lungo azzera gli extra.
 */
export const variaSlotDisponibili = (slot, delta) => ({
  ...slot,
  slotUsati: Math.min(slot.slotMax, (slot.slotUsati || 0) - delta),
});
export const slotDisponibili = (slot) => (slot?.slotMax || 0) - (slot?.slotUsati || 0);

/**
 * Slot utilizzabili per lanciare un incantesimo: tutti i livelli >= livello
 * dell'incantesimo con almeno uno slot disponibile (extra inclusi), più il
 * Patto se applicabile. Scelta libera: upcast volontario anche se restano
 * slot del livello base.
 */
export const opzioniSlotLancio = (p, livelloIncantesimo) => {
  if (!livelloIncantesimo) return [];
  const opzioni = [];
  for (let liv = livelloIncantesimo; liv <= 9; liv++) {
    const slot = p.slotIncantesimo?.[liv];
    if (slot && slotDisponibili(slot) > 0) {
      opzioni.push({ tipo: 'slot', livello: liv, disponibili: slotDisponibili(slot), slotMax: slot.slotMax });
    }
  }
  const patto = p.slotPatto;
  if (patto?.livello >= livelloIncantesimo && slotDisponibili(patto) > 0) {
    opzioni.push({ tipo: 'patto', livello: patto.livello, disponibili: slotDisponibili(patto), slotMax: patto.slotMax });
  }
  return opzioni;
};

/** Consuma lo slot scelto: restituisce la patch da applicare al personaggio. */
export const consumaSlotScelto = (p, scelta) => {
  if (scelta.tipo === 'patto') {
    return { slotPatto: variaSlotDisponibili(p.slotPatto, -1) };
  }
  return {
    slotIncantesimo: {
      ...p.slotIncantesimo,
      [scelta.livello]: variaSlotDisponibili(p.slotIncantesimo[scelta.livello], -1),
    },
  };
};

// --- Multiclasse / livelli ---
export const livelloTotale = (classi = []) => classi.reduce((t, c) => t + (c.livello || 0), 0);

export const soddisfaRequisitiMulticlasse = (slug, caratteristiche) => {
  const d = dettagliClasse(slug);
  if (!d?.requisiti) return true;
  const { requisitiAlternativi, ...req } = d.requisiti;
  const ok = Object.entries(req).map(([car, min]) =>
    calcolaPunteggioTotale(caratteristiche[car] || {}) >= min);
  return requisitiAlternativi ? ok.some(Boolean) : ok.every(Boolean);
};

export const XP_PER_LIVELLO = [0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

// --- Dadi vita e riposi ---
export const dadiVitaTotali = (classi = []) => {
  const dadi = {};
  for (const c of classi) {
    const d = dettagliClasse(c.slug);
    if (d) dadi[d.dadoVita] = (dadi[d.dadoVita] || 0) + c.livello;
  }
  return dadi; // es. { 10: 3, 8: 2 }
};

/** Riposo lungo: PF pieni, slot ripristinati, metà dadi vita (min 1) recuperati. */
export const applicaRiposoLungo = (p) => {
  const totaleDadi = livelloTotale(p.identita.classi || []);
  const recuperati = Math.max(1, Math.floor(totaleDadi / 2));
  const slotIncantesimo = {};
  for (let i = 1; i <= 9; i++) {
    slotIncantesimo[i] = { slotMax: p.slotIncantesimo?.[i]?.slotMax || 0, slotUsati: 0 };
  }
  return {
    attributi: {
      ...p.attributi,
      hpAttuali: p.attributi.hpMax,
      hpTemporanei: 0,
      dadiVitaSpesi: Math.max(0, (p.attributi.dadiVitaSpesi || 0) - recuperati),
    },
    slotIncantesimo,
    slotPatto: { ...(p.slotPatto || { livello: 0, slotMax: 0 }), slotUsati: 0 },
    tsMorte: { successi: 0, fallimenti: 0 },
  };
};

/** Riposo breve: slot del Patto ripristinati; PF dai dadi vita spesi (tiri inseriti a mano). */
export const applicaRiposoBreve = (p, dadiSpesi = 0, pfRecuperati = 0) => ({
  attributi: {
    ...p.attributi,
    hpAttuali: Math.min(p.attributi.hpMax, p.attributi.hpAttuali + Math.max(0, pfRecuperati)),
    dadiVitaSpesi: (p.attributi.dadiVitaSpesi || 0) + Math.max(0, dadiSpesi),
  },
  slotPatto: { ...(p.slotPatto || { livello: 0, slotMax: 0 }), slotUsati: 0 },
});

// --- Incantesimi: CD e bonus attacco ---
export const caratteristicaIncantesimi = (classi = []) => {
  for (const c of classi) {
    const d = dettagliClasse(c.slug);
    if (d?.caratteristicaIncantesimi) return d.caratteristicaIncantesimi;
    if (SOTTOCLASSI_TERZO.includes(c.sottoclasseSlug)) return 'INT';
  }
  return null;
};
export const cdIncantesimi = (p) => {
  const car = caratteristicaIncantesimi(p.identita.classi || []);
  if (!car) return null;
  const mod = calcolaModificatore(calcolaPunteggioTotale(p.caratteristiche[car]));
  return 8 + calcolaBonusCompetenza(livelloTotale(p.identita.classi || []) || p.identita.livello || 1) + mod;
};
export const bonusAttaccoIncantesimi = (p) => {
  const car = caratteristicaIncantesimi(p.identita.classi || []);
  if (!car) return null;
  const mod = calcolaModificatore(calcolaPunteggioTotale(p.caratteristiche[car]));
  return calcolaBonusCompetenza(livelloTotale(p.identita.classi || []) || p.identita.livello || 1) + mod;
};

// --- Ingombro ---
export const pesoTotaleKg = (equipaggiamento = {}) => {
  const oggetti = (equipaggiamento.oggetti || []).reduce(
    (t, o) => t + (o.pesoKg || 0) * (o.quantita || 1), 0);
  const monete = Object.values(equipaggiamento.monete || {}).reduce((t, n) => t + (n || 0), 0);
  return oggetti + monete * 0.4536 / 50; // 50 monete = 1 libbra
};
export const capacitaTrasportoKg = (forza) => forza * 6.8; // FOR x 15 libbre

// --- Sincronizzazione derivati da classi ---
/** Aggiornamenti da applicare quando cambiano le classi: identità, slot, bonus competenza. */
export const aggiornamentiDaClassi = (p, classi) => {
  const totale = Math.max(1, livelloTotale(classi));
  const primaria = classi[0] || {};
  const { slotIncantesimo, slotPatto } = calcolaSlot(classi, p.slotIncantesimo, p.slotPatto);
  return {
    identita: {
      ...p.identita,
      classi,
      livello: totale,
      classe: primaria.nome || p.identita.classe || '',
      classeSlug: primaria.slug || '',
      sottoclasse: primaria.sottoclasse || '',
      sottoclasseSlug: primaria.sottoclasseSlug || '',
    },
    slotIncantesimo,
    slotPatto,
    attributi: { ...p.attributi, bonusCompetenza: calcolaBonusCompetenza(totale) },
  };
};

// --- CA da equipaggiamento equipaggiato ---
export const calcolaCADaPersonaggio = (p) => {
  if (p.attributi.caManuale != null) return p.attributi.caManuale;
  const oggetti = p.equipaggiamento?.oggetti || [];
  const armaturaEq = oggetti.find((o) => o.tipo === 'armatura' && o.equipaggiato && o.slug !== 'scudo');
  const scudo = oggetti.some((o) => o.slug === 'scudo' && o.equipaggiato);
  const armatura = armaturaEq ? getArmatura(armaturaEq.slug) : null;
  const mod = (c) => calcolaModificatore(calcolaPunteggioTotale(p.caratteristiche[c]));
  return calcolaCA({
    armatura, scudo, modDes: mod('DES'), modCos: mod('COS'), modSag: mod('SAG'),
    classeSlug: p.identita.classi?.[0]?.slug || p.identita.classeSlug || '',
    bonusExtra: p.attributi.caBonus || 0,
  });
};

export const formattaBonus = (n) => (n >= 0 ? `+${n}` : `${n}`);
