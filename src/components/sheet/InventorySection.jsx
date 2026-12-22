import { useMemo, useState } from 'react';
import { useCharacterStore, generaIdUnivoco } from '../../store/useCharacterStore';
import { ARMATURE, ARMI, OGGETTI_COMUNI } from '../../data/equipment';
import {
  pesoTotaleKg, capacitaTrasportoKg, calcolaCADaPersonaggio,
} from '../../utils/rules';
import { calcolaPunteggioTotale, calcolaModificatore, calcolaBonusCompetenza } from '../../utils/calculations';
import { Sezione, Modale, CampoNumero } from '../ui/comuni';

const MONETE = [['MO', "Oro"], ['MP', 'Platino'], ['MA', 'Argento'], ['MR', 'Rame'], ['PR', 'Electrum']];

export default function InventorySection({ personaggioId }) {
  const aggiornaPersonaggio = useCharacterStore((s) => s.aggiornaPersonaggio);
  const personaggio = useCharacterStore((s) => s.personaggi.find((p) => p.id === personaggioId));
  const [ricerca, setRicerca] = useState('');
  const [categoria, setCategoria] = useState('arma');
  const [formLibero, setFormLibero] = useState(null);

  const catalogo = useMemo(() => [
    ...ARMATURE.map((a) => ({ ...a, tipo: 'armatura', dettaglio: a.slug === 'scudo' ? 'CA +2' : `CA ${a.caBase}` })),
    ...ARMI.map((a) => ({ ...a, tipo: 'arma', dettaglio: `${a.danno} ${a.tipoDanno}` })),
    ...OGGETTI_COMUNI.map((o) => ({ ...o, tipo: 'oggetto', dettaglio: '' })),
  ], []);
  const risultati = useMemo(() => {
    const q = ricerca.trim().toLowerCase();
    return catalogo
      .filter((o) => categoria === 'tutti' || o.tipo === categoria)
      .filter((o) => q.length < 2 || o.nome.toLowerCase().includes(q))
      .slice(0, 30);
  }, [ricerca, catalogo, categoria]);

  if (!personaggio) return null;
  const { oggetti, monete } = personaggio.equipaggiamento;
  const peso = pesoTotaleKg(personaggio.equipaggiamento);
  const capacita = capacitaTrasportoKg(calcolaPunteggioTotale(personaggio.caratteristiche.FOR));
  const sovraccarico = peso > capacita;

  const salvaOggetti = (nuoviOggetti, extra = {}) => {
    const aggiornato = {
      ...personaggio, ...extra,
      equipaggiamento: { ...personaggio.equipaggiamento, oggetti: nuoviOggetti },
    };
    aggiornaPersonaggio(personaggioId, {
      equipaggiamento: aggiornato.equipaggiamento,
      attributi: { ...personaggio.attributi, ca: calcolaCADaPersonaggio(aggiornato) },
      ...(extra.azioni ? { azioni: extra.azioni } : {}),
    });
  };

  const aggiungi = (voce) => {
    const esistente = oggetti.find((o) => o.slug && o.slug === voce.slug && !o.equipaggiato);
    if (esistente) {
      salvaOggetti(oggetti.map((o) => (o.id === esistente.id ? { ...o, quantita: o.quantita + 1 } : o)));
    } else {
      salvaOggetti([...oggetti, {
        id: generaIdUnivoco(), slug: voce.slug || '', nome: voce.nome, quantita: 1,
        pesoKg: voce.pesoKg || 0, costoMo: voce.costoMo || 0, tipo: voce.tipo,
        equipaggiato: false, note: '',
        ...(voce.tipo === 'arma' ? {
          danno: voce.danno, tipoDanno: voce.tipoDanno,
          categoriaArma: voce.categoria, proprieta: voce.proprieta || [],
        } : {}),
      }]);
    }
    setRicerca('');
  };

  const toggleEquipaggiato = (oggetto) => {
    let nuovi = oggetti.map((o) => {
      if (o.id === oggetto.id) return { ...o, equipaggiato: !o.equipaggiato };
      // Una sola armatura indossata alla volta (scudo escluso)
      if (!oggetto.equipaggiato && oggetto.tipo === 'armatura' && oggetto.slug !== 'scudo'
        && o.tipo === 'armatura' && o.slug !== 'scudo') return { ...o, equipaggiato: false };
      return o;
    });
    let azioni = personaggio.azioni;
    if (oggetto.tipo === 'arma' && !oggetto.equipaggiato) {
      const armaCatalogo = ARMI.find((a) => a.slug === oggetto.slug);
      const arma = armaCatalogo || (oggetto.danno ? {
        nome: oggetto.nome, danno: oggetto.danno, tipoDanno: oggetto.tipoDanno || '',
        categoria: oggetto.categoriaArma || '', proprieta: oggetto.proprieta || [],
      } : null);
      if (arma && !azioni.some((a) => a.nomeArma === arma.nome)) {
        const modFor = calcolaModificatore(calcolaPunteggioTotale(personaggio.caratteristiche.FOR));
        const modDes = calcolaModificatore(calcolaPunteggioTotale(personaggio.caratteristiche.DES));
        const distanza = arma.categoria?.includes('distanza');
        const accurata = arma.proprieta?.some((x) => x.toLowerCase().includes('accurat'));
        const mod = distanza ? modDes : accurata ? Math.max(modFor, modDes) : modFor;
        azioni = [...azioni, {
          id: generaIdUnivoco(), nomeArma: arma.nome,
          bonusAttacco: mod + calcolaBonusCompetenza(personaggio.identita.livello),
          danno: `${arma.danno}${mod >= 0 ? '+' : ''}${mod}`,
          tipoDanno: arma.tipoDanno, gittata: '', proprieta: (arma.proprieta || []).join(', '),
        }];
      }
    }
    salvaOggetti(nuovi, { azioni });
  };

  const cambiaQuantita = (oggetto, delta) => {
    const quantita = Math.max(0, oggetto.quantita + delta);
    salvaOggetti(quantita === 0
      ? oggetti.filter((o) => o.id !== oggetto.id)
      : oggetti.map((o) => (o.id === oggetto.id ? { ...o, quantita } : o)));
  };

  return (
    <Sezione titolo="Zaino ed Equipaggiamento">
      <div className="grid grid-cols-5 gap-2 mb-3">
        {MONETE.map(([codice, nome]) => (
          <CampoNumero key={codice} label={`${codice} ${nome}`} valore={monete[codice] ?? 0} min={0}
            onChange={(v) => aggiornaPersonaggio(personaggioId, {
              equipaggiamento: {
                ...personaggio.equipaggiamento,
                monete: { ...monete, [codice]: Number(v) || 0 },
              },
            })} />
        ))}
      </div>
      <p className={`text-sm mb-3 ${sovraccarico ? 'text-red-400 font-bold' : 'text-gray-300'}`}>
        Peso trasportato {peso.toFixed(1)} kg / capacità {capacita.toFixed(1)} kg
        {sovraccarico ? ' — sovraccarico!' : ''}
        {' '}• CA attuale <strong className="text-fantasy-gold">{calcolaCADaPersonaggio(personaggio)}</strong>
        {personaggio.attributi.caManuale != null ? ' (manuale)' : ' (da equipaggiamento)'}
      </p>

      <div className="space-y-2 mb-3">
        {oggetti.map((o) => (
          <div key={o.id} className="bg-fantasy-900 border border-fantasy-700 rounded p-2 flex items-center gap-2">
            {(o.tipo === 'armatura' || o.tipo === 'arma') && (
              <label className="flex items-center gap-1 text-xs text-gray-400" title="Equipaggiato">
                <input type="checkbox" checked={!!o.equipaggiato} onChange={() => toggleEquipaggiato(o)} />
                Eq.
              </label>
            )}
            <div className="flex-1 min-w-0">
              <span className="block truncate text-gray-100">{o.nome}</span>
              <span className="block text-xs text-gray-500">
                {o.tipo}{o.tipo === 'arma' && o.danno ? ` • ${o.danno} ${o.tipoDanno || ''}` : ''} • {(o.pesoKg * o.quantita).toFixed(1)} kg{o.note ? ` • ${o.note}` : ''}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => cambiaQuantita(o, -1)} className="fantasy-btn px-2 py-0.5 text-xs">−</button>
              <span className="w-6 text-center text-sm">{o.quantita}</span>
              <button onClick={() => cambiaQuantita(o, 1)} className="fantasy-btn px-2 py-0.5 text-xs">+</button>
            </div>
            <button onClick={() => salvaOggetti(oggetti.filter((x) => x.id !== o.id))}
              className="text-gray-500 hover:text-red-400 px-1" aria-label={`Rimuovi ${o.nome}`}>×</button>
          </div>
        ))}
        {oggetti.length === 0 && <p className="text-gray-500 text-sm">Zaino vuoto.</p>}
      </div>

      <div className="border-t border-fantasy-700 pt-3 space-y-2">
        <p className="text-sm text-gray-300">Aggiungi all'equipaggiamento:</p>
        <div className="flex flex-wrap gap-2">
          {[['arma', '⚔ Armi'], ['armatura', 'Armature'], ['oggetto', 'Oggetti'], ['tutti', 'Tutti']].map(([val, label]) => (
            <button key={val} onClick={() => setCategoria(val)}
              aria-pressed={categoria === val}
              className={`fantasy-btn px-3 py-1 text-sm ${categoria === val ? 'bg-fantasy-gold text-fantasy-900 font-bold' : ''}`}>
              {label}
            </button>
          ))}
        </div>
        <input value={ricerca} onChange={(e) => setRicerca(e.target.value)}
          className="fantasy-input w-full" placeholder="Cerca per nome (facoltativo)…" />
        {risultati.map((voce) => (
          <div key={`${voce.tipo}-${voce.slug}`} className="flex items-center gap-2 bg-fantasy-900 border border-fantasy-700 rounded p-2">
            <div className="flex-1 min-w-0">
              <span className="block truncate text-gray-100">{voce.nome}</span>
              <span className="block text-xs text-gray-500">
                {voce.tipo}{voce.dettaglio ? ` • ${voce.dettaglio}` : ''} • {voce.pesoKg} kg • {voce.costoMo} mo
              </span>
            </div>
            <button onClick={() => aggiungi(voce)} className="fantasy-btn px-2 py-1 text-xs">Aggiungi</button>
          </div>
        ))}
        <div className="flex flex-wrap gap-4">
          <button className="text-fantasy-gold text-sm underline"
            onClick={() => setFormLibero({ tipo: 'arma', nome: '', quantita: 1, pesoKg: 0, note: '', danno: '1d8', tipoDanno: 'tagliente', categoriaArma: 'mischia', proprietaTesto: '' })}>
            + Arma libera / personalizzata
          </button>
          <button className="text-fantasy-gold text-sm underline"
            onClick={() => setFormLibero({ tipo: 'oggetto', nome: '', quantita: 1, pesoKg: 0, note: '' })}>
            + Oggetto libero
          </button>
        </div>
        <p className="text-[11px] text-gray-500">Le armi aggiunte si equipaggiano con la casella Eq. e creano l'attacco in Azioni.</p>
      </div>

      {formLibero && (
        <Modale titolo={formLibero.tipo === 'arma' ? 'Arma libera / personalizzata' : 'Oggetto libero'} onChiudi={() => setFormLibero(null)}>
          <div className="space-y-3">
            <input value={formLibero.nome} onChange={(e) => setFormLibero({ ...formLibero, nome: e.target.value })}
              className="fantasy-input w-full" placeholder={formLibero.tipo === 'arma' ? 'Nome arma (es. Spada di famiglia)' : 'Nome oggetto'} />
            <div className="grid grid-cols-2 gap-3">
              <CampoNumero label="Quantità" valore={formLibero.quantita} min={1}
                onChange={(v) => setFormLibero({ ...formLibero, quantita: v })} />
              <CampoNumero label="Peso (kg)" valore={formLibero.pesoKg} min={0}
                onChange={(v) => setFormLibero({ ...formLibero, pesoKg: v })} />
            </div>
            {formLibero.tipo === 'arma' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-gray-400">Danno
                    <input value={formLibero.danno} onChange={(e) => setFormLibero({ ...formLibero, danno: e.target.value })}
                      className="fantasy-input w-full" placeholder="1d8" />
                  </label>
                  <label className="text-xs text-gray-400">Tipo di danno
                    <input value={formLibero.tipoDanno} onChange={(e) => setFormLibero({ ...formLibero, tipoDanno: e.target.value })}
                      className="fantasy-input w-full" placeholder="tagliente" />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-gray-400">Categoria
                    <select value={formLibero.categoriaArma} onChange={(e) => setFormLibero({ ...formLibero, categoriaArma: e.target.value })}
                      className="fantasy-input w-full">
                      <option value="mischia">Mischia (FOR)</option>
                      <option value="distanza">Distanza (DES)</option>
                      <option value="accurata">Accurata (FOR o DES)</option>
                    </select>
                  </label>
                  <label className="text-xs text-gray-400">Proprietà
                    <input value={formLibero.proprietaTesto} onChange={(e) => setFormLibero({ ...formLibero, proprietaTesto: e.target.value })}
                      className="fantasy-input w-full" placeholder="es. versatile, magica +1" />
                  </label>
                </div>
              </>
            )}
            <input value={formLibero.note} onChange={(e) => setFormLibero({ ...formLibero, note: e.target.value })}
              className="fantasy-input w-full" placeholder="Note (facoltativo)" />
            <button className="fantasy-btn w-full" disabled={!formLibero.nome.trim()}
              onClick={() => {
                const { proprietaTesto, ...resto } = formLibero;
                salvaOggetti([...oggetti, {
                  id: generaIdUnivoco(), slug: '', equipaggiato: false,
                  costoMo: 0, ...resto,
                  ...(formLibero.tipo === 'arma' ? {
                    proprieta: [
                      ...(formLibero.categoriaArma === 'accurata' ? ['accurata'] : []),
                      ...(proprietaTesto || '').split(',').map((x) => x.trim()).filter(Boolean),
                    ],
                  } : {}),
                  quantita: Number(formLibero.quantita) || 1, pesoKg: Number(formLibero.pesoKg) || 0,
                }]);
                setFormLibero(null);
              }}>Aggiungi allo zaino</button>
          </div>
        </Modale>
      )}
    </Sezione>
  );
}
