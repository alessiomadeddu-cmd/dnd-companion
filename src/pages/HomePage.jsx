import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacterStore } from '../store/useCharacterStore';
import CharacterCard from '../components/CharacterCard';

export default function HomePage() {
  const personaggi = useCharacterStore((s) => s.personaggi);
  const aggiungiPersonaggio = useCharacterStore((s) => s.aggiungiPersonaggio);
  const eliminaPersonaggio = useCharacterStore((s) => s.eliminaPersonaggio);
  const esportaPersonaggi = useCharacterStore((s) => s.esportaPersonaggi);
  const importaPersonaggi = useCharacterStore((s) => s.importaPersonaggi);
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [messaggio, setMessaggio] = useState('');

  const handleLibero = () => {
    const id = aggiungiPersonaggio('Nuovo Eroe');
    navigate(`/personaggio/${id}`);
  };

  const handleElimina = (e, id) => {
    e.stopPropagation();
    if (window.confirm('Sei sicuro di voler eliminare questo personaggio?')) {
      eliminaPersonaggio(id);
    }
  };

  const handleEsporta = () => {
    const blob = new Blob([esportaPersonaggi()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dnd-companion-personaggi-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessaggio('Backup esportato: conservalo per ripristinare le schede su un altro dispositivo.');
  };

  const handleImporta = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const testo = await file.text();
    const sostituisci = personaggi.length > 0
      && window.confirm('Sostituire i personaggi attuali con quelli del file? Annulla per aggiungerli a quelli esistenti.');
    const importati = importaPersonaggi(testo, { sostituisci });
    setMessaggio(importati
      ? `Importati ${importati} personaggi.`
      : 'File non valido: nessun personaggio importato.');
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <header className="text-center mb-8 mt-4">
        <h1 className="text-4xl font-fantasy text-fantasy-gold mb-2">D&D Companion</h1>
        <p className="text-gray-400 text-sm">Schede personaggio quinta edizione 2014, salvate su questo dispositivo</p>
      </header>

      {messaggio && <p className="text-sm text-fantasy-gold text-center mb-4">{messaggio}</p>}

      {personaggi.length === 0 ? (
        <div className="fantasy-card text-center py-12">
          <p className="text-gray-400 mb-6">Non hai ancora nessun personaggio nel tuo grimorio.</p>
          <button onClick={() => navigate('/crea')} className="fantasy-btn text-lg">
            Crea il tuo primo Eroe (guidato)
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {personaggi.map((personaggio) => (
            <CharacterCard key={personaggio.id} personaggio={personaggio} onElimina={handleElimina} />
          ))}
          <button onClick={() => navigate('/crea')}
            className="w-full fantasy-btn mt-6 py-3 text-lg">
            + Nuovo Personaggio (creazione guidata)
          </button>
          <button onClick={handleLibero}
            className="w-full mt-2 py-2 text-sm border-2 border-dashed border-fantasy-700 rounded text-fantasy-gold hover:bg-fantasy-800">
            + Scheda libera senza guida
          </button>
        </div>
      )}

      <div className="flex gap-2 mt-8">
        <button onClick={handleEsporta} disabled={personaggi.length === 0}
          className="flex-1 fantasy-btn bg-fantasy-700 text-gray-100 disabled:opacity-40">
          Esporta backup JSON
        </button>
        <button onClick={() => fileRef.current?.click()}
          className="flex-1 fantasy-btn bg-fantasy-700 text-gray-100">
          Importa backup JSON
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImporta} />
      </div>
      <p className="text-xs text-gray-500 text-center mt-3">
        I dati restano solo in questo browser: esporta il backup per cambiare telefono o PC.
      </p>
    </div>
  );
}
