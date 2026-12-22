import { useEffect, useMemo, useState } from 'react';
import { useCharacterStore, generaIdUnivoco } from '../../store/useCharacterStore';
import { cdIncantesimi, bonusAttaccoIncantesimi, caratteristicaIncantesimi, formattaBonus, opzioniSlotLancio, consumaSlotScelto } from '../../utils/rules';
import { Sezione, Modale, Chip } from '../ui/comuni';

const normalizzaRicerca = (testo) => String(testo || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SpellsSection({ personaggioId }) {
  const aggiornaPersonaggio = useCharacterStore((s) => s.aggiornaPersonaggio);
  const personaggio = useCharacterStore((s) => s.personaggi.find((p) => p.id === personaggioId));
  const [ricerca, setRicerca] = useState('');
  const [soloClasse, setSoloClasse] = useState(true);
  const [dettaglio, setDettaglio] = useState(null);
  const [formLibero, setFormLibero] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [lancio, setLancio] = useState(null); // incantesimo in attesa di scelta slot
  const [catalogo, setCatalogo] = useState([]);
  const haIncantesimiDaAggiornare = (personaggio?.incantesimi || [])
    .some((i) => i.slug && !i.nomeInglese);
  useEffect(() => {
    if ((ricerca.trim().length >= 2 || haIncantesimiDaAggiornare) && catalogo.length === 0) {
      import('../../data/spellsSrd.json').then((m) => setCatalogo(m.default));
    }
  }, [ricerca, catalogo.length, haIncantesimiDaAggiornare]);

  // Schede salvate col catalogo inglese: aggiorna i testi in italiano
  // per slug, conservando id e stato preparato.
  useEffect(() => {
    if (!personaggio || catalogo.length === 0) return;
    const perSlug = new Map(catalogo.map((i) => [i.slug, i]));
    const attuali = personaggio.incantesimi || [];
    let cambiato = false;
    const aggiornati = attuali.map((i) => {
      const daCatalogo = i.slug ? perSlug.get(i.slug) : null;
      if (!daCatalogo || i.nomeInglese) return i;
      cambiato = true;
      return { ...daCatalogo, id: i.id, preparato: i.preparato };
    });
    if (cambiato) aggiornaPersonaggio(personaggioId, { incantesimi: aggiornati });
  }, [catalogo, personaggio, personaggioId, aggiornaPersonaggio]);

  const classiSlug = useMemo(
    () => (personaggio?.identita.classi || []).map((c) => c.slug), [personaggio],
  );
  const risultati = useMemo(() => {
    const q = normalizzaRicerca(ricerca.trim());
    if (q.length < 2) return [];
    return catalogo
      .filter((i) => normalizzaRicerca(i.nome).includes(q)
        || normalizzaRicerca(i.nomeInglese).includes(q))
      .filter((i) => !soloClasse || i.classi.some((c) => classiSlug.includes(c)))
      .slice(0, 30);
  }, [ricerca, soloClasse, classiSlug, catalogo]);

  if (!personaggio) return null;
  const incantesimi = personaggio.incantesimi || [];
  const cd = cdIncantesimi(personaggio);
  const bonusAttacco = bonusAttaccoIncantesimi(personaggio);
  const car = caratteristicaIncantesimi(personaggio.identita.classi || []);

  const salva = (nuovi) => aggiornaPersonaggio(personaggioId, { incantesimi: nuovi });

  const aggiungiDaCatalogo = (inc) => {
    if (incantesimi.some((i) => i.slug === inc.slug)) { setMessaggio('Già in lista.'); return; }
    salva([...incantesimi, { ...inc, id: generaIdUnivoco(), preparato: true }]);
    setMessaggio(`${inc.nome} aggiunto.`);
  };

  const lancia = (inc) => {
    if (inc.livello === 0) { setMessaggio(`${inc.nome}: trucchetto, nessuno slot consumato.`); return; }
    if (opzioniSlotLancio(personaggio, inc.livello).length === 0) {
      setMessaggio('Nessuno slot disponibile per questo incantesimo.');
      return;
    }
    // Scelta libera dello slot: upcast volontario anche con slot base liberi
    setLancio(inc);
  };

  const confermaLancio = (scelta) => {
    aggiornaPersonaggio(personaggioId, consumaSlotScelto(personaggio, scelta));
    setMessaggio(scelta.tipo === 'patto'
      ? `${lancio.nome} lanciato con slot del Patto (livello ${scelta.livello}).`
      : `${lancio.nome} lanciato con slot di livello ${scelta.livello}${scelta.livello > lancio.livello ? ' (potenziato)' : ''}.`);
    setLancio(null);
  };

  const perLivello = {};
  for (const inc of incantesimi) (perLivello[inc.livello] ||= []).push(inc);

  return (
    <Sezione titolo="Incantesimi">
      {cd != null && (
        <p className="text-sm text-gray-300 mb-3">
          Caratteristica {car} • CD salvezza <strong className="text-fantasy-gold">{cd}</strong>
          {' '}• Bonus attacco <strong className="text-fantasy-gold">{formattaBonus(bonusAttacco)}</strong>
        </p>
      )}
      {messaggio && <p className="text-sm text-fantasy-gold mb-3">{messaggio}</p>}

      {Object.keys(perLivello).sort((a, b) => a - b).map((liv) => (
        <div key={liv} className="mb-3">
          <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-2">
            {Number(liv) === 0 ? 'Trucchetti' : `Livello ${liv}`}
            {Number(liv) > 0 && personaggio.slotIncantesimo[liv]?.slotMax > 0
              && ` — slot ${personaggio.slotIncantesimo[liv].slotMax - personaggio.slotIncantesimo[liv].slotUsati}/${personaggio.slotIncantesimo[liv].slotMax}`}
          </h3>
          <div className="space-y-2">
            {perLivello[liv].map((inc) => (
              <div key={inc.id} className="bg-fantasy-900 border border-fantasy-700 rounded p-2 flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs text-gray-400" title="Preparato">
                  <input type="checkbox" checked={!!inc.preparato}
                    onChange={(e) => salva(incantesimi.map((i) => (i.id === inc.id ? { ...i, preparato: e.target.checked } : i)))} />
                  Prep.
                </label>
                <button className="flex-1 text-left min-w-0" onClick={() => setDettaglio(inc)}>
                  <span className={`block truncate ${inc.preparato ? 'text-gray-100' : 'text-gray-500'}`}>{inc.nome}</span>
                  <span className="block text-xs text-gray-500 truncate">
                    {inc.scuola} • {inc.tempoLancio} • {inc.gittata}
                    {inc.concentrazione ? ' • Concentrazione' : ''}{inc.rituale ? ' • Rituale' : ''}
                  </span>
                </button>
                <button onClick={() => lancia(inc)} className="fantasy-btn px-2 py-1 text-xs">Lancia</button>
                <button onClick={() => salva(incantesimi.filter((i) => i.id !== inc.id))}
                  className="text-gray-500 hover:text-red-400 px-1" aria-label={`Rimuovi ${inc.nome}`}>×</button>
              </div>
            ))}
          </div>
        </div>
      ))}
      {incantesimi.length === 0 && <p className="text-gray-500 text-sm mb-3">Nessun incantesimo in lista. Cercalo nel catalogo SRD o aggiungilo libero.</p>}

      <div className="border-t border-fantasy-700 pt-3 space-y-2">
        <input value={ricerca} onChange={(e) => setRicerca(e.target.value)}
          className="fantasy-input w-full" placeholder="Cerca nel catalogo SRD (italiano o inglese)…" />
        <label className="flex items-center gap-2 text-xs text-gray-400">
          <input type="checkbox" checked={soloClasse} onChange={(e) => setSoloClasse(e.target.checked)} />
          Solo incantesimi delle mie classi
        </label>
        {risultati.map((inc) => (
          <div key={inc.slug} className="flex items-center gap-2 bg-fantasy-900 border border-fantasy-700 rounded p-2">
            <button className="flex-1 text-left min-w-0" onClick={() => setDettaglio(inc)}>
              <span className="block truncate text-gray-100">{inc.nome}</span>
              <span className="block text-xs text-gray-500">
                {inc.livello === 0 ? 'Trucchetto' : `Livello ${inc.livello}`} • {inc.scuola}
              </span>
            </button>
            <button onClick={() => aggiungiDaCatalogo(inc)} className="fantasy-btn px-2 py-1 text-xs">Aggiungi</button>
          </div>
        ))}
        <button className="text-fantasy-gold text-sm underline"
          onClick={() => setFormLibero({ nome: '', livello: 1, scuola: '', descrizione: '' })}>
          + Incantesimo libero (homebrew)
        </button>
        <p className="text-[11px] text-gray-600">Catalogo: SRD 5.1 italiano (2014), Wizards of the Coast, CC-BY-4.0.</p>
      </div>

      {lancio && (
        <Modale titolo={`Lancia ${lancio.nome}`} onChiudi={() => setLancio(null)}>
          <div className="space-y-2">
            <p className="text-sm text-gray-300">
              Incantesimo di livello {lancio.livello}. Scegli quale slot consumare:
              puoi usare uno slot superiore anche se restano slot del livello base.
            </p>
            {opzioniSlotLancio(personaggio, lancio.livello).map((opzione) => (
              <button key={`${opzione.tipo}-${opzione.livello}`}
                onClick={() => confermaLancio(opzione)}
                className="fantasy-btn w-full text-left">
                {opzione.tipo === 'patto'
                  ? `Slot del Patto livello ${opzione.livello}`
                  : `Slot livello ${opzione.livello}${opzione.livello > lancio.livello ? ' (potenziato)' : ''}`}
                {' '}— disponibili {opzione.disponibili}/{opzione.slotMax}
              </button>
            ))}
          </div>
        </Modale>
      )}

      {dettaglio && (
        <Modale titolo={dettaglio.nome} onChiudi={() => setDettaglio(null)}>
          <div className="text-sm text-gray-300 space-y-2">
            <p>{dettaglio.livello === 0 ? 'Trucchetto' : `Livello ${dettaglio.livello}`} • {dettaglio.scuola}
              {dettaglio.nomeInglese ? ` • ${dettaglio.nomeInglese}` : ''}</p>
            <p>Tempo di lancio: {dettaglio.tempoLancio}<br />Gittata: {dettaglio.gittata}<br />
              Componenti: {dettaglio.componenti}<br />
              Durata: {dettaglio.durata}{dettaglio.concentrazione ? ' (concentrazione)' : ''}{dettaglio.rituale ? ' • Rituale' : ''}</p>
            <p className="whitespace-pre-wrap">{dettaglio.descrizione}</p>
            {dettaglio.livelliSuperiori && <p className="whitespace-pre-wrap"><strong>A livelli superiori:</strong> {dettaglio.livelliSuperiori}</p>}
          </div>
        </Modale>
      )}

      {formLibero && (
        <Modale titolo="Incantesimo libero" onChiudi={() => setFormLibero(null)}>
          <div className="space-y-3">
            <input value={formLibero.nome} onChange={(e) => setFormLibero({ ...formLibero, nome: e.target.value })}
              className="fantasy-input w-full" placeholder="Nome" />
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((liv) => (
                <Chip key={liv} attivo={formLibero.livello === liv}
                  onClick={() => setFormLibero({ ...formLibero, livello: liv })}>
                  {liv === 0 ? 'Trucchetto' : liv}
                </Chip>
              ))}
            </div>
            <textarea value={formLibero.descrizione} rows={4}
              onChange={(e) => setFormLibero({ ...formLibero, descrizione: e.target.value })}
              className="fantasy-input w-full" placeholder="Descrizione, tempo, gittata, durata…" />
            <button className="fantasy-btn w-full" disabled={!formLibero.nome.trim()}
              onClick={() => {
                salva([...incantesimi, {
                  id: generaIdUnivoco(), slug: '', nomeInglese: '', scuola: '', tempoLancio: '', gittata: '',
                  componenti: '', durata: '', concentrazione: false, rituale: false,
                  preparato: true, ...formLibero,
                }]);
                setFormLibero(null);
              }}>Aggiungi</button>
          </div>
        </Modale>
      )}
    </Sezione>
  );
}
