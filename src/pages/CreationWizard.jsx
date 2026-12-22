import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacterStore, creaPersonaggioVuoto, generaIdUnivoco } from '../store/useCharacterStore';
import { RAZZE, getRazza, applicaBonusRazziali } from '../utils/races';
import { CLASSI, getSottoclassiForClasse, getLivelloSottoclasse } from '../utils/classes';
import { BACKGROUNDS, getBackground } from '../utils/backgrounds';
import {
  CARATTERISTICHE, NOMI_CARATTERISTICHE, SKILL, nomeSkill, DETTAGLI_CLASSI, dettagliClasse,
  SERIE_STANDARD, costoAcquistoPunti, PUNTI_ACQUISTO, pfLivello1, valoreFissoDadoVita,
  calcolaCA, aggiornamentiDaClassi, calcolaCADaPersonaggio, formattaBonus,
} from '../utils/rules';
import { calcolaModificatore, calcolaBonusCompetenza } from '../utils/calculations';
import { ARMATURE, ARMI } from '../data/equipment';
import { Chip, CampoNumero } from '../components/ui/comuni';

const PASSI = ['Razza', 'Classe', 'Background', 'Punteggi', 'Abilità', 'PF e CA', 'Riepilogo'];

export default function CreationWizard() {
  const navigate = useNavigate();
  const aggiungiPersonaggioCompleto = useCharacterStore((s) => s.aggiungiPersonaggioCompleto);
  const [passo, setPasso] = useState(0);
  const [d, setD] = useState({
    nome: '', razzaSlug: 'human', razzaLibera: '', scelteCaratteristiche: [],
    scelteAbilitaRazza: [], talento: '', bonusLiberi: {},
    classeSlug: 'fighter', classeLibera: '', dadoVitaLibero: 8, sottoclasseSlug: '', livello: 1,
    backgroundSlug: 'soldier', backgroundLibero: '', skillBackgroundLibero: [],
    metodo: 'serie',
    punteggi: { FOR: 15, DES: 14, COS: 13, INT: 12, SAG: 10, CAR: 8 },
    tiriDadi: ['', '', '', '', '', ''],
    abilitaClasse: [],
    pfManuali: '', armaturaSlug: '', scudo: false, armaSlug: '', oro: 0, allineamento: '',
  });
  const set = (patch) => setD((prev) => ({ ...prev, ...patch }));

  const razza = getRazza(d.razzaSlug);
  const classe = CLASSI[d.classeSlug];
  const dettagli = dettagliClasse(d.classeSlug);
  const dadoVita = dettagli?.dadoVita || Number(d.dadoVitaLibero) || 8;
  const background = getBackground(d.backgroundSlug);

  const bonusRazziali = useMemo(() => {
    if (d.razzaSlug === 'libera') {
      return Object.fromEntries(CARATTERISTICHE.map((c) => [c, Number(d.bonusLiberi[c]) || 0]));
    }
    const base = creaPersonaggioVuoto('x').caratteristiche;
    const applicate = applicaBonusRazziali(base, d.razzaSlug, d.scelteCaratteristiche);
    return Object.fromEntries(CARATTERISTICHE.map((c) => [c, applicate?.[c].bonusRazziale || 0]));
  }, [d.razzaSlug, d.scelteCaratteristiche, d.bonusLiberi]);

  const totali = Object.fromEntries(CARATTERISTICHE.map((c) => [
    c, (Number(d.punteggi[c]) || 0) + (bonusRazziali[c] || 0),
  ]));
  const modCos = calcolaModificatore(totali.COS);
  const pfSuggeriti = pfLivello1(dadoVita, modCos)
    + (d.livello - 1) * Math.max(1, valoreFissoDadoVita(dadoVita) + modCos)
    + (d.razzaSlug === 'hill-dwarf' ? d.livello : 0);
  const armatura = ARMATURE.find((a) => a.slug === d.armaturaSlug) || null;
  const ca = calcolaCA({
    armatura: armatura && armatura.slug !== 'scudo' ? armatura : null,
    scudo: d.scudo, modDes: calcolaModificatore(totali.DES),
    modCos, modSag: calcolaModificatore(totali.SAG), classeSlug: d.classeSlug,
  });

  const skillBackground = d.backgroundSlug === 'libero'
    ? d.skillBackgroundLibero : (background?.skill || []);
  const abilitaTotali = [...new Set([...skillBackground, ...d.abilitaClasse, ...d.scelteAbilitaRazza])];

  const errori = () => {
    if (passo === 0) {
      if (!d.nome.trim()) return 'Inserisci il nome del personaggio.';
      if (d.razzaSlug === 'libera' && !d.razzaLibera.trim()) return 'Scrivi il nome della razza libera.';
      if (razza?.scelte && d.scelteCaratteristiche.length !== razza.scelte.caratteristiche) {
        return `Scegli ${razza.scelte.caratteristiche} caratteristiche per il bonus razziale.`;
      }
      if (razza?.scelte?.abilita && d.scelteAbilitaRazza.length !== razza.scelte.abilita) {
        return `Scegli ${razza.scelte.abilita} abilità razziali.`;
      }
    }
    if (passo === 1 && d.classeSlug === 'libera' && !d.classeLibera.trim()) return 'Scrivi il nome della classe libera.';
    if (passo === 2) {
      if (d.backgroundSlug === 'libero' && !d.backgroundLibero.trim()) return 'Scrivi il nome del background libero.';
      if (d.backgroundSlug === 'libero' && d.skillBackgroundLibero.length !== 2) return 'Scegli 2 abilità del background.';
    }
    if (passo === 3) {
      const valori = CARATTERISTICHE.map((c) => Number(d.punteggi[c]));
      if (valori.some((v) => !v || v < 1 || v > 30)) return 'Punteggi non validi.';
      if (d.metodo === 'serie' && [...valori].sort((a, b) => b - a).join() !== SERIE_STANDARD.join()) {
        return `Assegna la serie standard: ${SERIE_STANDARD.join(', ')}.`;
      }
      if (d.metodo === 'punti' && costoAcquistoPunti(valori) > PUNTI_ACQUISTO) {
        return `Hai speso ${costoAcquistoPunti(valori)} punti su ${PUNTI_ACQUISTO}.`;
      }
      if (d.metodo === 'dadi') {
        const tiri = d.tiriDadi.map(Number).filter(Boolean);
        if (tiri.length !== 6 || [...tiri].sort((a, b) => b - a).join() !== [...valori].sort((a, b) => b - a).join()) {
          return 'Inserisci i 6 risultati dei dadi e assegnali alle caratteristiche.';
        }
      }
    }
    if (passo === 4 && dettagli && d.abilitaClasse.length !== dettagli.abilitaScelte) {
      return `Scegli ${dettagli.abilitaScelte} abilità di classe.`;
    }
    return '';
  };
  const errore = errori();

  const crea = () => {
    const p = creaPersonaggioVuoto(d.nome.trim());
    p.identita = {
      ...p.identita,
      razza: d.razzaSlug === 'libera' ? d.razzaLibera : razza.nome,
      razzaSlug: d.razzaSlug === 'libera' ? '' : d.razzaSlug,
      background: d.backgroundSlug === 'libero' ? d.backgroundLibero : background.nome,
      backgroundSlug: d.backgroundSlug === 'libero' ? '' : d.backgroundSlug,
      allineamento: d.allineamento,
      talenti: d.talento ? [d.talento] : [],
      scelteRazziali: {
        caratteristiche: d.scelteCaratteristiche, abilita: d.scelteAbilitaRazza, talento: d.talento,
      },
    };
    for (const c of CARATTERISTICHE) {
      p.caratteristiche[c] = {
        ...p.caratteristiche[c],
        punteggioBase: Number(d.punteggi[c]),
        bonusRazziale: bonusRazziali[c] || 0,
        competenzaTS: dettagli?.ts.includes(c) || false,
      };
    }
    for (const s of abilitaTotali) p.skill[s] = Math.max(p.skill[s] || 0, 1);
    const sottoclasse = getSottoclassiForClasse(d.classeSlug)
      .find((s) => s.value === d.sottoclasseSlug);
    const classi = [{
      slug: d.classeSlug === 'libera' ? '' : d.classeSlug,
      nome: d.classeSlug === 'libera' ? d.classeLibera : classe.nome,
      livello: d.livello,
      sottoclasse: sottoclasse?.label || '', sottoclasseSlug: d.sottoclasseSlug || '',
    }];
    const pf = Number(d.pfManuali) || pfSuggeriti;
    p.attributi = {
      ...p.attributi, hpMax: pf, hpAttuali: pf,
      velocita: razza?.velocita ?? 9,
      iniziativa: calcolaModificatore(totali.DES),
      bonusCompetenza: calcolaBonusCompetenza(d.livello),
    };
    const oggetti = [];
    if (armatura && armatura.slug !== 'scudo') {
      oggetti.push({ id: generaIdUnivoco(), slug: armatura.slug, nome: armatura.nome, quantita: 1, pesoKg: armatura.pesoKg, costoMo: armatura.costoMo, tipo: 'armatura', equipaggiato: true, note: '' });
    }
    if (d.scudo) {
      const scudo = ARMATURE.find((a) => a.slug === 'scudo');
      oggetti.push({ id: generaIdUnivoco(), slug: 'scudo', nome: 'Scudo', quantita: 1, pesoKg: scudo?.pesoKg || 2.7, costoMo: scudo?.costoMo || 10, tipo: 'armatura', equipaggiato: true, note: '' });
    }
    const arma = ARMI.find((a) => a.slug === d.armaSlug);
    if (arma) {
      oggetti.push({ id: generaIdUnivoco(), slug: arma.slug, nome: arma.nome, quantita: 1, pesoKg: arma.pesoKg, costoMo: arma.costoMo, tipo: 'arma', equipaggiato: true, note: '' });
      const accurata = arma.proprieta?.some((x) => x.toLowerCase().includes('accurat'));
      const distanza = arma.categoria?.includes('distanza');
      const carAttacco = (distanza || accurata)
        ? Math.max(calcolaModificatore(totali.DES), distanza ? -99 : calcolaModificatore(totali.FOR))
        : calcolaModificatore(totali.FOR);
      p.azioni = [{
        id: generaIdUnivoco(), nomeArma: arma.nome,
        bonusAttacco: carAttacco + calcolaBonusCompetenza(d.livello),
        danno: `${arma.danno}${carAttacco >= 0 ? '+' : ''}${carAttacco}`,
        tipoDanno: arma.tipoDanno, gittata: '', proprieta: (arma.proprieta || []).join(', '),
      }];
    }
    p.equipaggiamento = { monete: { ...p.equipaggiamento.monete, MO: Number(d.oro) || 0 }, oggetti };
    p.proficienze = {
      ...p.proficienze,
      linguaggi: razza?.lingue || [],
      strumenti: background?.strumento ? [background.strumento] : [],
    };
    const aggiornato = { ...p, ...aggiornamentiDaClassi(p, classi) };
    aggiornato.attributi = { ...aggiornato.attributi, ca: calcolaCADaPersonaggio(aggiornato) };
    const id = aggiungiPersonaggioCompleto(aggiornato);
    navigate(`/personaggio/${id}`);
  };

  const toggleLista = (campo, valore, max) => {
    const lista = d[campo];
    if (lista.includes(valore)) set({ [campo]: lista.filter((x) => x !== valore) });
    else if (lista.length < max) set({ [campo]: [...lista, valore] });
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl pb-24">
      <button onClick={() => navigate('/')} className="text-fantasy-gold hover:text-white mb-4 text-sm">← Torna alla Home</button>
      <h1 className="text-2xl font-fantasy text-fantasy-gold mb-1">Creazione guidata</h1>
      <p className="text-gray-400 text-sm mb-4">Regole quinta edizione 2014. I dadi si tirano al tavolo: l'app ti dice quali e tu inserisci i risultati.</p>
      <div className="flex gap-1 mb-4" aria-label="Avanzamento">
        {PASSI.map((nome, i) => (
          <div key={nome} className={`flex-1 text-center text-[10px] sm:text-xs py-1 rounded ${i === passo ? 'bg-fantasy-gold text-fantasy-900 font-bold' : i < passo ? 'bg-fantasy-700 text-gray-200' : 'bg-fantasy-800 text-gray-500'}`}>{nome}</div>
        ))}
      </div>

      <div className="fantasy-card space-y-4">
        {passo === 0 && (<>
          <label className="block">
            <span className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Nome personaggio</span>
            <input value={d.nome} onChange={(e) => set({ nome: e.target.value })} className="fantasy-input w-full" placeholder="Es. Thorin" />
          </label>
          <div>
            <span className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Razza</span>
            <div className="flex flex-wrap gap-2">
              {RAZZE.map((r) => (
                <Chip key={r.slug} attivo={d.razzaSlug === r.slug}
                  onClick={() => set({ razzaSlug: r.slug, scelteCaratteristiche: [], scelteAbilitaRazza: [] })}>
                  {r.nome}
                </Chip>
              ))}
              <Chip attivo={d.razzaSlug === 'libera'} onClick={() => set({ razzaSlug: 'libera' })}>Razza libera…</Chip>
            </div>
          </div>
          {d.razzaSlug === 'libera' ? (<>
            <input value={d.razzaLibera} onChange={(e) => set({ razzaLibera: e.target.value })}
              className="fantasy-input w-full" placeholder="Nome razza homebrew" />
            <p className="text-xs text-gray-400">Bonus razziali liberi:</p>
            <div className="grid grid-cols-3 gap-2">
              {CARATTERISTICHE.map((c) => (
                <CampoNumero key={c} label={c} valore={d.bonusLiberi[c] ?? 0}
                  onChange={(v) => set({ bonusLiberi: { ...d.bonusLiberi, [c]: v } })} />
              ))}
            </div>
          </>) : razza && (<>
            <p className="text-sm text-gray-300">
              Bonus: {CARATTERISTICHE.filter((c) => razza.bonus[c]).map((c) => `${c} ${formattaBonus(razza.bonus[c])}`).join(', ') || 'a scelta'}
              {' '}• Velocità {razza.velocita} m • {razza.taglia}
            </p>
            <ul className="text-xs text-gray-400 list-disc pl-5">{razza.tratti.map((t) => <li key={t}>{t}</li>)}</ul>
            {razza.scelte && (<>
              <p className="text-sm text-gray-300">Scegli {razza.scelte.caratteristiche} caratteristiche (+{razza.scelte.valore} ciascuna):</p>
              <div className="flex flex-wrap gap-2">
                {CARATTERISTICHE.filter((c) => !(razza.scelte.escludi || []).includes(c)).map((c) => (
                  <Chip key={c} attivo={d.scelteCaratteristiche.includes(c)}
                    onClick={() => toggleLista('scelteCaratteristiche', c, razza.scelte.caratteristiche)}>{c}</Chip>
                ))}
              </div>
              {razza.scelte.abilita > 0 && (<>
                <p className="text-sm text-gray-300">Scegli {razza.scelte.abilita} abilità:</p>
                <div className="flex flex-wrap gap-2">
                  {SKILL.map((s) => (
                    <Chip key={s.slug} attivo={d.scelteAbilitaRazza.includes(s.slug)}
                      onClick={() => toggleLista('scelteAbilitaRazza', s.slug, razza.scelte.abilita)}>{s.nome}</Chip>
                  ))}
                </div>
              </>)}
              {razza.scelte.talento && (
                <input value={d.talento} onChange={(e) => set({ talento: e.target.value })}
                  className="fantasy-input w-full" placeholder="Talento scelto (umano variante)" />
              )}
            </>)}
          </>)}
        </>)}

        {passo === 1 && (<>
          <div className="flex flex-wrap gap-2">
            {Object.values(CLASSI).map((c) => (
              <Chip key={c.slug} attivo={d.classeSlug === c.slug}
                onClick={() => set({ classeSlug: c.slug, sottoclasseSlug: '', abilitaClasse: [] })}>
                {c.nome} (d{DETTAGLI_CLASSI[c.slug]?.dadoVita})
              </Chip>
            ))}
            <Chip attivo={d.classeSlug === 'libera'} onClick={() => set({ classeSlug: 'libera' })}>Classe libera…</Chip>
          </div>
          {d.classeSlug === 'libera' ? (
            <div className="grid grid-cols-2 gap-3">
              <input value={d.classeLibera} onChange={(e) => set({ classeLibera: e.target.value })}
                className="fantasy-input" placeholder="Nome classe homebrew" />
              <label className="block">
                <span className="block text-xs text-gray-400 uppercase mb-1">Dado vita</span>
                <select value={d.dadoVitaLibero} onChange={(e) => set({ dadoVitaLibero: e.target.value })} className="fantasy-input w-full">
                  {[6, 8, 10, 12].map((n) => <option key={n} value={n}>d{n}</option>)}
                </select>
              </label>
            </div>
          ) : dettagli && (
            <p className="text-sm text-gray-300">
              Dado vita d{dettagli.dadoVita} • Tiri salvezza: {dettagli.ts.join(', ')}
              {dettagli.caratteristicaIncantesimi && ` • Incantesimi su ${dettagli.caratteristicaIncantesimi}`}
            </p>
          )}
          <CampoNumero label="Livello iniziale" valore={d.livello} min={1} max={20}
            onChange={(v) => set({ livello: Math.max(1, Math.min(20, Number(v) || 1)) })} />
          {d.classeSlug !== 'libera' && d.livello >= getLivelloSottoclasse(d.classeSlug) && (
            <label className="block">
              <span className="block text-xs text-gray-400 uppercase mb-1">Sottoclasse</span>
              <select value={d.sottoclasseSlug} onChange={(e) => set({ sottoclasseSlug: e.target.value })} className="fantasy-input w-full">
                <option value="">— da scegliere —</option>
                {getSottoclassiForClasse(d.classeSlug).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
          )}
          <input value={d.allineamento} onChange={(e) => set({ allineamento: e.target.value })}
            className="fantasy-input w-full" placeholder="Allineamento (facoltativo)" />
        </>)}

        {passo === 2 && (<>
          <div className="flex flex-wrap gap-2">
            {Object.values(BACKGROUNDS).map((bg) => (
              <Chip key={bg.slug} attivo={d.backgroundSlug === bg.slug}
                onClick={() => set({ backgroundSlug: bg.slug })}>{bg.nome}</Chip>
            ))}
            <Chip attivo={d.backgroundSlug === 'libero'} onClick={() => set({ backgroundSlug: 'libero' })}>Background libero…</Chip>
          </div>
          {d.backgroundSlug === 'libero' ? (<>
            <input value={d.backgroundLibero} onChange={(e) => set({ backgroundLibero: e.target.value })}
              className="fantasy-input w-full" placeholder="Nome background homebrew" />
            <p className="text-sm text-gray-300">Scegli 2 abilità:</p>
            <div className="flex flex-wrap gap-2">
              {SKILL.map((s) => (
                <Chip key={s.slug} attivo={d.skillBackgroundLibero.includes(s.slug)}
                  onClick={() => toggleLista('skillBackgroundLibero', s.slug, 2)}>{s.nome}</Chip>
              ))}
            </div>
          </>) : background && (
            <div className="text-sm text-gray-300 space-y-1">
              <p>Abilità: {background.skill.map(nomeSkill).join(', ')}</p>
              {background.strumento && <p>Strumenti: {background.strumento}</p>}
              {background.lingue > 0 && <p>Lingue aggiuntive: {background.lingue} a scelta</p>}
              <p>Privilegio: {background.privilegio}</p>
              <p className="text-xs text-gray-500">Nel 2014 il background non dà incrementi di caratteristica.</p>
            </div>
          )}
        </>)}

        {passo === 3 && (<>
          <div className="flex flex-wrap gap-2">
            {[['serie', 'Serie standard'], ['punti', 'Acquisto punti (27)'], ['dadi', 'Tira 4d6'], ['libero', 'Libero']].map(([v, label]) => (
              <Chip key={v} attivo={d.metodo === v} onClick={() => set({ metodo: v })}>{label}</Chip>
            ))}
          </div>
          {d.metodo === 'serie' && <p className="text-sm text-gray-300">Assegna questi valori: {SERIE_STANDARD.join(', ')}.</p>}
          {d.metodo === 'punti' && <p className="text-sm text-gray-300">Punti spesi: {costoAcquistoPunti(CARATTERISTICHE.map((c) => Number(d.punteggi[c]) || 8))} / {PUNTI_ACQUISTO} (punteggi 8–15, prima dei bonus razziali).</p>}
          {d.metodo === 'dadi' && (<>
            <p className="text-sm text-gray-300">Tira <strong>4d6 e scarta il dado più basso</strong>, sei volte. Inserisci i sei totali, poi assegnali sotto.</p>
            <div className="grid grid-cols-3 gap-2">
              {d.tiriDadi.map((v, i) => (
                <CampoNumero key={i} label={`Tiro ${i + 1}`} valore={v} min={3} max={18}
                  onChange={(val) => { const t = [...d.tiriDadi]; t[i] = val; set({ tiriDadi: t }); }} />
              ))}
            </div>
          </>)}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CARATTERISTICHE.map((c) => (
              <div key={c}>
                <CampoNumero label={`${NOMI_CARATTERISTICHE[c]} (${c})`} valore={d.punteggi[c]}
                  min={d.metodo === 'punti' ? 8 : 1} max={d.metodo === 'punti' ? 15 : 30}
                  onChange={(v) => set({ punteggi: { ...d.punteggi, [c]: v } })} />
                <p className="text-xs text-gray-500 mt-1">
                  Totale {totali[c]} ({formattaBonus(calcolaModificatore(totali[c]))})
                  {bonusRazziali[c] ? `, razza ${formattaBonus(bonusRazziali[c])}` : ''}
                </p>
              </div>
            ))}
          </div>
        </>)}

        {passo === 4 && (<>
          <p className="text-sm text-gray-300">
            Già competenti da background/razza: {abilitaTotali.filter((s) => !d.abilitaClasse.includes(s)).map(nomeSkill).join(', ') || 'nessuna'}.
          </p>
          {dettagli ? (<>
            <p className="text-sm text-gray-300">Scegli {dettagli.abilitaScelte} abilità di classe:</p>
            <div className="flex flex-wrap gap-2">
              {(dettagli.abilita === 'qualsiasi' ? SKILL.map((s) => s.slug) : dettagli.abilita).map((slug) => (
                <Chip key={slug} attivo={d.abilitaClasse.includes(slug)}
                  onClick={() => toggleLista('abilitaClasse', slug, dettagli.abilitaScelte)}>{nomeSkill(slug)}</Chip>
              ))}
            </div>
          </>) : <p className="text-sm text-gray-400">Classe libera: imposta le abilità direttamente nella scheda.</p>}
        </>)}

        {passo === 5 && (<>
          <div className="text-sm text-gray-300 space-y-1">
            <p><strong>Punti ferita:</strong> livello 1 = {dadoVita} (massimo d{dadoVita}) {formattaBonus(modCos)} COS = {pfLivello1(dadoVita, modCos)}.</p>
            {d.livello > 1 && <p>Per ogni livello oltre il 1° tira <strong>1d{dadoVita}</strong> e aggiungi {formattaBonus(modCos)}, oppure usa il valore fisso {valoreFissoDadoVita(dadoVita)} {formattaBonus(modCos)}. Suggerito con valori fissi: <strong>{pfSuggeriti} PF</strong>.</p>}
          </div>
          <CampoNumero label="PF massimi (vuoto = suggerito)" valore={d.pfManuali} min={1}
            onChange={(v) => set({ pfManuali: v })} aiuto={`Suggerito: ${pfSuggeriti}`} />
          <label className="block">
            <span className="block text-xs text-gray-400 uppercase mb-1">Armatura indossata</span>
            <select value={d.armaturaSlug} onChange={(e) => set({ armaturaSlug: e.target.value })} className="fantasy-input w-full">
              <option value="">Nessuna (CA 10 + DES{d.classeSlug === 'barbarian' ? ' + COS' : d.classeSlug === 'monk' ? ' + SAG' : ''})</option>
              {ARMATURE.filter((a) => a.slug !== 'scudo').map((a) => (
                <option key={a.slug} value={a.slug}>{a.nome} — CA {a.caBase}{a.maxBonusDes == null ? ' + DES' : a.maxBonusDes ? ` + DES (max ${a.maxBonusDes})` : ''}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input type="checkbox" checked={d.scudo} onChange={(e) => set({ scudo: e.target.checked })} />
            Scudo (+2 CA)
          </label>
          <p className="text-sm text-gray-300">Classe Armatura risultante: <strong className="text-fantasy-gold">{ca}</strong></p>
          <label className="block">
            <span className="block text-xs text-gray-400 uppercase mb-1">Arma principale (facoltativa)</span>
            <select value={d.armaSlug} onChange={(e) => set({ armaSlug: e.target.value })} className="fantasy-input w-full">
              <option value="">Nessuna</option>
              {ARMI.map((a) => <option key={a.slug} value={a.slug}>{a.nome} — {a.danno} {a.tipoDanno}</option>)}
            </select>
          </label>
          <CampoNumero label="Monete d'oro iniziali" valore={d.oro} min={0} onChange={(v) => set({ oro: v })} />
        </>)}

        {passo === 6 && (
          <div className="text-sm text-gray-300 space-y-2">
            <p className="text-lg font-fantasy text-fantasy-gold">{d.nome}</p>
            <p>{d.razzaSlug === 'libera' ? d.razzaLibera : razza?.nome} • {d.classeSlug === 'libera' ? d.classeLibera : classe?.nome} livello {d.livello} • {d.backgroundSlug === 'libero' ? d.backgroundLibero : background?.nome}</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {CARATTERISTICHE.map((c) => (
                <div key={c} className="bg-fantasy-900 border border-fantasy-700 rounded p-2">
                  <div className="text-xs text-gray-400">{c}</div>
                  <div className="text-xl font-bold text-white">{totali[c]}</div>
                  <div className="text-xs text-fantasy-gold">{formattaBonus(calcolaModificatore(totali[c]))}</div>
                </div>
              ))}
            </div>
            <p>PF {Number(d.pfManuali) || pfSuggeriti} • CA {ca} • Bonus competenza {formattaBonus(calcolaBonusCompetenza(d.livello))}</p>
            <p>Abilità: {abilitaTotali.map(nomeSkill).join(', ') || 'nessuna'}</p>
            {d.talento && <p>Talento: {d.talento}</p>}
            <p className="text-xs text-gray-500">Dopo la creazione puoi modificare tutto dalla scheda.</p>
          </div>
        )}

        {errore && <p className="text-sm text-red-400">{errore}</p>}
        <div className="flex justify-between pt-2">
          <button disabled={passo === 0} onClick={() => setPasso(passo - 1)}
            className="fantasy-btn bg-fantasy-700 text-gray-200 disabled:opacity-40">Indietro</button>
          {passo < PASSI.length - 1 ? (
            <button disabled={!!errore} onClick={() => setPasso(passo + 1)} className="fantasy-btn disabled:opacity-40">Avanti</button>
          ) : (
            <button onClick={crea} className="fantasy-btn">Crea personaggio</button>
          )}
        </div>
      </div>
    </div>
  );
}
