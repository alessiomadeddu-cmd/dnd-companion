// Mappa locale dei Background con le skill consigliate
// Ogni background ha 2 skill fisse (regole 2014 PHB)

export const BACKGROUNDS = {
  acolyte: {
    slug: 'acolyte',
    nome: 'Accolito',
    skill: ['intuizione', 'religione']
  },
  'guild-artisan': {
    slug: 'guild-artisan',
    nome: 'Artigiano di Gilde',
    skill: ['intuizione', 'persuasione']
  },
  charlatan: {
    slug: 'charlatan',
    nome: 'Ciarlatano',
    skill: ['inganno', 'furtivita']
  },
  criminal: {
    slug: 'criminal',
    nome: 'Criminale',
    skill: ['furtivita', 'inganno']
  },
  'folk-hero': {
    slug: 'folk-hero',
    nome: 'Eroe del Popolo',
    skill: ['addestrareAnimali', 'sopravvivenza']
  },
  hermit: {
    slug: 'hermit',
    nome: 'Eremita',
    skill: ['medicina', 'religione']
  },
  noble: {
    slug: 'noble',
    nome: 'Nobile',
    skill: ['storia', 'persuasione']
  },
  urchin: {
    slug: 'urchin',
    nome: 'Orfano',
    skill: ['furtivita', 'rapiditaDiMano']
  },
  sage: {
    slug: 'sage',
    nome: 'Saggio',
    skill: ['arcanismo', 'storia']
  },
  soldier: {
    slug: 'soldier',
    nome: 'Soldato',
    skill: ['atletica', 'intimidazione']
  },
  entertainer: {
    slug: 'entertainer',
    nome: 'Intrattenitore',
    skill: ['acrobazia', 'intrattenere']
  },
  outlander: {
    slug: 'outlander',
    nome: 'Forestiero',
    skill: ['atletica', 'sopravvivenza']
  },
  sailor: {
    slug: 'sailor',
    nome: 'Marinaio',
    skill: ['atletica', 'percezione']
  }
};


// Strumento, lingue e privilegio per background (regole 2014, sintesi)
const DETTAGLI = {
  acolyte: { strumento: '', lingue: 2, privilegio: 'Rifugio dei fedeli' },
  'guild-artisan': { strumento: 'Strumenti da artigiano (uno a scelta)', lingue: 1, privilegio: 'Membro di gilda' },
  charlatan: { strumento: 'Kit da camuffamento, kit da falsario', lingue: 0, privilegio: 'Falsa identità' },
  criminal: { strumento: 'Un set da gioco, attrezzi da scasso', lingue: 0, privilegio: 'Contatto criminale' },
  'folk-hero': { strumento: 'Strumenti da artigiano (uno a scelta), veicoli terrestri', lingue: 0, privilegio: 'Ospitalità rustica' },
  hermit: { strumento: 'Kit da erborista', lingue: 1, privilegio: 'Scoperta' },
  noble: { strumento: 'Un set da gioco', lingue: 1, privilegio: 'Posizione privilegiata' },
  urchin: { strumento: 'Kit da camuffamento, attrezzi da scasso', lingue: 0, privilegio: 'Segreti della città' },
  sage: { strumento: '', lingue: 2, privilegio: 'Ricercatore' },
  soldier: { strumento: 'Un set da gioco, veicoli terrestri', lingue: 0, privilegio: 'Grado militare' },
  entertainer: { strumento: 'Kit da camuffamento, uno strumento musicale', lingue: 0, privilegio: 'Beniamino del pubblico' },
  outlander: { strumento: 'Uno strumento musicale', lingue: 1, privilegio: 'Viandante' },
  sailor: { strumento: 'Strumenti da navigatore, veicoli acquatici', lingue: 0, privilegio: 'Passaggio via nave' },
};
for (const [slug, d] of Object.entries(DETTAGLI)) {
  if (BACKGROUNDS[slug]) Object.assign(BACKGROUNDS[slug], d);
}
export const getBackground = (slug) => BACKGROUNDS[slug] || null;

/**
 * Restituisce l'array dei background in formato { value, label } per AutocompleteSelect
 */
export const getBackgroundsOptions = () => {
  return Object.values(BACKGROUNDS)
    .map(b => ({
      value: b.slug,
      label: b.nome,
      api_url: null
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'it'));
};

/**
 * Restituisce le skill consigliate per un background specifico
 * @param {string} backgroundSlug - slug del background
 * @returns {Array} array di skill slug
 */
export const getSkillForBackground = (backgroundSlug) => {
  const bg = BACKGROUNDS[backgroundSlug];
  return bg ? bg.skill : [];
};