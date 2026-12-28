# Correzioni del 28/12/2026

Da leggere prima di continuare a lavorare sul progetto.

- Chiuso solo l'Oltrarno oltre Ponte Vecchio; le altre zone senza capitoli restano esplorabili (scelta voluta, per non rendere ovvio il percorso). Elenco in `closedStreets`, `src/geometry.js`.
- Si cammina solo su strade aperte, piazze e Ponte Vecchio; muretti sui bordi.
- I cartelli prendono il nome dalla propria via (`signLabel`).
- Lungarni spostati sulla riva; Via dei Pucci e Calimala ridisegnate, tolta Via dei Pecori.
- Spostamento rapido: dalla mappa si torna ai luoghi già risolti.
- Santa Maria Maggiore in pietra, botteghe dipinte sul Ponte Vecchio, angoli scuri del Duomo, mensola del Diavolino.
- Prologo: la foto ora mostra qualcuno con il cappotto del protagonista; titoli "Capitolo Zero".
- `art/nuovi/01_san_lorenzo.jpg`: facciata approvata, non ancora montata (serve un quinto riquadro nell'atlante delle facciate).

Non toccato: la pagina principale 2.5D (`index.html`), che resta rotta.

## Urbanistica (regole da mantenere)

- Solo due tipi di strada: `trafficNames` (carreggiata) e tutto il resto zona pedonale.
- Carreggiata: asfalto (materiale 44), mezzeria, cordolo, marciapiede grigio (43.1).
- Zona pedonale e piazze: cotto (43.3), senza auto; paletti e cartello PEDONALE agli ingressi.
- Strisce, semafori e ingressi sono calcolati in `urbanLayout`: non disegnarli a mano.
- I confini sono fioriere, non muretti.
