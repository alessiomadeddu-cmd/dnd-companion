// Catalogo locale razze/sottorazze D&D quinta edizione originale (2014).
// Incrementi di caratteristica dalla razza (regole 2014), non dal background.
// L'orco è una razza extra dai supplementi 5e (FOR +2, COS +1), approvata da Alessio.

const b = (FOR = 0, DES = 0, COS = 0, INT = 0, SAG = 0, CAR = 0) => ({ FOR, DES, COS, INT, SAG, CAR });

export const RAZZE = [
  { slug: 'hill-dwarf', nome: 'Nano delle Colline', gruppo: 'Nano', bonus: b(0, 0, 2, 0, 1, 0), velocita: 7.5, taglia: 'Media', tratti: ['Scurovisione', 'Resistenza nanica (vantaggio vs veleno, resistenza ai danni da veleno)', 'Tenacia nanica (+1 PF per livello)'], lingue: ['Comune', 'Nanico'] },
  { slug: 'mountain-dwarf', nome: 'Nano della Montagna', gruppo: 'Nano', bonus: b(2, 0, 2, 0, 0, 0), velocita: 7.5, taglia: 'Media', tratti: ['Scurovisione', 'Resistenza nanica', 'Addestramento con armature leggere e medie'], lingue: ['Comune', 'Nanico'] },
  { slug: 'high-elf', nome: 'Elfo Alto', gruppo: 'Elfo', bonus: b(0, 2, 0, 1, 0, 0), velocita: 9, taglia: 'Media', tratti: ['Scurovisione', 'Sensi acuti (Percezione)', 'Ascendenza fatata', 'Trance', 'Un trucchetto da mago'], lingue: ['Comune', 'Elfico', '+1 a scelta'] },
  { slug: 'wood-elf', nome: 'Elfo dei Boschi', gruppo: 'Elfo', bonus: b(0, 2, 0, 0, 1, 0), velocita: 10.5, taglia: 'Media', tratti: ['Scurovisione', 'Sensi acuti (Percezione)', 'Ascendenza fatata', 'Trance', 'Maschera della natura'], lingue: ['Comune', 'Elfico'] },
  { slug: 'drow', nome: 'Elfo Oscuro (Drow)', gruppo: 'Elfo', bonus: b(0, 2, 0, 0, 0, 1), velocita: 9, taglia: 'Media', tratti: ['Scurovisione superiore (36 m)', 'Sensibilità alla luce solare', 'Magia drow (Luci danzanti, Fuoco fatuo, Oscurità)'], lingue: ['Comune', 'Elfico'] },
  { slug: 'lightfoot-halfling', nome: 'Halfling Piedelesto', gruppo: 'Halfling', bonus: b(0, 2, 0, 0, 0, 1), velocita: 7.5, taglia: 'Piccola', tratti: ['Fortunato', 'Coraggioso', 'Agilità halfling', 'Furtività naturale'], lingue: ['Comune', 'Halfling'] },
  { slug: 'stout-halfling', nome: 'Halfling Robusto', gruppo: 'Halfling', bonus: b(0, 2, 1, 0, 0, 0), velocita: 7.5, taglia: 'Piccola', tratti: ['Fortunato', 'Coraggioso', 'Agilità halfling', 'Resistenza dei robusti (veleno)'], lingue: ['Comune', 'Halfling'] },
  { slug: 'human', nome: 'Umano', gruppo: 'Umano', bonus: b(1, 1, 1, 1, 1, 1), velocita: 9, taglia: 'Media', tratti: ['+1 a tutte le caratteristiche'], lingue: ['Comune', '+1 a scelta'] },
  { slug: 'variant-human', nome: 'Umano Variante', gruppo: 'Umano', bonus: b(), scelte: { caratteristiche: 2, valore: 1, abilita: 1, talento: true }, velocita: 9, taglia: 'Media', tratti: ['+1 a due caratteristiche a scelta', 'Una abilità a scelta', 'Un talento a scelta'], lingue: ['Comune', '+1 a scelta'] },
  { slug: 'dragonborn', nome: 'Dragonide', gruppo: 'Dragonide', bonus: b(2, 0, 0, 0, 0, 1), velocita: 9, taglia: 'Media', tratti: ['Ascendenza draconica (arma a soffio e resistenza in base al colore)'], lingue: ['Comune', 'Draconico'] },
  { slug: 'forest-gnome', nome: 'Gnomo dei Boschi', gruppo: 'Gnomo', bonus: b(0, 1, 0, 2, 0, 0), velocita: 7.5, taglia: 'Piccola', tratti: ['Scurovisione', 'Astuzia gnomesca', 'Illusionista naturale', 'Parlare con piccole bestie'], lingue: ['Comune', 'Gnomesco'] },
  { slug: 'rock-gnome', nome: 'Gnomo delle Rocce', gruppo: 'Gnomo', bonus: b(0, 0, 1, 2, 0, 0), velocita: 7.5, taglia: 'Piccola', tratti: ['Scurovisione', 'Astuzia gnomesca', 'Conoscenza degli artefici', 'Armeggione'], lingue: ['Comune', 'Gnomesco'] },
  { slug: 'half-elf', nome: 'Mezzelfo', gruppo: 'Mezzelfo', bonus: b(0, 0, 0, 0, 0, 2), scelte: { caratteristiche: 2, valore: 1, escludi: ['CAR'], abilita: 2, talento: false }, velocita: 9, taglia: 'Media', tratti: ['Scurovisione', 'Ascendenza fatata', 'Versatilità nelle abilità (2 abilità a scelta)'], lingue: ['Comune', 'Elfico', '+1 a scelta'] },
  { slug: 'half-orc', nome: 'Mezzorco', gruppo: 'Mezzorco', bonus: b(2, 0, 1, 0, 0, 0), velocita: 9, taglia: 'Media', tratti: ['Scurovisione', 'Minaccioso (Intimidazione)', 'Resistenza implacabile', 'Attacchi selvaggi'], lingue: ['Comune', 'Orchesco'] },
  { slug: 'tiefling', nome: 'Tiefling', gruppo: 'Tiefling', bonus: b(0, 0, 0, 1, 0, 2), velocita: 9, taglia: 'Media', tratti: ['Scurovisione', 'Resistenza infernale (fuoco)', 'Eredità infernale (Taumaturgia, Intimorire infernale, Oscurità)'], lingue: ['Comune', 'Infernale'] },
  { slug: 'orc', nome: 'Orco (extra)', gruppo: 'Orco', bonus: b(2, 0, 1, 0, 0, 0), velocita: 9, taglia: 'Media', tratti: ['Scurovisione', 'Aggressivo', 'Minaccioso (Intimidazione)', 'Costituzione potente'], lingue: ['Comune', 'Orchesco'] },
];

