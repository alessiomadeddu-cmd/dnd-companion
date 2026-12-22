// Catalogo equipaggiamento — D&D quinta edizione (2014), regole SRD/PHB.
// Solo dati fattuali: nomi, costi, pesi e statistiche.
//
// Convenzioni:
// - costoMo: costo in monete d'oro (1 mo = 10 ma = 100 mr; es. 0.1 = 1 ma, 0.01 = 1 mr).
// - pesoKg: peso originale in libbre convertito con 1 lb = 0,4536 kg,
//   arrotondato a 1 decimale (es. armatura di piastre 65 lb = 29,5 kg).
//   Peso "—" nelle tabelle originali = 0.
// - Gittate convertite da piedi a metri (5 piedi = 1,5 m; es. 20/60 piedi = 6/18 m).
// - caBase: per le armature è la CA di base (a cui si somma il modificatore
//   di Destrezza entro maxBonusDes); per lo scudo è il bonus alla CA (+2).
// - maxBonusDes: null = nessun limite, 2 = massimo +2, 0 = nessun bonus.

export const ARMATURE = [
  // Armature leggere
  { slug: 'imbottita', nome: 'Imbottita', categoria: 'leggera', caBase: 11, maxBonusDes: null, requisitoForza: 0, furtivitaSvantaggio: true, pesoKg: 3.6, costoMo: 5 },
  { slug: 'cuoio', nome: 'Cuoio', categoria: 'leggera', caBase: 11, maxBonusDes: null, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 4.5, costoMo: 10 },
  { slug: 'cuoio-borchiato', nome: 'Cuoio borchiato', categoria: 'leggera', caBase: 12, maxBonusDes: null, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 5.9, costoMo: 45 },

  // Armature medie
  { slug: 'pelle', nome: 'Pelle', categoria: 'media', caBase: 12, maxBonusDes: 2, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 5.4, costoMo: 10 },
  { slug: 'giaco-di-maglia', nome: 'Giaco di maglia', categoria: 'media', caBase: 13, maxBonusDes: 2, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 9.1, costoMo: 50 },
  { slug: 'cotta-di-scaglie', nome: 'Cotta di scaglie', categoria: 'media', caBase: 14, maxBonusDes: 2, requisitoForza: 0, furtivitaSvantaggio: true, pesoKg: 20.4, costoMo: 50 },
  { slug: 'corazza-di-piastre', nome: 'Corazza di piastre', categoria: 'media', caBase: 14, maxBonusDes: 2, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 9.1, costoMo: 400 },
  { slug: 'mezza-armatura', nome: 'Mezza armatura', categoria: 'media', caBase: 15, maxBonusDes: 2, requisitoForza: 0, furtivitaSvantaggio: true, pesoKg: 18.1, costoMo: 750 },

  // Armature pesanti
  { slug: 'cotta-di-anelli', nome: 'Cotta di anelli', categoria: 'pesante', caBase: 14, maxBonusDes: 0, requisitoForza: 0, furtivitaSvantaggio: true, pesoKg: 18.1, costoMo: 30 },
  { slug: 'cotta-di-maglia', nome: 'Cotta di maglia', categoria: 'pesante', caBase: 16, maxBonusDes: 0, requisitoForza: 13, furtivitaSvantaggio: true, pesoKg: 24.9, costoMo: 75 },
  { slug: 'armatura-a-strisce', nome: 'Armatura a strisce', categoria: 'pesante', caBase: 17, maxBonusDes: 0, requisitoForza: 15, furtivitaSvantaggio: true, pesoKg: 27.2, costoMo: 200 },
  { slug: 'armatura-di-piastre', nome: 'Armatura di piastre', categoria: 'pesante', caBase: 18, maxBonusDes: 0, requisitoForza: 15, furtivitaSvantaggio: true, pesoKg: 29.5, costoMo: 1500 },

  // Scudo (caBase = bonus alla CA)
  { slug: 'scudo', nome: 'Scudo', categoria: 'scudo', caBase: 2, maxBonusDes: null, requisitoForza: 0, furtivitaSvantaggio: false, pesoKg: 2.7, costoMo: 10 },
];

