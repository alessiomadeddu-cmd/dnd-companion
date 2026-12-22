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
- **Incantesimi**: catalogo SRD 5.1 italiano (319 incantesimi, gittate in
  metri, ricerca anche col nome inglese), preparati, lancio con consumo
  slot, CD e bonus attacco calcolati, incantesimi liberi.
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

Rigenerare il catalogo incantesimi (richiede `pdftotext` di poppler):
`node scripts/genera-catalogo-incantesimi.mjs`. Lo script scarica l'SRD 5.1
italiano ufficiale e abbina i testi agli slug/classi del catalogo SRD di
Open5e; in alternativa accetta un PDF locale con `SRD_IT_PDF=/percorso.pdf`.

## Attribuzioni

Questo lavoro include materiale del System Reference Document 5.1 (“SRD 5.1”)
di Wizards of the Coast LLC disponibile al sito
https://dnd.wizards.com/it/resources/systems-reference-document. L’SRD 5.1 è
concesso in licenza sotto l’Attribuzione 4.0 Internazionale di Creative
Commons disponibile al sito
https://creativecommons.org/licenses/by/4.0/legalcode.it.

Il catalogo degli incantesimi (`src/data/spellsSrd.json`, generato da
`scripts/genera-catalogo-incantesimi.mjs`) usa i testi dell'SRD 5.1 italiano;
slug, classi e nomi inglesi di ricerca provengono dal catalogo SRD di
[Open5e](https://open5e.com/).
