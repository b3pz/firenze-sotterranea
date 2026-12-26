# Firenze Sotterranea

Avventura investigativa horror ambientata a Firenze. Il Capitolo Zero usa un motore WebGL tridimensionale con superfici dipinte ricostruite in profondità per la resa 2.5D.

## Gioca

[Apri il Capitolo Zero](https://b3pz.github.io/firenze-sotterranea/?v=3)

- WASD per muoverti nello spazio.
- Frecce o trascinamento del mouse per ruotare la visuale.
- Spazio o E per interagire.
- Shift per accelerare, Tab per il taccuino, H per Virgilio.
- Nei dialoghi le frecce selezionano le opzioni e Spazio o Invio confermano.
- Su touch usa il joystick e trascina la visuale.

Le immagini vengono distribuite su superfici con profondità stimata. Le viste frontali, laterali e inverse accompagnano la rotazione. Geometria, collisioni, personaggi e movimento sono gestiti dal motore 3D. Le viste laterali opposte condividono una tavola specchiata. Restano da rifinire la continuità fra viste e le animazioni dei personaggi.

## Sviluppo

Node.js 20 o superiore.

```sh
npm run dev
npm test
npm run build
```

La build produce `dist/index.html` e `play.html` con immagini incorporate. GitHub Actions pubblica la build su Pages. Le tavole sono interpretazioni artistiche della stazione.
