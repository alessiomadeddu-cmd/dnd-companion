import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const catalogo = JSON.parse(
  readFileSync(new URL('./spellsSrd.json', import.meta.url), 'utf8'),
);
const perSlug = new Map(catalogo.map((i) => [i.slug, i]));

test('catalogo incantesimi SRD italiano: 319 voci, slug unici', () => {
  assert.equal(catalogo.length, 319);
  assert.equal(perSlug.size, 319);
  const perLivello = {};
  for (const inc of catalogo) {
    perLivello[inc.livello] = (perLivello[inc.livello] ?? 0) + 1;
  }
  assert.deepEqual(perLivello, {
    0: 24, 1: 49, 2: 54, 3: 42, 4: 31, 5: 37, 6: 31, 7: 20, 8: 16, 9: 15,
  });
});

test('campi completi e coerenti in italiano', () => {
  const scuole = new Set(['Abiurazione', 'Evocazione', 'Divinazione',
    'Ammaliamento', 'Invocazione', 'Illusione', 'Necromanzia', 'Trasmutazione']);
  for (const inc of catalogo) {
    for (const campo of ['nome', 'nomeInglese', 'scuola', 'tempoLancio',
      'gittata', 'componenti', 'durata', 'descrizione']) {
      assert.ok(inc[campo], `${inc.slug}: campo ${campo} vuoto`);
    }
    assert.ok(scuole.has(inc.scuola), `${inc.slug}: scuola ${inc.scuola}`);
    assert.ok(inc.classi.length > 0, `${inc.slug}: nessuna classe`);
    assert.match(inc.componenti, /^(V|S|M)(, (V|S|M)( \(.+\))?)*$/,
      `${inc.slug}: componenti ${inc.componenti}`);
    assert.equal(inc.concentrazione, inc.durata.startsWith('Concentrazione'),
      `${inc.slug}: concentrazione incoerente con durata ${inc.durata}`);
    assert.ok(!/feet|Concentration|Instantaneous/.test(
      `${inc.gittata} ${inc.durata} ${inc.tempoLancio}`,
    ), `${inc.slug}: residuo inglese in tempo/gittata/durata`);
  }
  assert.equal(catalogo.filter((i) => i.livelliSuperiori).length, 101);
});

test('nomi campione e abbinamenti manuali', () => {
  const attesi = {
    'acid-splash': ['Fiotto acido', 'Acid Splash', 'Evocazione', '18 metri'],
    aid: ['Aiuto', 'Aid', 'Abiurazione', '9 metri'],
    alarm: ['Allarme', 'Alarm', 'Abiurazione', '9 metri'],
    bane: ['Anatema', 'Bane', 'Ammaliamento', '9 metri'],
    bless: ['Benedizione', 'Bless', 'Ammaliamento', '9 metri'],
    'hideous-laughter': ['Risata incontenibile', 'Hideous Laughter', 'Ammaliamento', '9 metri'],
    barkskin: ['Pelle coriacea', 'Barkskin', 'Trasmutazione', 'Contatto'],
    'enhance-ability': ['Caratteristica potenziata', 'Enhance Ability', 'Trasmutazione', 'Contatto'],
    'spider-climb': ['Movimenti del ragno', 'Spider Climb', 'Trasmutazione', 'Contatto'],
    'fire-bolt': ['Dardo di fuoco', 'Fire Bolt', 'Invocazione', '36 metri'],
    'eldritch-blast': ['Deflagrazione occulta', 'Eldritch Blast', 'Invocazione', '36 metri'],
    'sacred-flame': ['Fiamma sacra', 'Sacred Flame', 'Invocazione', '18 metri'],
    'ray-of-frost': ['Raggio di gelo', 'Ray of Frost', 'Invocazione', '18 metri'],
    'burning-hands': ['Mani brucianti', 'Burning Hands', 'Invocazione', 'Incantatore (cono di 4,5 metri)'],
    thunderwave: ['Onda tonante', 'Thunderwave', 'Invocazione', 'Incantatore (cubo con spigolo di 4,5 metri)'],
    'wall-of-force': ['Muro di forza', 'Wall of Force', 'Invocazione', '36 metri'],
    'wall-of-stone': ['Muro di pietra', 'Wall of Stone', 'Invocazione', '36 metri'],
    'mass-cure-wounds': ['Cura ferite di massa', 'Mass Cure Wounds', 'Invocazione', '18 metri'],
    'mass-heal': ['Guarigione di massa', 'Mass Heal', 'Invocazione', '18 metri'],
    revivify: ['Rinascita', 'Revivify', 'Necromanzia', 'Contatto'],
    'dominate-person': ['Dominare persone', 'Dominate Person', 'Ammaliamento', '18 metri'],
    heroism: ['Eroismo', 'Heroism', 'Ammaliamento', 'Contatto'],
  };
  for (const [slug, [nome, nomeInglese, scuola, gittata]] of Object.entries(attesi)) {
    const inc = perSlug.get(slug);
    assert.ok(inc, `manca ${slug}`);
    assert.equal(inc.nome, nome, slug);
    assert.equal(inc.nomeInglese, nomeInglese, slug);
    assert.equal(inc.scuola, scuola, slug);
    assert.equal(inc.gittata, gittata, slug);
  }
  assert.match(perSlug.get('acid-splash').descrizione, /bolla di acido/);
  assert.match(perSlug.get('acid-splash').livelliSuperiori, /5° livello \(2d6\)/);
  assert.match(perSlug.get('animate-objects').descrizione,
    /Statistiche degli oggetti animati\nTaglia PF CA Attacco For Des/);
});
