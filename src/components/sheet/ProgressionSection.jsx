import { useState } from 'react';
import { useCharacterStore } from '../../store/useCharacterStore';
import { CLASSI, getSottoclassiForClasse, getLivelloSottoclasse } from '../../utils/classes';
import {
  CARATTERISTICHE, dettagliClasse, valoreFissoDadoVita, guadagnoPfLivello,
  aggiornamentiDaClassi, livelloTotale, soddisfaRequisitiMulticlasse,
  dadiVitaTotali, applicaRiposoLungo, applicaRiposoBreve, XP_PER_LIVELLO, formattaBonus,
} from '../../utils/rules';
import { calcolaModificatore, calcolaPunteggioTotale, calcolaBonusCompetenza } from '../../utils/calculations';
import { Sezione, Modale, Chip, CampoNumero } from '../ui/comuni';

export default function ProgressionSection({ personaggioId }) {
  const aggiornaPersonaggio = useCharacterStore((s) => s.aggiornaPersonaggio);
  const personaggio = useCharacterStore((s) => s.personaggi.find((p) => p.id === personaggioId));
  const [modale, setModale] = useState(null); // 'livello' | 'breve' | 'lungo'
  const [messaggio, setMessaggio] = useState('');
  const [scelta, setScelta] = useState({
    classeSlug: '', sottoclasseSlug: '', modoPf: 'fisso', tiroPf: '',
    asiModo: 'caratteristiche', asi: [], talento: '',
  });
  const [riposo, setRiposo] = useState({ dadiSpesi: 0, pfRecuperati: 0 });

  if (!personaggio) return null;
  const classi = personaggio.identita.classi || [];
  const totale = livelloTotale(classi) || personaggio.identita.livello || 1;
  const dadi = dadiVitaTotali(classi);
  const dadiDisponibili = Math.max(0, totale - (personaggio.attributi.dadiVitaSpesi || 0));
  const modCos = calcolaModificatore(calcolaPunteggioTotale(personaggio.caratteristiche.COS));

  const apriLivello = () => {
    setScelta({
      classeSlug: classi[0]?.slug || 'fighter', sottoclasseSlug: '',
      modoPf: 'fisso', tiroPf: '', asiModo: 'caratteristiche', asi: [], talento: '',
    });
    setModale('livello');
  };

  const classeScelta = classi.find((c) => c.slug === scelta.classeSlug);
  const nuovoLivelloClasse = (classeScelta?.livello || 0) + 1;
  const dettagli = dettagliClasse(scelta.classeSlug);
  const dadoVita = dettagli?.dadoVita || 8;
  const guadagnoPf = guadagnoPfLivello(
    scelta.modoPf === 'fisso' ? valoreFissoDadoVita(dadoVita) : (Number(scelta.tiroPf) || 0), modCos,
  ) + (personaggio.identita.razzaSlug === 'hill-dwarf' ? 1 : 0);
  const livelloAsi = dettagli?.livelliASI.includes(nuovoLivelloClasse);
  const serveSottoclasse = scelta.classeSlug && !classeScelta?.sottoclasseSlug
    && nuovoLivelloClasse >= getLivelloSottoclasse(scelta.classeSlug);
  const requisitiOk = !scelta.classeSlug || classeScelta
    || soddisfaRequisitiMulticlasse(scelta.classeSlug, personaggio.caratteristiche)
    && classi.every((c) => soddisfaRequisitiMulticlasse(c.slug, personaggio.caratteristiche));

  const confermaLivello = () => {
    const nomeClasse = CLASSI[scelta.classeSlug]?.nome || scelta.classeSlug;
    const sottoclasse = getSottoclassiForClasse(scelta.classeSlug)
      .find((s) => s.value === scelta.sottoclasseSlug);
    const nuoveClassi = classeScelta
      ? classi.map((c) => (c.slug === scelta.classeSlug
        ? {
          ...c, livello: nuovoLivelloClasse,
          sottoclasse: sottoclasse?.label || c.sottoclasse || '',
          sottoclasseSlug: scelta.sottoclasseSlug || c.sottoclasseSlug || '',
        }
        : c))
      : [...classi, {
        slug: scelta.classeSlug, nome: nomeClasse, livello: 1,
        sottoclasse: sottoclasse?.label || '', sottoclasseSlug: scelta.sottoclasseSlug || '',
      }];
    const aggiornamenti = aggiornamentiDaClassi(personaggio, nuoveClassi);
    // Incrementi caratteristica / talento
    let caratteristiche = personaggio.caratteristiche;
    let talenti = personaggio.identita.talenti || [];
    if (livelloAsi && scelta.asiModo === 'caratteristiche' && scelta.asi.length) {
      caratteristiche = { ...caratteristiche };
      for (const c of scelta.asi) {
        const totaleCar = calcolaPunteggioTotale(caratteristiche[c]);
        if (totaleCar < 20) {
          caratteristiche[c] = { ...caratteristiche[c], punteggioBase: caratteristiche[c].punteggioBase + 1 };
        }
      }
    }
    if (livelloAsi && scelta.asiModo === 'talento' && scelta.talento.trim()) {
      talenti = [...talenti, scelta.talento.trim()];
    }
    aggiornaPersonaggio(personaggioId, {
      ...aggiornamenti,
      identita: { ...aggiornamenti.identita, talenti },
      caratteristiche,
      attributi: {
        ...aggiornamenti.attributi,
        hpMax: personaggio.attributi.hpMax + guadagnoPf,
        hpAttuali: personaggio.attributi.hpAttuali + guadagnoPf,
      },
    });
    setModale(null);
    setMessaggio(`Livello ${totale + 1} raggiunto (${nomeClasse} ${nuovoLivelloClasse}): +${guadagnoPf} PF, slot e bonus aggiornati. Ricorda i nuovi privilegi di classe dal manuale.`);
  };

  return (
    <Sezione titolo="Progressione e Riposi">
      <div className="text-sm text-gray-300 space-y-1 mb-3">
        <p>
          {classi.length
            ? classi.map((c) => `${c.nome} ${c.livello}${c.sottoclasse ? ` (${c.sottoclasse})` : ''}`).join(' / ')
            : 'Nessuna classe impostata'}
          {' '}• Livello totale {totale} • Bonus competenza {formattaBonus(calcolaBonusCompetenza(totale))}
        </p>
        <p>
          Dadi vita: {Object.entries(dadi).map(([d, n]) => `${n}d${d}`).join(', ') || '—'}
          {' '}• disponibili {dadiDisponibili}/{totale}
        </p>
        <p>
          XP {personaggio.identita.xp || 0}
          {totale < 20 && ` • prossimo livello a ${XP_PER_LIVELLO[totale + 1]} XP`}
        </p>
        {(personaggio.identita.talenti || []).length > 0 && (
          <p>Talenti: {personaggio.identita.talenti.join(', ')}</p>
        )}
      </div>
      {messaggio && <p className="text-sm text-fantasy-gold mb-3">{messaggio}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="fantasy-btn" disabled={totale >= 20} onClick={apriLivello}>Passaggio di livello</button>
        <button className="fantasy-btn bg-fantasy-700 text-gray-100" onClick={() => { setRiposo({ dadiSpesi: 0, pfRecuperati: 0 }); setModale('breve'); }}>Riposo breve</button>
        <button className="fantasy-btn bg-fantasy-700 text-gray-100" onClick={() => setModale('lungo')}>Riposo lungo</button>
      </div>

      {modale === 'livello' && (
        <Modale titolo={`Passaggio al livello ${totale + 1}`} onChiudi={() => setModale(null)}>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-300 mb-2">In quale classe sali di livello?</p>
              <div className="flex flex-wrap gap-2">
                {Object.values(CLASSI).map((c) => (
                  <Chip key={c.slug} attivo={scelta.classeSlug === c.slug}
                    onClick={() => setScelta({ ...scelta, classeSlug: c.slug, sottoclasseSlug: '', asi: [] })}>
                    {c.nome}{classi.find((x) => x.slug === c.slug) ? ` ${classi.find((x) => x.slug === c.slug).livello}→${classi.find((x) => x.slug === c.slug).livello + 1}` : ' (nuova)'}
                  </Chip>
                ))}
              </div>
              {!classeScelta && !requisitiOk && (
                <p className="text-xs text-red-400 mt-2">Attenzione: requisiti di multiclasse non soddisfatti (serve 13 nelle caratteristiche richieste, per entrambe le classi). Puoi comunque procedere se il master lo consente.</p>
              )}
            </div>

            {serveSottoclasse && (
              <label className="block">
                <span className="block text-xs text-gray-400 uppercase mb-1">Sottoclasse (si sceglie ora)</span>
                <select value={scelta.sottoclasseSlug}
                  onChange={(e) => setScelta({ ...scelta, sottoclasseSlug: e.target.value })}
                  className="fantasy-input w-full">
                  <option value="">— da scegliere —</option>
                  {getSottoclassiForClasse(scelta.classeSlug).map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </label>
            )}

            <div>
              <p className="text-sm text-gray-300 mb-2">
                Punti ferita: tira <strong>1d{dadoVita}</strong> e aggiungi {formattaBonus(modCos)} (COS),
                oppure usa il valore fisso {valoreFissoDadoVita(dadoVita)} {formattaBonus(modCos)}.
              </p>
              <div className="flex gap-2 mb-2">
                <Chip attivo={scelta.modoPf === 'fisso'} onClick={() => setScelta({ ...scelta, modoPf: 'fisso' })}>
                  Valore fisso ({valoreFissoDadoVita(dadoVita)})
                </Chip>
                <Chip attivo={scelta.modoPf === 'tiro'} onClick={() => setScelta({ ...scelta, modoPf: 'tiro' })}>
                  Tiro d{dadoVita} al tavolo
                </Chip>
              </div>
              {scelta.modoPf === 'tiro' && (
                <CampoNumero label={`Risultato del d${dadoVita}`} valore={scelta.tiroPf} min={1} max={dadoVita}
                  onChange={(v) => setScelta({ ...scelta, tiroPf: v })} />
              )}
              <p className="text-sm text-gray-300 mt-2">Guadagno: <strong className="text-fantasy-gold">+{guadagnoPf} PF</strong> (minimo 1)</p>
            </div>

            {livelloAsi && (
              <div>
                <p className="text-sm text-gray-300 mb-2">Incremento di caratteristica: +2 a una, +1 a due, oppure un talento.</p>
                <div className="flex gap-2 mb-2">
                  <Chip attivo={scelta.asiModo === 'caratteristiche'} onClick={() => setScelta({ ...scelta, asiModo: 'caratteristiche' })}>Caratteristiche</Chip>
                  <Chip attivo={scelta.asiModo === 'talento'} onClick={() => setScelta({ ...scelta, asiModo: 'talento' })}>Talento</Chip>
                </div>
                {scelta.asiModo === 'caratteristiche' ? (
                  <div className="flex flex-wrap gap-2">
                    {CARATTERISTICHE.map((c) => {
                      const volte = scelta.asi.filter((x) => x === c).length;
                      return (
                        <Chip key={c} attivo={volte > 0} onClick={() => {
                          if (scelta.asi.length < 2) setScelta({ ...scelta, asi: [...scelta.asi, c] });
                          else setScelta({ ...scelta, asi: scelta.asi.filter((x) => x !== c) });
                        }}>{c}{volte ? ` +${volte}` : ''}</Chip>
                      );
                    })}
                    <span className="text-xs text-gray-500 self-center">Tocca due volte la stessa per +2. Massimo 20.</span>
                  </div>
                ) : (
                  <input value={scelta.talento} onChange={(e) => setScelta({ ...scelta, talento: e.target.value })}
                    className="fantasy-input w-full" placeholder="Nome del talento" />
                )}
              </div>
            )}

            <p className="text-xs text-gray-500">
              Slot incantesimo, bonus competenza e dadi vita si aggiornano da soli.
              Nuovi privilegi di classe/sottoclasse: annotali in Azioni o nelle note.
            </p>
            <button className="fantasy-btn w-full"
              disabled={scelta.modoPf === 'tiro' && !Number(scelta.tiroPf)}
              onClick={confermaLivello}>
              Conferma livello {totale + 1}
            </button>
          </div>
        </Modale>
      )}

      {modale === 'breve' && (
        <Modale titolo="Riposo breve" onChiudi={() => setModale(null)}>
          <div className="space-y-3">
            <p className="text-sm text-gray-300">
              Puoi spendere dadi vita ({Object.entries(dadi).map(([d, n]) => `${n}d${d}`).join(', ') || '—'},
              disponibili {dadiDisponibili}): tira i dadi al tavolo, aggiungi {formattaBonus(modCos)} per dado
              e inserisci il totale recuperato. Gli slot del Patto si ripristinano.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <CampoNumero label="Dadi vita spesi" valore={riposo.dadiSpesi} min={0} max={dadiDisponibili}
                onChange={(v) => setRiposo({ ...riposo, dadiSpesi: v })} />
              <CampoNumero label="PF recuperati (totale tiri + COS)" valore={riposo.pfRecuperati} min={0}
                onChange={(v) => setRiposo({ ...riposo, pfRecuperati: v })} />
            </div>
            <button className="fantasy-btn w-full" onClick={() => {
              aggiornaPersonaggio(personaggioId, applicaRiposoBreve(
                personaggio, Math.min(dadiDisponibili, Number(riposo.dadiSpesi) || 0),
                Number(riposo.pfRecuperati) || 0,
              ));
              setModale(null);
              setMessaggio('Riposo breve completato: slot del Patto ripristinati.');
            }}>Completa riposo breve</button>
          </div>
        </Modale>
      )}

      {modale === 'lungo' && (
        <Modale titolo="Riposo lungo" onChiudi={() => setModale(null)}>
          <div className="space-y-3">
            <p className="text-sm text-gray-300">
              PF al massimo, slot incantesimo e del Patto ripristinati, PF temporanei azzerati,
              recuperi {Math.max(1, Math.floor(totale / 2))} dadi vita spesi (metà del totale).
            </p>
            <button className="fantasy-btn w-full" onClick={() => {
              aggiornaPersonaggio(personaggioId, applicaRiposoLungo(personaggio));
              setModale(null);
              setMessaggio('Riposo lungo completato: tutto ripristinato.');
            }}>Completa riposo lungo</button>
          </div>
        </Modale>
      )}
    </Sezione>
  );
}
