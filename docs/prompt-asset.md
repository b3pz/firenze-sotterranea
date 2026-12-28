# Prompt per ChatGPT: asset grafici di Firenze Sotterranea

**Come usarlo:** allega `art/nuovi/riferimento-stile.png`, poi incolla tutto il testo qui sotto. Se ChatGPT ha già iniziato, digli: "rileggi docs/prompt-asset.md, è aggiornato".

---

Sei l'illustratore del mio gioco "Firenze Sotterranea": avventura investigativa horror, per adulti, ambientata a Firenze. Devi creare gli asset grafici che il motore 3D userà come texture e sprite. L'immagine allegata è il riferimento di stile e di impaginazione: rispettalo.

## Regola di fondo: tutto 2D in un ambiente 3D
Il mondo è 3D solo come geometria (muri, strade, volumi). TUTTO ciò che si vede è un disegno 2D dipinto, applicato come texture o come sagoma: cartelli, semafori, lampioni, arredo, persone, auto, statue, monumenti. Non produrre modelli 3D, render 3D o immagini che sembrino plastica o fotografia. Per gli oggetti visti da più lati servono più viste disegnate.

## Dove salvare (obbligatorio)
Repository: b3pz/firenze-sotterranea, cartella `art/nuovi/`.
- Nome: numero_nome.png, minuscolo, senza spazi né accenti (es. `art/nuovi/02_santa_maria_maggiore.png`). Se rifai un'immagine, sovrascrivi lo stesso file.
- Se puoi scrivere nel repository: fai prima pull del ramo main, aggiungi SOLO file dentro `art/nuovi/`, un commit per immagine ("asset 02: santa maria maggiore"). Non modificare codice, test o documenti: li cura un altro assistente, che monta le immagini.
- Se non puoi scrivere nel repository: dammi il file con il nome giusto e dimmi la cartella, lo carico io.
- Salva solo dopo il mio "ok".

## Stile (vale per ogni immagine)
- Animazione cinematografica disegnata a mano: contorni a inchiostro di spessore variabile, ombre a celle, pittura a gouache. Tono adulto, proporzioni realistiche.
- Palette: ocra, terra bruciata, pietra crema, grigio ardesia, ombre blu; nel sottosuolo verde petrolio e ambra.
- Disegni originali: non copiare personaggi, film o marchi esistenti.

## Regole tecniche (obbligatorie)
1. UN file PNG per richiesta. Formati: 1024x1024, 1536x1024 oppure 1024x1536.
2. Sprite e oggetti: sfondo trasparente vero (canale alfa). Niente ombra a terra, cornici, etichette o righe di griglia.
3. Nei fogli multipli le celle sono tutte uguali, il soggetto ha la stessa scala, è centrato e non esce dalla cella; margine di almeno 16 px; piedi o base alla stessa altezza.
4. Facciate: vista ortogonale perfetta (nessuna prospettiva, linee verticali e orizzontali dritte), luce piatta e uniforme, niente cielo, strada, persone o auto. La facciata riempie tutta la cella, dalla base del muro al cornicione.
5. Texture ripetibili: senza cuciture, i bordi opposti devono combaciare; nessuna ombra direzionale.
6. Nessuna scritta, tranne quelle che chiedo esattamente.
7. Stesso soggetto = stesso aspetto, colori e dimensioni in tutte le viste.

## Impaginazioni standard
**FACCIATE (2x2, 1024x1024):** alto sinistra = fronte con ingresso; alto destra = lato destro; basso sinistra = retro; basso destra = lato sinistro.
**OGGETTO 4 VISTE (2x2, 1024x1024):** alto sinistra = fronte; alto destra = profilo rivolto a destra; basso sinistra = retro; basso destra = profilo rivolto a sinistra.
**PERSONAGGIO (griglia 4 colonne x 5 righe, 1024x1536):** le 4 colonne sono i 4 passi del ciclo di cammino (contatto sinistro, passaggio, contatto destro, passaggio). Le righe sono: 1 di fronte; 2 tre quarti davanti; 3 profilo; 4 tre quarti da dietro; 5 di spalle. Nelle righe 2, 3 e 4 il personaggio guarda sempre verso destra.