export const ARMI = [
  // Armi semplici da mischia
  { slug: 'randello', nome: 'Randello', categoria: 'semplice-mischia', danno: '1d4', tipoDanno: 'contundente', proprieta: ['leggera'], pesoKg: 0.9, costoMo: 0.1 },
  { slug: 'pugnale', nome: 'Pugnale', categoria: 'semplice-mischia', danno: '1d4', tipoDanno: 'perforante', proprieta: ['accurata', 'leggera', 'lancio (gittata 6/18 m)'], pesoKg: 0.5, costoMo: 2 },
  { slug: 'clava-grande', nome: 'Clava grande', categoria: 'semplice-mischia', danno: '1d8', tipoDanno: 'contundente', proprieta: ['a due mani'], pesoKg: 4.5, costoMo: 0.2 },
  { slug: 'ascia', nome: 'Ascia', categoria: 'semplice-mischia', danno: '1d6', tipoDanno: 'tagliente', proprieta: ['leggera', 'lancio (gittata 6/18 m)'], pesoKg: 0.9, costoMo: 5 },
  { slug: 'giavellotto', nome: 'Giavellotto', categoria: 'semplice-mischia', danno: '1d6', tipoDanno: 'perforante', proprieta: ['lancio (gittata 9/36 m)'], pesoKg: 0.9, costoMo: 0.5 },
  { slug: 'martello-leggero', nome: 'Martello leggero', categoria: 'semplice-mischia', danno: '1d4', tipoDanno: 'contundente', proprieta: ['leggera', 'lancio (gittata 6/18 m)'], pesoKg: 0.9, costoMo: 2 },
  { slug: 'mazza', nome: 'Mazza', categoria: 'semplice-mischia', danno: '1d6', tipoDanno: 'contundente', proprieta: [], pesoKg: 1.8, costoMo: 5 },
  { slug: 'bastone-ferrato', nome: 'Bastone ferrato', categoria: 'semplice-mischia', danno: '1d6', tipoDanno: 'contundente', proprieta: ['versatile (1d8)'], pesoKg: 1.8, costoMo: 0.2 },
  { slug: 'falcetto', nome: 'Falcetto', categoria: 'semplice-mischia', danno: '1d4', tipoDanno: 'tagliente', proprieta: ['leggera'], pesoKg: 0.9, costoMo: 1 },
  { slug: 'lancia', nome: 'Lancia', categoria: 'semplice-mischia', danno: '1d6', tipoDanno: 'perforante', proprieta: ['lancio (gittata 6/18 m)', 'versatile (1d8)'], pesoKg: 1.4, costoMo: 1 },

  // Armi semplici a distanza
  { slug: 'balestra-leggera', nome: 'Balestra leggera', categoria: 'semplice-distanza', danno: '1d8', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 24/96 m)', 'ricarica', 'a due mani'], pesoKg: 2.3, costoMo: 25 },
  { slug: 'dardo', nome: 'Dardo', categoria: 'semplice-distanza', danno: '1d4', tipoDanno: 'perforante', proprieta: ['accurata', 'lancio (gittata 6/18 m)'], pesoKg: 0.1, costoMo: 0.05 },
  { slug: 'arco-corto', nome: 'Arco corto', categoria: 'semplice-distanza', danno: '1d6', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 24/96 m)', 'a due mani'], pesoKg: 0.9, costoMo: 25 },
  { slug: 'fionda', nome: 'Fionda', categoria: 'semplice-distanza', danno: '1d4', tipoDanno: 'contundente', proprieta: ['munizioni (gittata 9/36 m)'], pesoKg: 0, costoMo: 0.1 },

  // Armi da guerra da mischia
  { slug: 'ascia-da-battaglia', nome: 'Ascia da battaglia', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'tagliente', proprieta: ['versatile (1d10)'], pesoKg: 1.8, costoMo: 10 },
  { slug: 'mazzafrusto', nome: 'Mazzafrusto', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'contundente', proprieta: [], pesoKg: 0.9, costoMo: 10 },
  { slug: 'falcione', nome: 'Falcione', categoria: 'guerra-mischia', danno: '1d10', tipoDanno: 'tagliente', proprieta: ['pesante', 'portata', 'a due mani'], pesoKg: 2.7, costoMo: 20 },
  { slug: 'ascia-bipenne', nome: 'Ascia bipenne', categoria: 'guerra-mischia', danno: '1d12', tipoDanno: 'tagliente', proprieta: ['pesante', 'a due mani'], pesoKg: 3.2, costoMo: 30 },
  { slug: 'spadone', nome: 'Spadone', categoria: 'guerra-mischia', danno: '2d6', tipoDanno: 'tagliente', proprieta: ['pesante', 'a due mani'], pesoKg: 2.7, costoMo: 50 },
  { slug: 'alabarda', nome: 'Alabarda', categoria: 'guerra-mischia', danno: '1d10', tipoDanno: 'tagliente', proprieta: ['pesante', 'portata', 'a due mani'], pesoKg: 2.7, costoMo: 20 },
  { slug: 'lancia-da-cavaliere', nome: 'Lancia da cavaliere', categoria: 'guerra-mischia', danno: '1d12', tipoDanno: 'perforante', proprieta: ['portata', 'speciale'], pesoKg: 2.7, costoMo: 10 },
  { slug: 'spada-lunga', nome: 'Spada lunga', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'tagliente', proprieta: ['versatile (1d10)'], pesoKg: 1.4, costoMo: 15 },
  { slug: 'maglio', nome: 'Maglio', categoria: 'guerra-mischia', danno: '2d6', tipoDanno: 'contundente', proprieta: ['pesante', 'a due mani'], pesoKg: 4.5, costoMo: 10 },
  { slug: 'stella-del-mattino', nome: 'Stella del mattino', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'perforante', proprieta: [], pesoKg: 1.8, costoMo: 15 },
  { slug: 'picca', nome: 'Picca', categoria: 'guerra-mischia', danno: '1d10', tipoDanno: 'perforante', proprieta: ['pesante', 'portata', 'a due mani'], pesoKg: 8.2, costoMo: 5 },
  { slug: 'stocco', nome: 'Stocco', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'perforante', proprieta: ['accurata'], pesoKg: 0.9, costoMo: 25 },
  { slug: 'scimitarra', nome: 'Scimitarra', categoria: 'guerra-mischia', danno: '1d6', tipoDanno: 'tagliente', proprieta: ['accurata', 'leggera'], pesoKg: 1.4, costoMo: 25 },
  { slug: 'spada-corta', nome: 'Spada corta', categoria: 'guerra-mischia', danno: '1d6', tipoDanno: 'perforante', proprieta: ['accurata', 'leggera'], pesoKg: 0.9, costoMo: 10 },
  { slug: 'tridente', nome: 'Tridente', categoria: 'guerra-mischia', danno: '1d6', tipoDanno: 'perforante', proprieta: ['lancio (gittata 6/18 m)', 'versatile (1d8)'], pesoKg: 1.8, costoMo: 5 },
  { slug: 'piccone-da-guerra', nome: 'Piccone da guerra', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'perforante', proprieta: [], pesoKg: 0.9, costoMo: 5 },
  { slug: 'martello-da-guerra', nome: 'Martello da guerra', categoria: 'guerra-mischia', danno: '1d8', tipoDanno: 'contundente', proprieta: ['versatile (1d10)'], pesoKg: 0.9, costoMo: 15 },
  { slug: 'frusta', nome: 'Frusta', categoria: 'guerra-mischia', danno: '1d4', tipoDanno: 'tagliente', proprieta: ['accurata', 'portata'], pesoKg: 1.4, costoMo: 2 },

  // Armi da guerra a distanza
  { slug: 'cerbottana', nome: 'Cerbottana', categoria: 'guerra-distanza', danno: '1', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 7,5/30 m)', 'ricarica'], pesoKg: 0.5, costoMo: 10 },
  { slug: 'balestra-a-mano', nome: 'Balestra a mano', categoria: 'guerra-distanza', danno: '1d6', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 9/36 m)', 'leggera', 'ricarica'], pesoKg: 1.4, costoMo: 75 },
  { slug: 'balestra-pesante', nome: 'Balestra pesante', categoria: 'guerra-distanza', danno: '1d10', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 30/120 m)', 'pesante', 'ricarica', 'a due mani'], pesoKg: 8.2, costoMo: 50 },
  { slug: 'arco-lungo', nome: 'Arco lungo', categoria: 'guerra-distanza', danno: '1d8', tipoDanno: 'perforante', proprieta: ['munizioni (gittata 45/180 m)', 'pesante', 'a due mani'], pesoKg: 0.9, costoMo: 50 },
  // La rete non infligge danni: danno '—' e tipoDanno null.
  { slug: 'rete', nome: 'Rete', categoria: 'guerra-distanza', danno: '—', tipoDanno: null, proprieta: ['lancio (gittata 1,5/4,5 m)', 'speciale'], pesoKg: 1.4, costoMo: 1 },
];

