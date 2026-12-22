export function Sezione({ titolo, children, azioni }) {
  return (
    <div className="fantasy-card mb-4 relative overflow-hidden">
      <div className="flex justify-between items-center border-b border-fantasy-700 pb-2 mb-3">
        <h2 className="text-lg font-fantasy text-fantasy-gold">{titolo}</h2>
        {azioni}
      </div>
      {children}
    </div>
  );
}

export function Modale({ titolo, onChiudi, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-2" role="dialog" aria-modal="true" aria-label={titolo}>
      <div className="fantasy-card w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-fantasy-700 pb-2 mb-3">
          <h3 className="text-lg font-fantasy text-fantasy-gold">{titolo}</h3>
          <button onClick={onChiudi} className="text-gray-400 hover:text-white text-xl px-2" aria-label="Chiudi">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CampoNumero({ label, valore, onChange, min, max, aiuto }) {
  return (
    <label className="block">
      <span className="block text-xs text-gray-400 uppercase tracking-wider mb-1">{label}</span>
      <input type="number" inputMode="numeric" value={valore} min={min} max={max}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className="fantasy-input w-full" />
      {aiuto && <span className="block text-xs text-gray-500 mt-1">{aiuto}</span>}
    </label>
  );
}

export function Chip({ attivo, onClick, children, disabled }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={`px-3 py-2 rounded border text-sm transition-colors disabled:opacity-40 ${attivo
        ? 'bg-fantasy-gold text-fantasy-900 font-bold border-fantasy-gold'
        : 'bg-fantasy-900 text-gray-300 border-fantasy-700 hover:border-fantasy-gold'}`}>
      {children}
    </button>
  );
}
