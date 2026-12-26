# Produzione visiva e sonora

## Regole comuni

Ambienti percorribili in 3D con collisioni, porte utilizzabili e punti di riferimento visibili. Superficie in scala umana, dungeon con altezza e larghezza leggibili. Materiali separati per pietra serena, intonaco, legno, metallo, vetro e pavimento bagnato. Evitare immagini piatte usate come interi corridoi. Sprite dei personaggi secondari con direzioni coerenti e cicli di cammino. Modelli tridimensionali per oggetti esaminabili.

## Schede delle zone

| Zona | Scenografia e luce | Oggetti e animazioni |
|---|---|---|
| Stazione | Binari, pensiline, atrio luminoso, vista del piazzale | Trolley, tabelloni, addetto, pendolari, treno in arresto |
| Piazzale | Pietra grigia, facciata, palo in primo piano | Foto staccabile e ruotabile, nastro, passanti |
| Vecchietti | Angolo di palazzo, pietra e bronzo, luce naturale | Diavolino, vetrina riflettente, telefono, scala immaginaria |
| Corte | Pietra umida, archi, ombre laterali | Porta, campana lontana, presenza fuori campo |
| Limbo | Scaffali, corsia centrale, luce fredda | Carrello, registri, etichette leggibili |
| Lussuria | Specchi, cornici, luce radente | Riflessi allineabili, campana, leve |
| Gola | Carta e scaffali in eccesso | Fascicoli duplicati, carrello, fogli mossi |
| Avarizia | Ponte e camere di custodia | Ricevute, serrature sceniche, registro |
| Violenza | Piazzale sotterraneo e tribune | Ombre di folla, tre punti di vista, porte di fuga |
| Eresia | Biblioteca di pietra | Leggii, verbali, timbri confrontabili |
| Frode | Chiostro e affresco fittizio | Luce radente, parete dipinta, pianta |
| Tradimento | Sala fredda con bilancia | Registro, taccuino di Neri, uscita e segnali di soccorso |

## Sprite e personaggi

- Andrea, prima persona. Mani destra e sinistra, maniche del cappotto, jeans e scarpe coerenti con il corpo. Pose neutra, cammino, corsa, presa, rotazione foto, apertura porta, torcia. Corpo visibile guardando in basso.
- Elena. Fronte, tre quarti, profilo, retro. Stati fermo, conversazione e cammino. Voce e ritratto nel collegamento.
- Virgilio. Ritratto nel taccuino e onde del collegamento. Stati disponibile, silenzioso, collegamento disturbato.
- Neri. Quattro direzioni, fermo, cammino lento, seduto, alzarsi. Espressioni stanche e vigili.
- Vieri. Quattro direzioni, fermo, cammino, gesto di indicare. Silhouette riconoscibile.
- Bellini e Santi. Ritratti dei fascicoli e oggetti personali. Le scene sono suggerite con composizione, senza dettagli grafici.
- Addetto e due viaggiatori. Quattro direzioni, cammino, attesa, trolley e pulizia sincronizzata.
- Presenza. Ombra separata dalla geometria, movimento leggibile, segnali sonori e visivi. Nessun lampo obbligatorio.

## Audio e accessibilità

Ambiente della stazione, passi su pietra, pioggia, campana, zoccoli e auricolare su tracce distinte. Volume regolabile, sottotitoli per dialoghi e suoni importanti, indicatori visivi direzionali, riduzione oscillazione e tremolio. Nessun enigma richiede esclusivamente l'udito.

## Verifica delle risorse

Controllare silhouette e proporzioni tra pose, orientamento delle mani, appoggio dei piedi, trasparenze e illuminazione. Provare gli sprite in movimento da più angoli. Per ogni oggetto verificare leggibilità, presa, collisioni e ritorno al mondo.

## Specifiche per il primo lotto

| Risorsa | Formato previsto | Dettagli da verificare |
|---|---|---|
| Foto del 2006 | Texture fronte e retro 2048 px | Cappotto di Lucia, numero di catalogo, data sul retro |
| Diavolino | Modello 3D con materiale bronzo | Silhouette leggibile dal basso e dai due lati |
| Mani | Mesh con ossa o sprite trasparenti | Presa, rotazione, rilascio, nessuna compenetrazione |
| Pedoni | Atlanti PNG/WebP trasparenti | 4 direzioni, 8 fotogrammi per ciclo, piedi allineati |
| Addetto | Atlante o modello animato | Cammino, pulizia, sosta, svolta |
| Presenza | Mesh o ombra animata | Segnali visivi coerenti con posizione e distanza |
| Suoni | File separati compressi | Ambiente in loop, passi, zoccoli, campana, voce |

## Percorsi e condizioni di uscita

- Stazione e piazzale. Dal binario si raggiunge l'atrio e poi il palo. Il retro della foto si sblocca ruotandola. È sempre possibile tornare al fascicolo.
- Palazzo Vecchietti. Tre punti di osservazione conducono alla vetrina. Confrontando i contorni della foto del fascicolo si individua il riflesso della scala. Virgilio offre fino a tre suggerimenti.
- Corte e Limbo. Il carrello copre il ripiano 06. Le schede 05 e 07 indicano il vuoto. Spostando il carrello si trova la pagina di Neri.
- Lussuria. I due specchi riportano una figura con un dettaglio invertito. Ruotare la cornice fino a sovrapporre i segni sul pavimento apre il varco.
- Gola. Le copie hanno numeri di revisione. Ordinare i tre originali in ordine crescente libera il passaggio.
- Avarizia. Il registro di uscita contraddice la ricevuta di ingresso. Confrontare i numeri rivela il trasferimento del 2006.
- Violenza. Tre visuali mostrano la sequenza della folla. Dopo la ricostruzione il percorso illuminato conduce al riparo. La presenza segue regole di rumore e distanza. Il fallimento riporta all'ultimo riparo.
- Eresia. Le copie del verbale differiscono nella data. Il registro dei trasferimenti identifica la versione alterata.
- Frode. Una luce portatile mostra il bordo dipinto del falso corridoio. La segnalazione e il catalogo chiariscono la foto.
- Tradimento. Il taccuino permette di affiancare segnalazione, registro e verbale. Le prove inviate a Vanni sbloccano la ricostruzione finale.

## Indicazioni di regia

Il primo lotto comprende solo stazione, piazzale, angolo di Palazzo Vecchietti e corte. Ogni zona deve avere un'uscita visibile, un ritorno percorribile e un percorso alternativo quando serve al puzzle. La scala e il dungeon sono inventati. Per le fughe prevedere corsa automatica opzionale, resistenza leggibile e ripresa rapida al riparo.
