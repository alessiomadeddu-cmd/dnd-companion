// Compatibilità: la logica slot vive in rules.js (multiclasse inclusa)
import { calcolaSlot } from './rules.js';

export const calcolaNuoviSlotIncantesimo = (classeSlug, livello, slotAttuali) =>
  calcolaSlot(classeSlug ? [{ slug: classeSlug, livello }] : [], slotAttuali).slotIncantesimo;