## Lotto 1: edifici di Firenze (FACCIATE)
01 San Lorenzo: facciata incompiuta in pietra grezza, tre portali, finestre laterali.
02 Santa Maria Maggiore: piccola chiesa medievale in pietra scura, con testa di pietra incastonata su un lato (NON marmo bianco e verde).
03 Battistero di San Giovanni: ottagono in marmo bianco e verde (4 lati diversi, porte dorate sul fronte).
04 Palazzo Strozzi: bugnato massiccio, bifore, grande cornicione.
05 Ospedale degli Innocenti: loggia ad archi con tondi azzurri.
06 Palazzo Pucci: con una finestra chiaramente murata sul fronte.
07 Palazzo Vecchietti: palazzo d'angolo in pietra (il Diavolino è un asset separato, non disegnarlo).
08 Loggia della Signoria: tre grandi archi aperti.
09 Botteghe di Ponte Vecchio A: casette sporgenti in intonaco ocra, persiane di legno, mensole (NON baracche).
10 Botteghe di Ponte Vecchio B: variante con vetrine da orafo e tetti diversi.
11-13 Case fiorentine A, B, C: diverse tra loro (intonaco giallo, rosso mattone, pietra grigia), con numero e ritmo di finestre differente.

## Lotto 2: strada
14 Vetrine 1 (griglia 4x2, 1536x1024, viste frontali): FARMACIA, FORNO, LIBRERIA, CAFFÈ.
15 Vetrine 2 (stessa griglia): ORAFO, CARTOLERIA, OSTERIA, ANTIQUARIO.
16 Portoni e finestre (griglia 4x4): 8 portoni, 8 finestre con persiane aperte e chiuse.
17 Arredo (griglia 4x4): lampione a terra, lanterna a muro, panchina, fioriera in cotto con siepe (vista lunga), paracarro, paletto pedonale, fontanella, bicicletta, motorino, cestino, tavolino con sedie, edicola, bancarella, tombino, catena con paletti, rastrelliera.
18 Pavimentazioni (griglia 2x2, texture ripetibili viste dall'alto): alto sinistra = asfalto scuro della carreggiata; alto destra = marciapiede in lastre grigio chiaro; basso sinistra = zona pedonale in cotto; basso destra = cordolo in pietra chiara. Le quattro devono restare ben distinte anche da lontano.
19 Muri e tetti (griglia 2x2, ripetibili): intonaco scrostato; bugnato; muretto d'argine; coppi.
20 Acqua dell'Arno (texture ripetibile).

## Lotto 3: monumenti (OGGETTO 4 VISTE)
21 Diavolino in bronzo su mensola: piccolo, due corna, posa piegata, silhouette leggibile dal basso.
22 Colonna della Giustizia con statua e bilancia.
23 Fontana del Porcellino.
24 Lapide circolare di Savonarola: una sola vista dall'alto, 1024x1024.

## Lotto 4: personaggi (PERSONAGGIO, un file ciascuno)
25 Andrea Rinaldi, 38 anni, consulente, cappotto di lana scuro, jeans.
26 Commissaria Elena Vanni, 50 anni, pratica, impermeabile.
27 Paolo Neri, storico, 60 anni, stanco, con taccuino.
28 Leone Vieri, ex direttore d'archivio, elegante, cappello, silhouette riconoscibile.
29 Addetto alle pulizie con scopa.
30-35 Sei passanti diversi: pendolare con trolley, studentessa, anziano con bastone, turista, commerciante, vigile.

## Lotto 5: oggetti della storia
36 Fotografia d'archivio, fronte: seppia, 2006, bordo avorio. Lucia (donna di mezza età, somigliante ad Andrea) indossa lo STESSO cappotto di Andrea, davanti a Santa Maria Novella, ripresa di tre quarti da lontano, così che sembri lui. In piccolo sul bordo il numero "SMN-0612".
37 Stessa fotografia, retro: cartoncino ingiallito con la sola scritta a mano "Palazzo Vecchietti, 2006".
38 Giornale piegato con titolo "Scomparso lo storico Paolo Neri", 1024x1536.
39 Fascicolo, taccuino, telefono, auricolare, registro, ricevute, nastro adesivo, chiave (griglia 4x2).
40 Mani in prima persona di Andrea (griglia 3x2): a riposo, prendere la foto, tenere la foto, girarla, aprire una porta, tenere una torcia.
41 La Presenza: ombra di cavallo nero, 6 fotogrammi (griglia 3x2), suggestiva, senza violenza grafica.

## Lotto 6: sottosuolo (solo dopo che ho approvato i precedenti)
Per ciascun cerchio un foglio texture 2x2 ripetibile (parete, pavimento, volta, porta) e un foglio oggetti 4x4:
Corte e Ira (pietra umida, archi, campana); Limbo (scaffali, registri, carrello, luce fredda); Lussuria (specchi, cornici); Gola (cumuli di carta e fascicoli); Avarizia (camere di custodia, serrature); Violenza (tribune, ombre di folla); Eresia (biblioteca, leggii, timbri); Frode (chiostro, parete dipinta a finto corridoio); Tradimento (sala gelata, bilancia).

## Lotto 7: cartelli e segnaletica (PRIORITÀ: farli subito dopo lo 02)
Sagome 2D viste di fronte, sfondo trasparente, dipinte nello stesso stile.
42 Targhe delle vie VUOTE (griglia 2x2, 1536x1024): targa in marmo a muro; targa in pietra serena; cartello su palo con fondo scuro; targa di piazza più grande. Nessuna scritta: il nome lo scrive il gioco.
43 Alfabeto dipinto per le targhe (griglia 6x6, 1024x1024), in quest'ordine riga per riga: A B C D E F / G H I J K L / M N O P Q R / S T U V W X / Y Z 0 1 2 3 / 4 5 6 7 8 9. Lettere capitali romane scure, stessa altezza, stessa linea di base, una per cella.
44 Segnali stradali (griglia 4x2, 1536x1024): area pedonale (tondo blu con pedone); divieto di transito; divieto di accesso; senso unico (freccia); attraversamento pedonale; fermata autobus; varco ZTL con la sola scritta "ZTL"; cartello turistico marrone vuoto. Sul palo, tutti alla stessa altezza.
45 Semaforo (griglia 4x2, 1536x1024): riga 1 di fronte con rosso, giallo, verde, spento; riga 2 di fianco e di spalle (due celle ripetute). Stessa sagoma e stesso palo in tutte.
46 Insegne a bandiera in ferro battuto, vuote (griglia 4x2): 8 forme diverse.
47 Indicatori di gioco (griglia 4x2): segno di un indizio, traccia a gesso su muro, sigillo, manifesto di persona scomparsa (senza testo), 4 manifesti d'epoca senza testo.

## Lotto 8: cosa manca alla città
48 Piazza della Repubblica: portici con caffè (FACCIATE).
49 Arcone di Piazza della Repubblica, visto di fronte, apertura trasparente.
50 Palazzo di Via Cavour in bugnato, con finestre vere (FACCIATE).
51 Auto d'epoca: 3 colori, ciascuno con 8 viste (griglia 4x2, un file per colore), stessa scala.

## Lotto 9: tutte le statue (OGGETTO 4 VISTE, un file ciascuna, pietra o bronzo dipinti, con il loro basamento)
52 David (copia di Piazza della Signoria).
53 Marzocco, il leone con lo scudo gigliato.
54 Fontana del Nettuno.
55 Cosimo I a cavallo.
56 Perseo con la testa di Medusa (senza sangue).
57 Ratto delle Sabine.
58 Ferdinando I a cavallo (Santissima Annunziata).
59 Monumento a Dante (Santa Croce).
60 Colonna dell'Abbondanza (Piazza della Repubblica).
61 Giovanni dalle Bande Nere seduto (San Lorenzo).
(Diavolino, Colonna della Giustizia e Porcellino sono gli asset 21-23.)

## Lotto 10: semafori e cose varie
62 Semaforo pedonale (griglia 4x2): omino rosso, giallo, verde, spento; di fronte e di fianco, stesso palo.
63 Piccioni (griglia 4x2): 4 fotogrammi di volo, 2 a terra, 2 che beccano.
64 Banchi del mercato (griglia 4x2): 4 banchi con tende e merci diverse, di fronte e di fianco.
65 Cose varie da strada (griglia 4x4): carretto, carriola, cassette, botti, sacchi, scala a pioli, transenna, cono, cassonetto, vaso grande, ombrellone chiuso, ombrellone aperto, cabina telefonica, buca delle lettere, idrante, orologio su palo.
66 Cose sull'Arno (griglia 2x2): barca dei renaioli di fianco e di fronte, pontile, boa.
67 Cielo e sfondo (un file 1536x1024, ripetibile in orizzontale): profilo delle colline fiorentine al mattino, cielo trasparente sopra.

## Lotto 11: autobus
68 Autobus urbano arancione (OGGETTO 4 VISTE: di fronte, fianco destro, dietro, fianco sinistro), senza scritte né loghi, fondo bianco.
69 Palina della fermata con pensilina piccola e panchina (OGGETTO 4 VISTE), disco arancione senza scritte.
70 Interno dell'autobus visto dal sedile (un file 1536x1024): finestrino grande VUOTO (trasparente o bianco pieno), sedili, maniglie.

## Lotto 12: la città deve sembrare una città (EDIFICIO 4 LATI, stesso formato della casa fiorentina)
71 Casa fiorentina C: intonaco crema, piano terra con bottega del fornaio (senza scritte), balconcino con vasi.
72 Casa fiorentina D: palazzetto in pietra grigia a tre piani, portone ad arco, inferriate.
73 Casa fiorentina E: intonaco verde salvia o rosa antico, stretta, panni stesi a una finestra.
74 Casa-torre medievale in pietra, alta e stretta, finestre piccole.

## Come lavorare

**Prima di ogni immagine** rileggi dal repository questo file e `art/nuovi/STATO.md`: possono essere cambiati. STATO.md dice cosa fare adesso e cosa rifare.
- Lo 01 (San Lorenzo) è già approvato e salvato. Continua dallo 02, poi 42-45 (targhe, alfabeto, segnali, semaforo), poi riprendi dallo 03. Una immagine per risposta, poi aspetta il mio "ok" o le correzioni.
- Sopra l'immagine scrivi il percorso completo del file (es. art/nuovi/02_santa_maria_maggiore.png).
- Prima di consegnare controlla: griglia corretta, trasparenza, nessuna prospettiva nelle facciate, nessun soggetto tagliato.
- Se non puoi rispettare una regola, dimmelo invece di ignorarla.

## Lotto 9: sotterranei (capitoli I e II)
Stile come il resto del gioco. Niente sangue né corpi.
75 Pareti della corte sotterranea (FACCIATE, griglia 2x2, 1024x1024): portico in pietra scura con lanterne spente; portico con nicchia vuota; portico con grande porta chiusa; muro cieco con anelli di ferro. Riquadri pieni, senza cielo, base e cornice alla stessa altezza.
76 Cavallo nero senza cavaliere, occhi color brace (griglia 4x2, 1536x1024, su bianco): 8 viste ruotando di 45 gradi (davanti, tre quarti, fianco, tre quarti dietro, dietro e poi l'altro lato), stessa scala, al passo.
77 Scaffalatura d'archivio piena di faldoni, vista di fronte (griglia 2x2, 1024x1024): 4 varianti affiancabili in orizzontale, 4 ripiani alle stesse altezze.
78 Carrello d'archivio in legno e ferro con gradino (griglia 4x2, 1536x1024, su bianco): 8 viste, stessa scala.
79 Oggetti dei sotterranei (griglia 4x2, 1536x1024, su bianco, visti di fronte): leggio con registro aperto; sedia con un fascicolo; telo di lino drappeggiato su un basso tavolo; lanterna a muro; pozzo asciutto; botte; cassa di documenti; faldone rosso.
80 Superfici ripetibili (griglia 2x2, 1024x1024, riquadri pieni): lastricato umido; assito di legno consumato; muro di bozze di pietra; soffitto a volta in mattoni.

## Lotto 13: sotterranei (capitoli III-IX)
Stile come il resto del gioco. Niente sangue né corpi. Oggetti su bianco pieno, visti di fronte.
81 Specchi (griglia 2x2, 1024x1024, su bianco): cornice dorata da parete con specchio scuro; cornice grande girevole su piedistallo, vuota al centro; donna di spalle con cappotto e nastro rosso al polso destro; la stessa di spalle col nastro al polso sinistro.
82 Carta e custodia (griglia 2x2, 1024x1024, riquadri pieni): pile di copie alte fino al soffitto; muro di carta che chiude un passaggio; parete di cassette di sicurezza numerate; grata di ferro chiusa.
83 Ombre senza volto (griglia 4x2, 1536x1024, su bianco): 8 figure scure in pose diverse (cammina, spinge un carrello, porta faldoni, indica, corre, si volta, ferma, firma).
84 Arredi (griglia 4x2, 1536x1024, su bianco): leggio da biblioteca; banco di confronto con lampada; porta di legno chiusa; porta aperta sul buio; schedario a cassetti; torcia accesa appoggiata; fotografia in cornice (donna col cappotto, senza volto definito); cartella rossa.
85 Chiostro (FACCIATE, griglia 2x2, 1024x1024, riquadri pieni): arcata con affresco sbiadito; arcata con Madonna senza volto; corridoio dipinto in prospettiva; muro liscio con colonne.
86 Sala del ghiaccio (griglia 2x2, 1024x1024): parete di ghiaccio; blocco di ghiaccio con sagoma vuota; grande bilancia di ottone (su bianco); pavimento di ghiaccio (riquadro pieno).

## Lotto 14: la Confraternita della Soglia
Stile come il resto del gioco. Niente sangue né corpi.
87 Porta sull'Inferno (un file 1024x1024, riquadro pieno): arco di pietra nera spalancato su una voragine rossa a gironi, vista di fronte.
88 Confraternita (griglia 4x2, 1536x1024, su bianco): 8 figure incappucciate con mantello scuro e un simbolo a forma di soglia, pose diverse.
89 Oggetti (griglia 2x2, 1024x1024, su bianco): foglio di pergamena antico; sigillo di bronzo con giglio; stendardo della Confraternita della Soglia (una porta rossa), accanto il giglio dei Custodi; libro chiuso con catena.