const ALIAS = {
  lightfoot: 'lightfoot-halfling',
  stout: 'stout-halfling',
  'variant human': 'variant-human',
  humanvariant: 'variant-human',
  'half elf': 'half-elf',
  'half orc': 'half-orc',
};

/** Normalizza slug esterni (Open5e srd_/srd-2024_, underscore) allo slug locale. */
export const normalizzaSlugRazza = (slug) => {
  if (!slug) return '';
  let s = String(slug).toLowerCase().trim()
    .replace(/^(srd[-_]?2014[-_]?|srd[-_]?2024[-_]?|srd[-_]?|2024[-_]?)+/i, '')
    .replace(/_/g, '-');
  if (ALIAS[s]) s = ALIAS[s];
  return s;
};

export const getRazza = (slug) => RAZZE.find((r) => r.slug === normalizzaSlugRazza(slug)) || null;

export const getRazzeOptions = () => RAZZE.map((r) => ({ value: r.slug, label: r.nome, api_url: null }));

/**
 * Bonus razziali totali: fissi + scelte libere (umano variante, mezzelfo).
 * scelte = array di sigle caratteristica scelte (es. ['FOR','DES']).
 */
export const calcolaBonusRazziali = (slug, scelte = []) => {
  const razza = getRazza(slug);
  if (!razza) return null;
  const bonus = { ...razza.bonus };
  if (razza.scelte) {
    const valide = [...new Set(scelte)]
      .filter((c) => c in bonus && !(razza.scelte.escludi || []).includes(c))
      .slice(0, razza.scelte.caratteristiche);
    valide.forEach((c) => { bonus[c] += razza.scelte.valore; });
  }
  return bonus;
};

/** Applica i bonus razziali all'oggetto caratteristiche. Restituisce null se razza ignota/libera. */
export const applicaBonusRazziali = (caratteristiche, razzaSlug, scelte = []) => {
  const bonus = calcolaBonusRazziali(razzaSlug, scelte);
  if (!bonus) return null;
  const nuove = {};
  for (const [char, data] of Object.entries(caratteristiche)) {
    nuove[char] = { ...data, bonusRazziale: bonus[char] || 0 };
  }
  return nuove;
};

export const resettaBonusRazziali = (caratteristiche) => {
  const nuove = {};
  for (const [char, data] of Object.entries(caratteristiche)) {
    nuove[char] = { ...data, bonusRazziale: 0 };
  }
  return nuove;
};
