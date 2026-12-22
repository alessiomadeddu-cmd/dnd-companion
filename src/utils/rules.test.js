import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RAZZE, calcolaBonusRazziali, normalizzaSlugRazza } from './races.js';
import {
  costoAcquistoPunti, pfLivello1, guadagnoPfLivello, calcolaCA,
  livelloIncantatore, calcolaSlot, soddisfaRequisitiMulticlasse,
  applicaRiposoLungo, applicaRiposoBreve, pesoTotaleKg, dadiVitaTotali,
  variaSlotDisponibili, slotDisponibili, opzioniSlotLancio, consumaSlotScelto,
} from './rules.js';
import { BACKGROUNDS } from './backgrounds.js';
import { CLASSI, getLivelloSottoclasse } from './classes.js';

test('catalogo razze 2014 completo con orco extra', () => {
  const slug = RAZZE.map((r) => r.slug);
  for (const s of ['hill-dwarf', 'mountain-dwarf', 'high-elf', 'wood-elf', 'drow',
    'lightfoot-halfling', 'stout-halfling', 'human', 'variant-human', 'dragonborn',
    'forest-gnome', 'rock-gnome', 'half-elf', 'half-orc', 'tiefling', 'orc']) {
    assert.ok(slug.includes(s), `manca ${s}`);
  }
  assert.equal(new Set(slug).size, slug.length);
});

test('bonus razziali 2014', () => {
  assert.deepEqual(calcolaBonusRazziali('human'), { FOR: 1, DES: 1, COS: 1, INT: 1, SAG: 1, CAR: 1 });
  assert.equal(calcolaBonusRazziali('orc').FOR, 2);
  assert.equal(calcolaBonusRazziali('drow').CAR, 1);
  // mezzelfo: CAR +2 fisso + due scelte, CAR esclusa dalle scelte
  const me = calcolaBonusRazziali('half-elf', ['DES', 'CAR', 'FOR']);
  assert.equal(me.CAR, 2); assert.equal(me.DES, 1); assert.equal(me.FOR, 1);
  // umano variante: due scelte distinte
  const uv = calcolaBonusRazziali('variant-human', ['FOR', 'FOR', 'COS']);
  assert.equal(uv.FOR, 1); assert.equal(uv.COS, 1);
  assert.equal(calcolaBonusRazziali('razza-libera'), null);
});

test('alias slug esterni', () => {
  assert.equal(normalizzaSlugRazza('srd_lightfoot'), 'lightfoot-halfling');
  assert.equal(normalizzaSlugRazza('srd-2024_human'), 'human');
  assert.equal(normalizzaSlugRazza('srd_hill-dwarf'), 'hill-dwarf');
});

test('background 2014: 13 voci, 2 skill ciascuna', () => {
  assert.equal(Object.keys(BACKGROUNDS).length, 13);
  for (const bg of Object.values(BACKGROUNDS)) assert.equal(bg.skill.length, 2, bg.slug);
});

test('livelli sottoclasse 2014', () => {
  assert.equal(getLivelloSottoclasse('cleric'), 2);
  assert.equal(getLivelloSottoclasse('wizard'), 2);
  assert.equal(getLivelloSottoclasse('warlock'), 1);
  assert.equal(getLivelloSottoclasse('sorcerer'), 1);
  assert.equal(getLivelloSottoclasse('fighter'), 3);
  assert.ok(Object.keys(CLASSI).length >= 13);
});

test('acquisto punti e PF', () => {
  assert.equal(costoAcquistoPunti([15, 14, 13, 12, 10, 8]), 27);
  assert.equal(pfLivello1(10, 2), 12);
  assert.equal(guadagnoPfLivello(1, -2), 1);
});

test('CA armatura, scudo, difesa senza armatura', () => {
  assert.equal(calcolaCA({ modDes: 3 }), 13);
  assert.equal(calcolaCA({ armatura: { caBase: 14, maxBonusDes: 2 }, modDes: 4, scudo: true }), 18);
  assert.equal(calcolaCA({ armatura: { caBase: 18, maxBonusDes: 0 }, modDes: 4 }), 18);
  assert.equal(calcolaCA({ classeSlug: 'barbarian', modDes: 2, modCos: 3 }), 15);
  assert.equal(calcolaCA({ classeSlug: 'monk', modDes: 3, modSag: 2 }), 15);
  assert.equal(calcolaCA({ classeSlug: 'monk', modDes: 3, modSag: 2, scudo: true }), 15);
});

test('slot classe singola e multiclasse', () => {
  assert.equal(calcolaSlot([{ slug: 'paladin', livello: 1 }]).slotIncantesimo[1].slotMax, 0);
  assert.equal(calcolaSlot([{ slug: 'paladin', livello: 2 }]).slotIncantesimo[1].slotMax, 2);
  assert.equal(calcolaSlot([{ slug: 'wizard', livello: 5 }]).slotIncantesimo[3].slotMax, 2);
  // mago 3 / chierico 2 = incantatore 5
  assert.equal(livelloIncantatore([{ slug: 'wizard', livello: 3 }, { slug: 'cleric', livello: 2 }]), 5);
  // paladino 5 (metà=2) + mago 3 = 5
  assert.equal(livelloIncantatore([{ slug: 'paladin', livello: 5 }, { slug: 'wizard', livello: 3 }]), 5);
  // warlock: patto separato
  const w = calcolaSlot([{ slug: 'warlock', livello: 5 }, { slug: 'wizard', livello: 3 }]);
  assert.deepEqual(w.slotPatto, { livello: 3, slotMax: 2, slotUsati: 0 });
  assert.equal(w.slotIncantesimo[2].slotMax, 2);
  // cavaliere arcano terzo incantatore
  assert.equal(calcolaSlot([{ slug: 'fighter', livello: 7, sottoclasseSlug: 'eldritch-knight' }]).slotIncantesimo[2].slotMax, 2);
});

