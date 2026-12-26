# Direzione artistica — proposta v1

Riferimento estetico indicato dal team: animazione cinematografica tradizionale di Don Bluth. Sviluppiamo personaggi, ambienti e composizioni originali per Firenze Sotterranea.

## Linguaggio visivo

Contorni a inchiostro con spessore variabile, silhouette leggibili, volumi disegnati a mano, ombre a celle e fondali dipinti a gouache. Anatomia credibile con gesti espressivi. Il mistero cresce attraverso luce, prospettiva e movimento. Evitare proporzioni infantili, contorni uniformi e superfici plastiche.

## Colore e luce

- Stazione, mattina — pietra crema, grigio ardesia, luce diffusa. Figure in movimento naturale.
- Centro storico — ocra, terra bruciata, blu nelle ombre. Mantenere leggibili le facciate.
- Corte — verde petrolio e ambra delle lampade. Le zone percorribili restano visibili.
- Dungeon — contrasti progressivi, con un colore dominante diverso per cerchio. Gli indizi si distinguono anche per forma.

## Tecnica

Geometria 3D per collisioni, profondità e movimento libero. Materiali dipinti e fondali a livelli dove la distanza lo consente. Sprite trasparenti con illuminazione coerente e cambi di direzione controllati. Per i personaggi vicini alla camera valutare modelli riggati con resa a celle. Mani in prima persona con pose dedicate.

## Sprite

Ogni personaggio richiede una scheda con palette, silhouette, proporzioni, viste fronte, tre quarti, profilo e retro. Per il cammino prevedere 8 fotogrammi per direzione come primo obiettivo. Preparare sosta, svolta, conversazione e gesti. Piedi ancorati al suolo, trasparenza reale, margini coerenti e pivot registrato. Le pose generate sono riferimenti da ripulire e verificare in sequenza.

## Tavola di riferimento

![Concept del piazzale](../art/concept/stazione-piazzale-v1.jpg)

Concept generato per la direzione artistica. La stazione è una reinterpretazione visiva. Per il modello definitivo verificare fotografie e planimetrie autorizzate della vera Santa Maria Novella. La tavola non è un fondale interattivo.

## Prompt della tavola

Revise an original 2D hand-painted gothic animation game concept. Keep traditional ink outlines, cel shading and painterly gouache texture. Outside Florence Santa Maria Novella railway station, long low 1930s Italian rationalist modernist façade, flat roof, travertine stone rectangular bands and broad glass entrance. First person hand in a dark wool coat reaching for a small printed archival photograph taped to a street pole. The photograph depicts a middle-aged woman wearing the same coat. Overcast morning, commuters, muted ochre and slate blue, mature hand-drawn animated feature aesthetic. Wide cinematic frame, no text or UI.

## Primo test

Realizzare un breve percorso dalla stazione al palo. Verificare che il fondale dipinto regga rotazione e traslazione, che i pedoni cambino angolo senza scatti e che la mano raggiunga la foto. Approvare una scena in movimento prima di estendere lo stile a tutti i cerchi.

## Riferimenti della stazione

Le fotografie fornite dal team mostrano binari con pensiline, atrio con pavimento a fasce chiare e rosse, copertura vetrata, parete dipinta e orologio, oltre alla facciata esterna orizzontale. Questi elementi guidano la ricostruzione.

![Concept illustrato dell'atrio](../art/concept/interno-smn-v1.jpg)

La nuova tavola studia luce, materiali e prospettiva dell'atrio. La disposizione di negozi, dipinti, segnaletica e persone è interpretata. Verificare misure e posizioni prima della modellazione. Le foto di riferimento non sono incluse nel repository.

Il prompt ha richiesto una scena originale in prima persona con animazione tradizionale disegnata, fasce del pavimento, orologio, copertura vetrata, pendolari e luce mattutina, usando le cinque foto come riferimenti architettonici.

## Scene illustrate v2

Fondali giocabili in `public/scenes/`, generati con lo strumento integrato per immagini e compressi in JPEG. La navigazione usa punti interattivi su tre inquadrature fisse.

Prompt di produzione, in sintesi

- Banchina di Santa Maria Novella, treno a sinistra, panca con fascicolo a destra, gouache e chiaroscuro gotico adulto.
- Atrio con pavimento a fasce, lucernario, orologio e uscita centrale, prospettiva ad altezza occhi.
- Piazzale con facciata modernista e fotografia fissata al palo, luce mattutina, ombre fredde.
- Stampa fotografica seppiata di una strada fiorentina, bordo avorio, vista frontale.

Le architetture sono interpretazioni artistiche. Le immagini non sono planimetrie né fotografie documentarie.

## Resa 2.5D

Il motore WebGL conserva coordinate, collisioni e visuale libera. Ogni zona dispone di una vista frontale, una inversa e una laterale. Le superfici dipinte sono triangolate con profondità stimata e si spostano rispetto alla camera. La vista laterale opposta è specchiata come soluzione provvisoria. Il passaggio tra zone e direzioni richiede ancora rifiniture artistiche.
