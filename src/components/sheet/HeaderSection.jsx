import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacterStore } from '../../store/useCharacterStore';
import AutocompleteSelect from '../ui/AutocompleteSelect';
import { getRazzeOptions, getRazza, applicaBonusRazziali, resettaBonusRazziali } from '../../utils/races';
import { getClassiOptions, getSottoclassiForClasse, getLivelloSottoclasse } from '../../utils/classes';
import { getBackgroundsOptions, getSkillForBackground } from '../../utils/backgrounds';
import { aggiornamentiDaClassi, calcolaCADaPersonaggio, CARATTERISTICHE } from '../../utils/rules';
import { Chip } from '../ui/comuni';

export default function HeaderSection({ personaggioId }) {
  const navigate = useNavigate();
  const aggiornaPersonaggio = useCharacterStore((s) => s.aggiornaPersonaggio);
  const eliminaPersonaggio = useCharacterStore((s) => s.eliminaPersonaggio);
  const personaggio = useCharacterStore((s) => s.personaggi.find((p) => p.id === personaggioId));
  const [isEditing, setIsEditing] = useState(false);
  const [avviso, setAvviso] = useState('');

  if (!personaggio) return null;
  const { identita } = personaggio;
  const classi = identita.classi || [];
  const razza = getRazza(identita.razzaSlug);
  const livelloAttuale = identita.livello || 1;

  const handleSelect = (campo, opzione) => {
    const aggiornamenti = {
      identita: {
        ...identita,
        [campo]: opzione.label,
        [`${campo}Slug`]: opzione.value,
      },
    };
    if (campo === 'razza') {
      const scelte = identita.scelteRazziali?.caratteristiche || [];
      const nuove = applicaBonusRazziali(personaggio.caratteristiche, opzione.value, scelte);
      aggiornamenti.caratteristiche = nuove || resettaBonusRazziali(personaggio.caratteristiche);
      const r = getRazza(opzione.value);
      setAvviso(r?.scelte
        ? `${r.nome}: scegli sotto le ${r.scelte.caratteristiche} caratteristiche del bonus.`
        : '');
      if (r?.velocita) {
        aggiornamenti.attributi = { ...personaggio.attributi, velocita: r.velocita };
      }
    }
    if (campo === 'classe') {
      // Cambia la classe primaria mantenendo livello e multiclasse secondarie
      const primaria = classi[0] || { livello: livelloAttuale };
      const nuoveClassi = [
        { slug: opzione.value, nome: opzione.label, livello: primaria.livello || 1, sottoclasse: '', sottoclasseSlug: '' },
        ...classi.slice(1),
      ];
      Object.assign(aggiornamenti, aggiornamentiDaClassi(personaggio, nuoveClassi));
    }
    if (campo === 'sottoclasse' && classi.length) {
      const nuoveClassi = classi.map((c, i) => (i === 0
        ? { ...c, sottoclasse: opzione.label, sottoclasseSlug: opzione.value } : c));
      Object.assign(aggiornamenti, aggiornamentiDaClassi(personaggio, nuoveClassi));
    }
    if (campo === 'background') {
      const skill = { ...personaggio.skill };
      for (const s of getSkillForBackground(opzione.value)) {
        if (!skill[s]) skill[s] = 1;
      }
      aggiornamenti.skill = skill;
    }
    aggiornaPersonaggio(personaggioId, aggiornamenti);
  };

  const cambiaScelteRazziali = (caratteristica) => {
    const attuali = identita.scelteRazziali?.caratteristiche || [];
    const max = razza?.scelte?.caratteristiche || 0;
    const nuove = attuali.includes(caratteristica)
      ? attuali.filter((c) => c !== caratteristica)
      : attuali.length < max ? [...attuali, caratteristica] : attuali;
    aggiornaPersonaggio(personaggioId, {
      identita: {
        ...identita,
        scelteRazziali: { ...(identita.scelteRazziali || {}), caratteristiche: nuove },
      },
      caratteristiche: applicaBonusRazziali(personaggio.caratteristiche, identita.razzaSlug, nuove)
        || personaggio.caratteristiche,
    });
  };

  const aggiornaLivelloPrimaria = (delta) => {
    if (!classi.length) return;
    const nuoveClassi = classi.map((c, i) => (i === 0
      ? { ...c, livello: Math.max(1, Math.min(20, c.livello + delta)) } : c));
    if (nuoveClassi.reduce((t, c) => t + c.livello, 0) > 20) return;
    aggiornaPersonaggio(personaggioId, aggiornamentiDaClassi(personaggio, nuoveClassi));
  };

  const classeSlug = identita.classeSlug;
  const livelloSottoclasse = classeSlug ? getLivelloSottoclasse(classeSlug) : 3;
  const livelloPrimaria = classi[0]?.livello || livelloAttuale;
  const sottoclasseDisabilitata = !classeSlug || livelloPrimaria < livelloSottoclasse;
  const riepilogoClassi = classi.length
    ? classi.map((c) => `${c.nome} ${c.livello}`).join(' / ')
    : (identita.classe || 'Classe ?');

  if (isEditing) {
    return (
      <div className="fantasy-card mb-4 relative overflow-hidden">
        <button onClick={() => setIsEditing(false)} title="Chiudi modifica"
          className="absolute top-2 right-2 z-20 text-gray-400 hover:text-fantasy-gold p-1.5 rounded-full hover:bg-fantasy-900">
          ×
        </button>
        <div className="p-3 sm:p-4 pr-12">
          <h2 className="text-lg font-fantasy text-fantasy-gold mb-4">Modifica Identità</h2>
          {avviso && <p className="text-sm text-fantasy-gold mb-3">{avviso}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Nome Personaggio</label>
              <input type="text" value={personaggio.nome}
                onChange={(e) => aggiornaPersonaggio(personaggioId, { nome: e.target.value })}
                className="w-full bg-transparent border-b border-fantasy-700 text-xl font-fantasy text-fantasy-gold focus:outline-none focus:border-fantasy-gold pb-1" />
            </div>
            <AutocompleteSelect label="Razza" options={getRazzeOptions()} value={identita.razzaSlug}
              onSelect={(opt) => handleSelect('razza', opt)} />
            <AutocompleteSelect label="Classe primaria" options={getClassiOptions()} value={classeSlug}
              onSelect={(opt) => handleSelect('classe', opt)} />
            <AutocompleteSelect
              label={sottoclasseDisabilitata ? `Sottoclasse (dal livello ${livelloSottoclasse})` : 'Sottoclasse'}
              options={getSottoclassiForClasse(classeSlug)} value={identita.sottoclasseSlug}
              onSelect={(opt) => handleSelect('sottoclasse', opt)} disabled={sottoclasseDisabilitata} />
            <AutocompleteSelect label="Background" options={getBackgroundsOptions()} value={identita.backgroundSlug}
              onSelect={(opt) => handleSelect('background', opt)} />
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">
                Livello classe primaria (totale {livelloAttuale})
              </label>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => aggiornaLivelloPrimaria(-1)} className="fantasy-btn px-3 py-1 text-sm">−</button>
                <span className="text-xl font-fantasy text-fantasy-gold w-8 text-center">{livelloPrimaria}</span>
                <button type="button" onClick={() => aggiornaLivelloPrimaria(1)} className="fantasy-btn px-3 py-1 text-sm">+</button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Per salire di livello con le regole usa “Passaggio di livello” in Progressione.</p>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">HP Massimi</label>
              <div className="flex items-center gap-2">
                <button type="button" className="fantasy-btn px-3 py-1 text-sm"
                  onClick={() => aggiornaPersonaggio(personaggioId, { attributi: { ...personaggio.attributi, hpMax: Math.max(1, personaggio.attributi.hpMax - 1) } })}>−</button>
                <span className="text-xl font-fantasy text-fantasy-gold w-8 text-center">{personaggio.attributi.hpMax}</span>
                <button type="button" className="fantasy-btn px-3 py-1 text-sm"
                  onClick={() => aggiornaPersonaggio(personaggioId, { attributi: { ...personaggio.attributi, hpMax: personaggio.attributi.hpMax + 1 } })}>+</button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">CA manuale (vuoto = da equipaggiamento: {calcolaCADaPersonaggio({ ...personaggio, attributi: { ...personaggio.attributi, caManuale: null } })})</label>
              <input type="number" value={personaggio.attributi.caManuale ?? ''}
                onChange={(e) => {
                  const v = e.target.value === '' ? null : Number(e.target.value);
                  const aggiornato = { ...personaggio, attributi: { ...personaggio.attributi, caManuale: v } };
                  aggiornaPersonaggio(personaggioId, {
                    attributi: { ...aggiornato.attributi, ca: calcolaCADaPersonaggio(aggiornato) },
                  });
                }}
                className="fantasy-input w-full" placeholder="Automatica" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Punti esperienza</label>
              <input type="number" value={identita.xp || 0} min={0}
                onChange={(e) => aggiornaPersonaggio(personaggioId, {
                  identita: { ...identita, xp: Number(e.target.value) || 0 },
                })}
                className="fantasy-input w-full" />
            </div>
          </div>

          {razza?.scelte && (
            <div className="mt-4">
              <p className="text-sm text-gray-300 mb-2">
                Bonus razziale a scelta ({razza.nome}): scegli {razza.scelte.caratteristiche} caratteristiche
              </p>
              <div className="flex flex-wrap gap-2">
                {CARATTERISTICHE.filter((c) => !(razza.scelte.escludi || []).includes(c)).map((c) => (
                  <Chip key={c}
                    attivo={(identita.scelteRazziali?.caratteristiche || []).includes(c)}
                    onClick={() => cambiaScelteRazziali(c)}>{c}</Chip>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-gray-500 mt-4">
            Razza, classe o background homebrew: scrivi il nome libero nella creazione guidata
            o modifica i bonus a mano in Caratteristiche.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fantasy-card mb-4 relative overflow-hidden">
      <div className="absolute top-1 right-1 sm:top-2 sm:right-2 flex gap-1 sm:gap-2 z-20">
        <button onClick={() => setIsEditing(true)} title="Modifica"
          className="text-gray-500 hover:text-fantasy-gold p-1 sm:p-1.5 rounded-full hover:bg-fantasy-900">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
        </button>
        <button title="Elimina"
          onClick={() => { if (window.confirm('Eliminare questo personaggio?')) { eliminaPersonaggio(personaggioId); navigate('/'); } }}
          className="text-gray-500 hover:text-red-400 p-1 sm:p-1.5 rounded-full hover:bg-fantasy-900">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>
      <div className="flex items-center p-3 sm:p-4 gap-2 sm:gap-4">
        <div className="relative flex-shrink-0">
          <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-fantasy-800 flex items-center justify-center overflow-hidden border-2 border-fantasy-gold/60">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 sm:w-16 sm:h-16 text-fantasy-gold opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-8 h-8 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-full h-full text-fantasy-gold" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
            <span className="absolute text-fantasy-900 font-bold text-xs font-fantasy mt-0.5">{livelloAttuale}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0 pr-10">
          <h1 className="text-xl sm:text-3xl font-fantasy text-fantasy-gold truncate leading-tight">
            {personaggio.nome || 'Senza Nome'}
          </h1>
          <p className="font-fantasy text-yellow-600 text-xs sm:text-base mt-1">
            {identita.razza || 'Razza ?'} • {riepilogoClassi}
            {identita.sottoclasse && ` (${identita.sottoclasse})`}
            {identita.background ? ` • ${identita.background}` : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