test('requisiti multiclasse', () => {
  const car = Object.fromEntries(['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR']
    .map((c) => [c, { punteggioBase: 10, bonusRazziale: 0, bonusMagico: 0 }]));
  car.FOR.punteggioBase = 13;
  assert.equal(soddisfaRequisitiMulticlasse('fighter', car), true); // FOR o DES
  assert.equal(soddisfaRequisitiMulticlasse('paladin', car), false); // serve anche CAR
});

test('riposi', () => {
  const p = {
    identita: { classi: [{ slug: 'fighter', livello: 4 }] },
    attributi: { hpMax: 36, hpAttuali: 10, hpTemporanei: 5, dadiVitaSpesi: 3 },
    slotIncantesimo: { 1: { slotMax: 2, slotUsati: 2 } },
    slotPatto: { livello: 1, slotMax: 1, slotUsati: 1 },
    tsMorte: { successi: 1, fallimenti: 1 },
  };
  const lungo = applicaRiposoLungo(p);
  assert.equal(lungo.attributi.hpAttuali, 36);
  assert.equal(lungo.attributi.dadiVitaSpesi, 1); // recupera metà di 4
  assert.equal(lungo.slotIncantesimo[1].slotUsati, 0);
  const breve = applicaRiposoBreve(p, 2, 14);
  assert.equal(breve.attributi.hpAttuali, 24);
  assert.equal(breve.attributi.dadiVitaSpesi, 5);
  assert.equal(breve.slotPatto.slotUsati, 0);
});

test('dadi vita misti e ingombro', () => {
  assert.deepEqual(dadiVitaTotali([{ slug: 'fighter', livello: 3 }, { slug: 'wizard', livello: 2 }]), { 10: 3, 6: 2 });
  const peso = pesoTotaleKg({ oggetti: [{ pesoKg: 2, quantita: 3 }], monete: { MO: 50 } });
  assert.ok(Math.abs(peso - 6.4536) < 0.001);
});

test('slot: meno spende, più aggiunge anche oltre il cap, riposo lungo azzera extra', () => {
  let slot = { slotMax: 2, slotUsati: 0 };
  slot = variaSlotDisponibili(slot, -1); // meno = spendi
  assert.equal(slotDisponibili(slot), 1);
  slot = variaSlotDisponibili(slot, 1); // più = aggiungi
  slot = variaSlotDisponibili(slot, 1); // oltre il cap (punti stregoneria)
  assert.equal(slotDisponibili(slot), 3);
  assert.equal(slot.slotUsati, -1);
  // il meno non scende sotto 0 disponibili
  let vuoto = { slotMax: 1, slotUsati: 1 };
  vuoto = variaSlotDisponibili(vuoto, -1);
  assert.equal(slotDisponibili(vuoto), 0);
  // riposo lungo riporta al massimo normale, extra rimossi (anche Patto)
  const p = {
    identita: { classi: [{ slug: 'sorcerer', livello: 3 }] },
    attributi: { hpMax: 20, hpAttuali: 5, hpTemporanei: 0, dadiVitaSpesi: 0 },
    slotIncantesimo: { 1: slot },
    slotPatto: { livello: 2, slotMax: 2, slotUsati: -1 },
    tsMorte: { successi: 0, fallimenti: 0 },
  };
  const lungo = applicaRiposoLungo(p);
  assert.equal(lungo.slotIncantesimo[1].slotUsati, 0);
  assert.equal(slotDisponibili(lungo.slotIncantesimo[1]), 2);
  assert.equal(lungo.slotPatto.slotUsati, 0);
});

test('upcast volontario: scelta libera slot superiore o Patto anche con slot base disponibili', () => {
  const p = {
    slotIncantesimo: {
      1: { slotMax: 4, slotUsati: 1 },   // 3 disponibili livello 1
      2: { slotMax: 3, slotUsati: 0 },
      3: { slotMax: 2, slotUsati: -1 },  // extra: 3 disponibili
      4: { slotMax: 1, slotUsati: 1 },   // esaurito: non proposto
    },
    slotPatto: { livello: 3, slotMax: 2, slotUsati: 0 },
  };
  const opzioni = opzioniSlotLancio(p, 1);
  assert.deepEqual(opzioni.map((o) => `${o.tipo}-${o.livello}`),
    ['slot-1', 'slot-2', 'slot-3', 'patto-3']);
  assert.equal(opzioni.find((o) => o.livello === 3 && o.tipo === 'slot').disponibili, 3);
  // consuma proprio lo slot superiore scelto, base intatti
  const patch = consumaSlotScelto(p, { tipo: 'slot', livello: 2 });
  assert.equal(patch.slotIncantesimo[2].slotUsati, 1);
  assert.equal(patch.slotIncantesimo[1].slotUsati, 1);
  // consuma il Patto
  const patchPatto = consumaSlotScelto(p, { tipo: 'patto', livello: 3 });
  assert.equal(patchPatto.slotPatto.slotUsati, 1);
  // incantesimo di livello 3: niente slot 1-2, Patto sì
  assert.deepEqual(opzioniSlotLancio(p, 3).map((o) => `${o.tipo}-${o.livello}`),
    ['slot-3', 'patto-3']);
  assert.deepEqual(opzioniSlotLancio(p, 0), []);
});
