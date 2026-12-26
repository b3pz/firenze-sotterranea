# Firenze Sotterranea

Avventura investigativa horror ambientata a Firenze. Il Capitolo Zero presenta una prima versione illustrata gotica con tre scene interattive.

## Gioca

[Apri il capitolo su GitHub Pages](https://b3pz.github.io/firenze-sotterranea/)

Clicca o tocca i punti sulla scena. Le frecce selezionano i punti, Spazio o E li attiva. Il taccuino conserva gli indizi e Virgilio offre suggerimenti. Il menu permette di ricominciare.

La versione illustrata usa inquadrature fisse con navigazione reversibile. Il precedente motore tridimensionale resta nei sorgenti `src/renderer.js`, `src/geometry.js` e `src/world.js` per esperimenti futuri. I fondali sono interpretazioni artistiche della stazione.

## Sviluppo

Serve Node.js 20 o superiore.

```sh
npm run dev
npm test
npm run build
```

Il server locale è disponibile su http://localhost:5173. La build crea `dist/index.html` e `play.html` con immagini incorporate. GitHub Actions pubblica automaticamente la build su Pages.
