# Enigmi e finali — specifica di progetto v1

Tutti gli elementi necessari sono presenti nell'area o nel taccuino. Le soluzioni non richiedono conoscenze di Dante o di Firenze. I codici qui sotto sono esempi fissi per il primo prototipo. Ogni enigma registra gli indizi osservati. Gli aiuti sono richiesti dal giocatore. Le scelte errate danno un riscontro e consentono un nuovo tentativo.

## Zero — L'ultimo arrivo

**Obiettivo** — Capire dove andare dalla stazione.

1. Sul treno si legge il fascicolo e si nota l'appunto di Neri.
2. Vanni conferma l'incarico. Virgilio può spiegare il riferimento storico.
3. Sul piazzale una fotografia è fissata a un palo. La mano la stacca e la gira.
4. Sul retro sono scritti Palazzo Vecchietti e la data del 2006.

**Soluzione** — Girare la foto e selezionare l'indirizzo nel taccuino. Il cappotto è un indizio, non serve riconoscere Lucia. **Aiuto** — Virgilio suggerisce di esaminare entrambi i lati. **Errore** — La foto resta disponibile. **Implementazione** — Oggetto ruotabile con due facce e un punto interattivo.

## I — Ira, il Diavolino

**Obiettivo** — Trovare l'accesso alla corte.

**Indizi** — Una foto del fascicolo mostra la vetrina e l'angolo del palazzo. Da due posizioni segnate a terra il riflesso mostra parti diverse della scala. Gli zoccoli precedono il passaggio della presenza.

**Soluzione** — Spostarsi sul secondo punto di osservazione e allineare il bordo della scala al riflesso. Un varco immaginario si apre. La presenza si annuncia e si evita raggiungendo il riparo illuminato. **Aiuto** — Virgilio indica prima la vetrina, poi il punto di osservazione. **Errore** — Il riflesso rimane disallineato e il riparo resta accessibile. **Implementazione** — Superficie con immagine controllata e verifica di posizione, senza riflessione in tempo reale.

## II — Limbo

**Obiettivo** — Trovare la pagina di Neri.

**Indizi** — Sullo scaffale i fascicoli 05 e 07 delimitano uno spazio nascosto. Il registro elenca il 06 tra i due.

**Soluzione** — Spostare il carrello davanti allo spazio e prendere il 06. Dentro c'è la pagina di Neri. **Aiuto** — Il registro evidenzia il numero mancante. **Errore** — Gli altri fascicoli riportano contenuto leggibile e possono essere riposti. **Implementazione** — Movimento vincolato del carrello e stato di raccolta.

## III — Lussuria

**Obiettivo** — Distinguere il riflesso dalla figura che lo imita.

**Indizi** — La figura reale porta un nastro sul polso destro. Uno specchio inverte il lato. Sul pavimento sono visibili due segni di allineamento e una freccia sulla cornice mobile.

**Soluzione** — Ruotare la cornice fino a sovrapporre i due segni. Il rintocco e un bordo luminoso confermano l'allineamento. **Aiuto** — Virgilio indica il nastro e poi la cornice. **Errore** — La rotazione resta reversibile. **Implementazione** — Tre posizioni della cornice e immagini corrispondenti.

## IV — Gola

**Obiettivo** — Ricostruire la sequenza di revisioni.

**Indizi** — Cinque fascicoli riportano revisioni 1, 2, 2, 3, 3. Solo tre hanno il timbro originale e una data coerente. Le copie sono marcate come tali sul retro.

**Soluzione** — Scegliere gli originali 1, 2 e 3 e ordinarli per revisione. Il carrello viene liberato e apre il passaggio. **Aiuto** — Virgilio invita a leggere i timbri. **Errore** — La scheda segnala quale documento è una copia. **Implementazione** — Selezione ordinata di tre elementi.

## V — Avarizia

**Obiettivo** — Collegare i due omicidi al trasferimento del 2006.

**Indizi** — La ricevuta A registra ingresso 14, uscita 18. Il registro mostra il trasferimento 14 verso il deposito B. Il fascicolo C riguarda un anno diverso.

