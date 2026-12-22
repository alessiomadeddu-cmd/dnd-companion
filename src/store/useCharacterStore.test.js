import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migraPersonaggio, creaPersonaggioVuoto } from './useCharacterStore.js';

test('migrazione personaggio modello 1.x senza perdere dati', () => {
  const vecchio = {
    id: 'abc', nome: 'Vecchio Eroe',
    identita: { razza: 'Umano', classe: 'Mago', classeSlug: 'wizard', livello: 3, background: 'Saggio' },
    attributi: { hpMax: 17, hpAttuali: 9, ca: 12 },
    caratteristiche: { INT: { punteggioBase: 15, bonusRazziale: 1, bonusMagico: 0, competenzaTS: true } },
    slotIncantesimo: { 1: { slotMax: 4, slotUsati: 1 } },
    equipaggiamento: { monete: { MO: 25 }, oggetti: ['Corda'] },
    incantesimi: ['Dardo incantato'],
  };
  const p = migraPersonaggio(vecchio);
  assert.equal(p.nome, 'Vecchio Eroe');
  assert.equal(p.attributi.hpMax, 17);
  assert.equal(p.caratteristiche.INT.punteggioBase, 15);
  assert.equal(p.caratteristiche.FOR.punteggioBase, 10);
  assert.deepEqual(p.identita.classi, [{ slug: 'wizard', nome: 'Mago', livello: 3, sottoclasse: '', sottoclasseSlug: '' }]);
  assert.equal(p.equipaggiamento.oggetti[0].nome, 'Corda');
  assert.equal(p.equipaggiamento.monete.MO, 25);
  assert.equal(p.incantesimi[0].nome, 'Dardo incantato');
  assert.equal(p.slotIncantesimo[1].slotUsati, 1);
  assert.equal(p.slotPatto.slotMax, 0);
  assert.equal(migraPersonaggio(null), null);
  assert.equal(creaPersonaggioVuoto('Nuovo').versioneModello, '2.0.0');
});
