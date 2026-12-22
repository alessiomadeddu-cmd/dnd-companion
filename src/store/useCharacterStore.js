import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// ID univoco senza crypto.randomUUID (richiede HTTPS, fallisce su reti locali HTTP)
export const generaIdUnivoco = () =>
  Date.now().toString(36) + Math.random().toString(36).substr(2, 9);

const caratteristicheVuote = () => Object.fromEntries(
  ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'].map((c) => [c, {
    punteggioBase: 10, bonusRazziale: 0, bonusMagico: 0, competenzaTS: false, maestriaTS: false,
  }]),
);

export const creaPersonaggioVuoto = (nome) => {
  const oggi = new Date().toISOString();
  return {
    id: generaIdUnivoco(),
    nome: nome || 'Nuovo Personaggio',
    dataCreazione: oggi,
    dataUltimaModifica: oggi,
    versioneModello: '2.0.0',
    identita: {
      razza: '', razzaSlug: '', classe: '', classeSlug: '', sottoclasse: '', sottoclasseSlug: '',
      livello: 1, background: '', backgroundSlug: '', allineamento: '', xp: 0,
      classi: [], talenti: [],
      scelteRazziali: { caratteristiche: [], abilita: [], talento: '' },
    },
    attributi: {
      hpMax: 10, hpAttuali: 10, hpTemporanei: 0,
      ca: 10, caBonus: 0, caManuale: null, velocita: 9, iniziativa: 0, bonusCompetenza: 2,
      puntiIspirazione: 0, dadiVitaSpesi: 0,
    },
    caratteristiche: caratteristicheVuote(),
    skill: {
      acrobazia: 0, addestrareAnimali: 0, arcanismo: 0, atletica: 0,
      furtivita: 0, inganno: 0, indagine: 0, intimidazione: 0,
      intuizione: 0, intrattenere: 0, storia: 0, medicina: 0,
      natura: 0, percezione: 0, persuasione: 0, rapiditaDiMano: 0,
      religione: 0, sopravvivenza: 0,
    },
    condizioni: {
      accecato: false, affascinato: false, avvelenato: false, deafened: false,
      esautorato: false, invisibile: false, inabile: false, paralizzato: false,
      pietrificato: false, prono: false, stordito: false, trattenuto: false,
    },
    tsMorte: { successi: 0, fallimenti: 0 },
    slotIncantesimo: Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [i + 1, { slotMax: 0, slotUsati: 0 }]),
    ),
    slotPatto: { livello: 0, slotMax: 0, slotUsati: 0 },
    incantesimi: [],
    azioni: [],
    risorse: [],
    equipaggiamento: {
      monete: { MO: 0, MA: 0, MR: 0, MP: 0, PR: 0 },
      oggetti: [],
    },
    roleplay: { trattiPersonalita: '', ideali: '', legami: '', difetti: '', noteLibere: '' },
    proficienze: { linguaggi: [], strumenti: [], armature: [], armi: [] },
  };
};

const oggettoDa = (o) => (typeof o === 'string'
  ? { id: generaIdUnivoco(), slug: '', nome: o, quantita: 1, pesoKg: 0, costoMo: 0, tipo: 'oggetto', equipaggiato: false, note: '' }
  : {
    id: o.id || generaIdUnivoco(), slug: o.slug || '', nome: o.nome || 'Oggetto',
    quantita: o.quantita ?? 1, pesoKg: o.pesoKg ?? 0, costoMo: o.costoMo ?? 0,
    tipo: o.tipo || 'oggetto', equipaggiato: !!o.equipaggiato, note: o.note || '',
  });

const incantesimoDa = (i) => (typeof i === 'string'
  ? { id: generaIdUnivoco(), slug: '', nome: i, nomeInglese: '', livello: 0, scuola: '', tempoLancio: '', gittata: '', componenti: '', durata: '', concentrazione: false, rituale: false, descrizione: '', livelliSuperiori: '', preparato: true }
  : { id: i.id || generaIdUnivoco(), preparato: i.preparato !== false, ...i });

