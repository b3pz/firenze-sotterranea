# Firenze Sotterranea

Avventura investigativa horror ambientata a Firenze. Il Capitolo Zero è un prototipo in prima persona con movimento tridimensionale, indizi da esaminare e un percorso narrativo giocabile.

## Avvio locale

Serve Node.js 20 o superiore.

```sh
npm run dev
```

Apri l'indirizzo mostrato dal server. In alternativa apri `play.html` direttamente nel browser.

## Controlli

- WASD o frecce verticali per muoverti.
- Mouse trascinato o frecce orizzontali per orientare la visuale.
- E o Spazio per interagire.
- Shift per accelerare.

Su touch sono disponibili comandi a schermo. Il menu contiene aiuto e ripristino.

## Sviluppo

```sh
npm test
npm run build
```

La build genera `play.html`. Il workflow GitHub Pages pubblica il capitolo da `main` quando Pages è configurato con GitHub Actions.

La grafica giocabile è ancora un prototipo geometrico. La direzione gotica adulta è documentata in `docs/direzione-artistica.md` e illustrata in `public/concept/atrio-gotico-v1.jpg`.
