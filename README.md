# D&D Companion

Web app (PWA) in italiano per schede personaggio di **Dungeons & Dragons
quinta edizione originale (2014)**. Ogni giocatore ha la sua scheda sul
proprio dispositivo (PC, smartphone, tablet, iOS/Android): i dati restano
in locale nel browser, con export/import JSON per backup e cambio dispositivo.

## Funzioni

- **Creazione guidata** passo passo: razza (catalogo PHB 2014 completo,
  orco extra, scelte libere/homebrew), classe, background, punteggi
  (serie standard, acquisto punti o 4d6 scarta il più basso tirati al
  tavolo), abilità, PF e CA con formule indicate dall'app.
- **Scheda completa**: caratteristiche, tiri salvezza, abilità, condizioni,
  azioni e attacchi, risorse e slot (incluso slot del Patto del warlock).
- **Passaggio di livello guidato** con multiclasse, incrementi di
  caratteristica o talento, slot e bonus aggiornati secondo le regole.
- **Riposi breve e lungo guidati** (dadi vita tirati al tavolo).
- **Incantesimi**: catalogo SRD 2014 (319 incantesimi), preparati, lancio
  con consumo slot, CD e bonus attacco calcolati, incantesimi liberi.
- **Zaino**: oggetti, armi e armature da catalogo, monete, peso e
  ingombro, CA da equipaggiamento equipaggiato.
- Nessun lanciatore di dadi in app: i dadi si tirano veri al tavolo.
- App master e sincronizzazione: non previste per ora.

## Sviluppo

```bash
npm install
npm run dev      # sviluppo
npm test         # test regole e migrazione (node:test)
npm run lint
npm run build    # build PWA in dist/
```

Procedura: lavoro su branch separato, test, Pull Request verso `main`,
merge e deploy solo dopo approvazione. Il deploy per i test dei giocatori
va aggiornato sempre allo stesso link.

Rigenerare il catalogo incantesimi: `node scripts/genera-catalogo-incantesimi.mjs`.

## Attribuzioni

Il catalogo degli incantesimi (`src/data/spellsSrd.json`, generato da
`scripts/genera-catalogo-incantesimi.mjs`) proviene dal **System Reference
Document 5.1** di Wizards of the Coast LLC, distribuito con licenza
[Creative Commons Attribution 4.0 International (CC-BY-4.0)](https://creativecommons.org/licenses/by/4.0/),
recuperato tramite [Open5e](https://open5e.com/).