export const OGGETTI_COMUNI = [
  { slug: 'zaino', nome: 'Zaino', pesoKg: 2.3, costoMo: 2 },
  { slug: 'sacco-a-pelo', nome: 'Sacco a pelo', pesoKg: 3.2, costoMo: 1 },
  { slug: 'borraccia', nome: 'Borraccia', pesoKg: 2.3, costoMo: 0.2 },
  { slug: 'razioni-1-giorno', nome: 'Razioni (1 giorno)', pesoKg: 0.9, costoMo: 0.5 },
  { slug: 'torcia', nome: 'Torcia', pesoKg: 0.5, costoMo: 0.01 },
  { slug: 'corda-canapa-15m', nome: 'Corda di canapa (15 m)', pesoKg: 4.5, costoMo: 1 },
  { slug: 'corda-seta-15m', nome: 'Corda di seta (15 m)', pesoKg: 2.3, costoMo: 10 },
  { slug: 'attrezzi-da-scasso', nome: 'Attrezzi da scasso', pesoKg: 0.5, costoMo: 25 },
  { slug: 'pozione-di-guarigione', nome: 'Pozione di guarigione', pesoKg: 0.2, costoMo: 50 },
  { slug: 'kit-da-guaritore', nome: 'Kit da guaritore', pesoKg: 1.4, costoMo: 5 },
  { slug: 'simbolo-sacro', nome: 'Simbolo sacro', pesoKg: 0.5, costoMo: 5 },
  { slug: 'borsa-dei-componenti', nome: 'Borsa dei componenti', pesoKg: 0.9, costoMo: 25 },
  { slug: 'bacchetta', nome: 'Bacchetta (focus arcano)', pesoKg: 0.5, costoMo: 10 },
  { slug: 'libro-degli-incantesimi', nome: 'Libro degli incantesimi', pesoKg: 1.4, costoMo: 50 },
  { slug: 'piede-di-porco', nome: 'Piede di porco', pesoKg: 2.3, costoMo: 2 },
  { slug: 'martello', nome: 'Martello', pesoKg: 1.4, costoMo: 1 },
  { slug: 'chiodo-da-roccia', nome: 'Chiodo da roccia', pesoKg: 0.1, costoMo: 0.05 },
  { slug: 'rampino', nome: 'Rampino', pesoKg: 1.8, costoMo: 2 },
  { slug: 'lanterna-schermabile', nome: 'Lanterna schermabile', pesoKg: 0.9, costoMo: 5 },
  { slug: 'lanterna-a-occhio-di-bue', nome: 'Lanterna a occhio di bue', pesoKg: 0.9, costoMo: 10 },
  { slug: 'olio-fiala', nome: 'Olio (fiala)', pesoKg: 0.5, costoMo: 0.1 },
  { slug: 'acciarino', nome: 'Acciarino', pesoKg: 0.5, costoMo: 0.5 },
  { slug: 'candela', nome: 'Candela', pesoKg: 0, costoMo: 0.01 },
  { slug: 'catena-3m', nome: 'Catena (3 m)', pesoKg: 4.5, costoMo: 5 },
  { slug: 'manette', nome: 'Manette', pesoKg: 2.7, costoMo: 2 },
  { slug: 'serratura', nome: 'Serratura', pesoKg: 0.5, costoMo: 10 },
  { slug: 'specchio-in-acciaio', nome: 'Specchio in acciaio', pesoKg: 0.2, costoMo: 5 },
  { slug: 'pergamena-foglio', nome: 'Pergamena (foglio)', pesoKg: 0, costoMo: 0.1 },
  { slug: 'inchiostro-boccetta', nome: 'Inchiostro (boccetta)', pesoKg: 0, costoMo: 10 },
  { slug: 'borsa', nome: 'Borsa', pesoKg: 0.5, costoMo: 0.5 },
  { slug: 'sacco', nome: 'Sacco', pesoKg: 0.2, costoMo: 0.01 },
  { slug: 'fiala', nome: 'Fiala', pesoKg: 0, costoMo: 1 },
  { slug: 'bottiglia-di-vetro', nome: 'Bottiglia di vetro', pesoKg: 0.9, costoMo: 2 },
  { slug: 'tenda-per-due', nome: 'Tenda per due persone', pesoKg: 9.1, costoMo: 2 },
  { slug: 'pala', nome: 'Pala', pesoKg: 2.3, costoMo: 2 },
  { slug: 'piccone-da-minatore', nome: 'Piccone da minatore', pesoKg: 4.5, costoMo: 2 },
  { slug: 'scala-a-pioli-3m', nome: 'Scala a pioli (3 m)', pesoKg: 11.3, costoMo: 0.1 },
  { slug: 'trappola-da-caccia', nome: 'Trappola da caccia', pesoKg: 11.3, costoMo: 5 },
  { slug: 'kit-da-scalata', nome: 'Kit da scalata', pesoKg: 5.4, costoMo: 25 },
  { slug: 'kit-da-travestimento', nome: 'Kit da travestimento', pesoKg: 1.4, costoMo: 25 },
  { slug: 'palline-metalliche-1000', nome: 'Palline metalliche (sacchetto da 1000)', pesoKg: 0.9, costoMo: 1 },
  { slug: 'tribuli-20', nome: 'Tribuli (sacchetto da 20)', pesoKg: 0.9, costoMo: 1 },
  { slug: 'antidoto-fiala', nome: 'Antidoto (fiala)', pesoKg: 0, costoMo: 50 },
  { slug: 'acido-fiala', nome: 'Acido (fiala)', pesoKg: 0.5, costoMo: 25 },
  { slug: 'fuoco-dell-alchimista', nome: "Fuoco dell'alchimista (fiala)", pesoKg: 0.5, costoMo: 50 },
  { slug: 'acqua-santa-ampolla', nome: 'Acqua santa (ampolla)', pesoKg: 0.5, costoMo: 25 },
  { slug: 'abiti-da-viaggiatore', nome: 'Abiti da viaggiatore', pesoKg: 1.8, costoMo: 2 },
  { slug: 'faretra', nome: 'Faretra', pesoKg: 0.5, costoMo: 1 },
  { slug: 'frecce-20', nome: 'Frecce (20)', pesoKg: 0.5, costoMo: 1 },
  { slug: 'quadrelli-da-balestra-20', nome: 'Quadrelli da balestra (20)', pesoKg: 0.7, costoMo: 1 },
];

export const getArmatura = (slug) => ARMATURE.find((a) => a.slug === slug);

export const getArma = (slug) => ARMI.find((a) => a.slug === slug);

export const getOggettoComune = (slug) => OGGETTI_COMUNI.find((o) => o.slug === slug);