/** Migrazione modello 1.x -> 2.0: completa i campi mancanti senza perdere dati. */
export const migraPersonaggio = (p) => {
  if (!p || typeof p !== 'object') return null;
  const base = creaPersonaggioVuoto(p.nome);
  const identita = { ...base.identita, ...(p.identita || {}) };
  if (!Array.isArray(identita.classi) || identita.classi.length === 0) {
    identita.classi = identita.classeSlug
      ? [{
        slug: identita.classeSlug, nome: identita.classe || identita.classeSlug,
        livello: identita.livello || 1,
        sottoclasse: identita.sottoclasse || '', sottoclasseSlug: identita.sottoclasseSlug || '',
      }]
      : [];
  }
  identita.livello = identita.classi.reduce((t, c) => t + (c.livello || 0), 0) || identita.livello || 1;
  const caratteristiche = caratteristicheVuote();
  for (const c of Object.keys(caratteristiche)) {
    caratteristiche[c] = { ...caratteristiche[c], ...(p.caratteristiche?.[c] || {}) };
  }
  const slotIncantesimo = { ...base.slotIncantesimo };
  for (let i = 1; i <= 9; i++) {
    if (p.slotIncantesimo?.[i]) slotIncantesimo[i] = { ...slotIncantesimo[i], ...p.slotIncantesimo[i] };
  }
  return {
    ...base, ...p,
    id: p.id || base.id,
    versioneModello: '2.0.0',
    identita,
    attributi: { ...base.attributi, ...(p.attributi || {}) },
    caratteristiche,
    skill: { ...base.skill, ...(p.skill || {}) },
    condizioni: { ...base.condizioni, ...(p.condizioni || {}) },
    tsMorte: { ...base.tsMorte, ...(p.tsMorte || {}) },
    slotIncantesimo,
    slotPatto: { ...base.slotPatto, ...(p.slotPatto || {}) },
    incantesimi: Array.isArray(p.incantesimi) ? p.incantesimi.map(incantesimoDa) : [],
    azioni: Array.isArray(p.azioni) ? p.azioni : [],
    risorse: Array.isArray(p.risorse) ? p.risorse : [],
    equipaggiamento: {
      monete: { ...base.equipaggiamento.monete, ...(p.equipaggiamento?.monete || {}) },
      oggetti: Array.isArray(p.equipaggiamento?.oggetti)
        ? p.equipaggiamento.oggetti.map(oggettoDa) : [],
    },
    roleplay: { ...base.roleplay, ...(p.roleplay || {}) },
    proficienze: { ...base.proficienze, ...(p.proficienze || {}) },
  };
};

export const useCharacterStore = create(
  persist(
    (set, get) => ({
      personaggi: [],
      personaggioAttivoId: null,

      aggiungiPersonaggio: (nome) => {
        const nuovo = creaPersonaggioVuoto(nome);
        set((s) => ({ personaggi: [...s.personaggi, nuovo], personaggioAttivoId: nuovo.id }));
        return nuovo.id;
      },

      aggiungiPersonaggioCompleto: (personaggio) => {
        const migrato = migraPersonaggio(personaggio);
        set((s) => ({ personaggi: [...s.personaggi, migrato], personaggioAttivoId: migrato.id }));
        return migrato.id;
      },

      aggiornaPersonaggio: (id, datiAggiornati) => {
        set((s) => ({
          personaggi: s.personaggi.map((p) => (p.id === id
            ? { ...p, ...datiAggiornati, dataUltimaModifica: new Date().toISOString() }
            : p)),
        }));
      },

      eliminaPersonaggio: (id) => {
        set((s) => {
          const nuovi = s.personaggi.filter((p) => p.id !== id);
          return {
            personaggi: nuovi,
            personaggioAttivoId: s.personaggioAttivoId === id
              ? (nuovi[0]?.id ?? null) : s.personaggioAttivoId,
          };
        });
      },

      impostaPersonaggioAttivo: (id) => set({ personaggioAttivoId: id }),

      esportaPersonaggi: () => JSON.stringify({
        app: 'dnd-companion', versione: '2.0.0',
        esportatoIl: new Date().toISOString(), personaggi: get().personaggi,
      }, null, 2),

      /** Importa da JSON (array o contenitore esportato). Ritorna il numero importato o false. */
      importaPersonaggi: (jsonString, { sostituisci = false } = {}) => {
        try {
          const dati = JSON.parse(jsonString);
          const lista = Array.isArray(dati) ? dati : dati?.personaggi;
          if (!Array.isArray(lista)) return false;
          const migrati = lista.map(migraPersonaggio).filter(Boolean);
          if (migrati.length === 0) return false;
          set((s) => {
            const esistenti = sostituisci ? [] : s.personaggi;
            const idEsistenti = new Set(esistenti.map((p) => p.id));
            const pronti = migrati.map((p) => (idEsistenti.has(p.id)
              ? { ...p, id: generaIdUnivoco() } : p));
            return {
              personaggi: [...esistenti, ...pronti],
              personaggioAttivoId: pronti[0].id,
            };
          });
          return migrati.length;
        } catch (e) {
          console.error("Errore nell'importazione del JSON:", e);
          return false;
        }
      },

      getPersonaggioAttivo: () => {
        const s = get();
        return s.personaggi.find((p) => p.id === s.personaggioAttivoId) || null;
      },
    }),
    {
      name: 'dnd-companion-storage',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (stato) => ({
        ...stato,
        personaggi: (stato?.personaggi || []).map(migraPersonaggio).filter(Boolean),
      }),
    },
  ),
);