**Soluzione** — Affiancare ricevuta A e registro del deposito B e selezionare il numero 14. Vanni confronta la copia con i dati acquisiti e conferma il ruolo di Vieri. **Aiuto** — Il taccuino mette in evidenza i campi confrontabili. **Errore** — Il confronto resta aperto. **Implementazione** — Campi strutturati e corrispondenza di identificatori.

## VI — Violenza

**Obiettivo** — Ricostruire l'ordine degli eventi e raggiungere il riparo.

**Indizi** — Tre visuali mostrano una porta aperta, il trasferimento e l'allarme. Il registro riporta ingresso alle 16:10, trasferimento alle 16:25, allarme alle 16:40.

**Soluzione** — Ordinare ingresso, trasferimento, allarme. Si apre la fuga verso la luce verde. Shift accelera, la resistenza si recupera camminando. La presenza segue distanza e rumore con segnali visivi e sonori. **Aiuto** — Vanni conferma l'ordine documentale se richiesta. **Errore** — La fuga riparte dal riparo senza perdere le prove. **Implementazione** — Tre eventi ordinabili, percorso con punti di riparo e minaccia a stati.

## VII — Eresia

**Obiettivo** — Identificare il verbale alterato.

**Indizi** — Due copie riportano date differenti. Il registro originale e la ricevuta d'archivio concordano sulla data del 12 novembre 2006. La copia B riporta il 14.

**Soluzione** — Selezionare B come copia alterata e allegare il registro come prova. Virgilio corregge la propria precedente lettura. **Aiuto** — Evidenziare le date nel taccuino. **Errore** — Il sistema mostra quali documenti sono ancora in conflitto. **Implementazione** — Confronto di campi, nessuna interpretazione libera del testo.

## VIII — Frode

**Obiettivo** — Ritrovare la segnalazione di Lucia e identificare la foto.

**Indizi** — La pianta mostra una parete piena. La luce radente rivela la cornice del falso corridoio. Dietro un pannello scenico si trovano la segnalazione e il catalogo con lo stesso numero della foto.

**Soluzione** — Illuminare il bordo e aprire il pannello indicato. Confrontare il numero di catalogo identifica Lucia nella fotografia. **Aiuto** — Virgilio suggerisce di verificare la profondità. **Errore** — La parete non si danneggia e si può riprovare. **Implementazione** — Interazione torcia e zona evidenziata quando illuminata.

## IX — Tradimento

**Obiettivo** — Trovare Neri, comunicare la posizione e ricostruire la falsificazione.

**Indizi** — Segnalazione di Lucia, registro dei trasferimenti e verbale alterato collegano Vieri alla manipolazione. Il taccuino di Neri indica la stanza assente dalla pianta.

**Soluzione** — Selezionare i tre documenti, confrontare la data e comunicare a Vanni la stanza mancante. Vanni coordina il soccorso. Il giocatore sceglie se trasmettere il dossier completo o chiedere ulteriori verifiche prima di formulare l'accusa. **Aiuto** — Virgilio riepiloga gli elementi già raccolti. **Errore** — Una conclusione incompleta rimane provvisoria e consente di tornare alle prove. **Implementazione** — Stato degli indizi e condizioni di finale.

## Finali

- **La verità agli atti** — Tre prove verificate e posizione comunicata. Neri viene soccorso e il dossier sostiene la responsabilità di Vieri.
- **Il fascicolo aperto** — Posizione comunicata, prove incomplete o accusa rinviata. Neri viene soccorso, Vieri resta sotto indagine e il gioco mostra i documenti mancanti.
- **La rettifica** — Il giocatore aveva accusato Lucia sulla base della foto e corregge l'accusa dopo aver trovato il catalogo. Il dossier registra la rettifica. Questo epilogo si combina con uno dei due esiti precedenti.

Nessun finale richiede di abbandonare una persona in pericolo. Dopo i titoli è possibile rientrare dal punto di controllo precedente.

## Collaudo con persone

Provare ogni enigma con almeno una persona che non conosce la soluzione. Annotare tempo, tentativi e aiuti richiesti. Se una soluzione viene capita solo dopo una spiegazione esterna, riscrivere gli indizi. Testare tastiera, contrasto, sottotitoli, assenza di audio e riduzione del movimento. Le fughe vanno provate a diverse frequenze di aggiornamento e con corsa assistita.

Questa è una specifica implementabile. La difficoltà e il ritmo richiedono prove nel prototipo 3D.
