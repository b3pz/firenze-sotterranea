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


## Lotti 15-18: niente più oggetti disegnati dal codice
Obiettivo: tutto ciò che si vede o si tocca è un disegno 2D dentro il mondo 3D. Stile come il resto del gioco, niente sangue né corpi, NIENTE scritte dentro le immagini (i testi li mette il gioco). "Su bianco" = bianco pieno uniforme, soggetto intero, nessuna ombra a terra, nessun soggetto che tocca i bordi della sua casella. Il nome del file è quello scritto, in art/nuovi/.

### Lotto 15: inventario, ritratti, fumetti
90_icone_oggetti_a.png (griglia 4x4, 1024x1024, su bianco), nell'ordine: vetro di specchio; frammento di carta strappata; manovella di ottone; lanterna smontata; ampolla d'olio; lente di vetro colorato; foglio di carta velina; matita grassa / bastone di legno; striscia di stoffa; scatola di fiammiferi; pezzo di pianta disegnata; foglio di pergamena antico; disco di bronzo con giglio; lanterna accesa; torcia accesa.
91_icone_prove.png (griglia 4x2, 1536x1024, su bianco): cartella rossa; registro rilegato; fotografia in cornice di donna col cappotto; lettera piegata con sigillo; verbale timbrato; mazzo di ricevute; taccuino di pelle; borsa a tracolla.
92_ritratti_a.png (griglia 4x2, 1536x1024, su bianco, mezzo busto frontale, stessa scala): Andrea Rinaldi neutro, pensieroso, allarmato, deciso / Elena Vanni neutra, preoccupata, severa, sollevata. Gli stessi volti di 25 e 26.
93_ritratti_b.png (stesso formato): Paolo Neri stanco, spaventato, sollevato, che spiega / Leone Vieri calmo, sorriso freddo, furioso, sconfitto. Gli stessi volti di 27 e 28.
94_ritratti_c.png (stesso formato): Virgilio (Davide Serra, storico anziano con auricolare e occhiali) neutro, ironico, serio, preoccupato / Lucia Rinaldi (col cappotto di Andrea) serena, seria; poi un addetto alle pulizie, un commerciante.
95_fumetto_e_pannelli.png (griglia 2x2, 1024x1024, su bianco): nuvoletta di dialogo in pergamena, rettangolare, angoli decorati, centro liscio, con codina in basso a sinistra; targhetta vuota per il nome; pannello inventario in cuoio con bordo di ottone, centro liscio; casella vuota dell'inventario.

### Lotto 16: enigmi, parti che ruotano (viste di fronte, centrate esattamente nel riquadro)
96_sigillo_anelli.png (un file 1024x1024, su bianco): disco di bronzo perfettamente circolare visto di fronte, con un grande giglio e tre fasce concentriche ben distinte; il giglio attraversa tutte le fasce. Il gioco lo taglia in anelli e li ruota.
97_anelli_corridoio.png (stesso formato): disco circolare con un corridoio dipinto in prospettiva, con lanterne; non simmetrico.
98_ghiere.png (griglia 5x2, 1500x600, su bianco): rullo di ottone di una combinazione con le cifre da 0 a 9 (qui le cifre servono), una per casella, tutte uguali.
99_manovella.png (griglia 4x2, 1536x1024, su bianco): manovella di ottone vista di fronte, perno al centro della casella, ruotata di 45 gradi ogni volta.
100_specchio_girevole.png (griglia 4x2, 1536x1024, su bianco): specchio su piedistallo visto ruotando di 45 gradi alla volta (8 viste complete), stessa scala.
101_bilancia_pezzi.png (griglia 2x2, 1024x1024, su bianco): colonna con base; braccio orizzontale da solo; un piatto con le catene; un plico di documenti da mettere sul piatto.
102_documento_verbale.png (un file 1536x1024): pagina ingiallita di verbale, con righe di scrittura illeggibile, timbro rosso e firma, riempie tutta l'immagine. Diventa un puzzle 3x2: dettagli diversi in ogni sesto.
103_pianta_deposito.png (stesso formato): pianta antica di un deposito, SEI stanze in griglia 3x2 con dettagli diversi.
104_velina_e_copia.png (griglia 2x1, 1536x768): copia di un verbale con un riquadro vuoto al centro per la data; foglio di velina semitrasparente con un riquadro blu uguale.
105_banco_e_quadranti.png (griglia 2x2, 1024x1024): banco da lavoro di legno visto dall'alto; cassetta di ferro chiusa con quattro finestrelle vuote; la stessa aperta; pannello di legno con quattro fessure.
106_parti_lanterna_torcia.png (griglia 4x2, 1536x1024, su bianco): corpo di lanterna vuoto; lanterna con olio; lanterna completa accesa; lente verde / bastone; bastone con stoffa; con olio; torcia accesa.

### Lotto 17: arredi e effetti nelle stanze (su bianco, di fronte)
107_tavoli.png (griglia 2x2, 1024x1024): tavolino con carte; tavolo con tre fogli; tavolo del giudizio con pianta; sgabello con scatola di documenti.
108_ponte_e_colonne.png (griglia 4x2, 1536x1024): pilastrino di pietra con sfera; colonna del chiostro; lanterna a muro accesa calda; lanterna a muro accesa verde / nicchia-riparo di pietra con luce verde; lanterna spenta; fascio di luce dorata orizzontale; foglio che cade.
109_segni_a_terra.png (griglia 2x2, 1024x1024, visti DALL'ALTO): pedana girevole di pietra; segno dorato; cerchio verde di riparo; macchia del sigillo rosso.
110_presenza.png (griglia 4x2, 1536x1024): nube nera di ombre e demoni con due occhi di brace, 8 fotogrammi animati.
111_soffitti_e_pareti.png (griglia 2x2, 1024x1024, riquadri pieni ripetibili): volta scura in pietra; parete di bozze per la camera della folla; soffitto a cassettoni consumato; pavimento di pietra del chiostro.

### Lotto 18: capitoli I e II
112_corte_oggetti.png (griglia 2x2, 1024x1024, su bianco): porta ad arco chiusa; porta aperta sulla luce; figura coperta da un telo su una lastra (nessuna parte del corpo visibile); lanterna a muro.
113_inventari_oggetti.png (griglia 2x2, stesso formato): sportello d'archivio di metallo; lampada al neon da soffitto; scalini di pietra; faldone sporgente con etichetta vuota.

### Lotto 19: correzioni di stile
I sotterranei sono poveri, umidi e bui: niente velluto, fiori, oro o arredi da salotto. Colori spenti, luce calda dal basso, contorni come le altre tavole.
114_tavoli_sotterranei.png (griglia 2x2, 1024x1024, su bianco): tavolaccio di legno con alcune carte; banco da lavoro con tre fogli; tavolo lungo e scuro con una pianta srotolata; cassa rovesciata con una scatola di documenti.
115_volta_di_ghiaccio.png (un file 1024x1024, riquadro pieno ripetibile): soffitto di ghiaccio scuro, azzurro profondo, con venature.

## Lotto 20: indagine in città e angolazioni mancanti (116-119)
Fondo bianco puro, stesso stile dipinto, personaggi e oggetti interi, piedi/base allineati in basso, nessuna scritta.
- **116_informatori_a.png** (1536x2048): griglia 4 colonne x 4 righe, celle 384x512. Ogni RIGA è la stessa persona, ogni COLONNA un lato: fronte, destra, retro, sinistra. Righe: 1 sacrestano anziano; 2 tipografo in grembiule; 3 orefice con lente; 4 vicina di casa con busta in mano.
- **117_informatori_b.png** (1536x2048): come la 116. Righe: 1 fioraia; 2 bibliotecario; 3 portinaia; 4 anziana custode del chiostrino.
- **118_ritratti_informatori.png** (1536x768): griglia 4x2, celle 384x384, busto di fronte degli stessi otto, nello stesso ordine (sacrestano, tipografo, orefice, vicina / fioraia, bibliotecario, portinaia, custode).
- **119_arredi_4_lati.png** (1536x2048): griglia 4x4, celle 384x512. Righe: carrello dell'archivio, leggio, schedario a cassetti, pozzo della corte. Colonne: fronte, destra, retro, sinistra, stessa scala e stessa altezza.

## Lotto 21: fedeltà a Firenze (120-125), arredo nitido (126) e scene della storia (127-131)
Regole: fedeltà agli edifici veri (guarda foto reali), niente elementi inventati, nessuna scritta. Fondo bianco puro, bordi netti, niente bianco chiuso dentro arcate o fra le colonne (lì va dipinto ciò che si vede, in ombra).
Edifici: stesso formato "EDIFICIO 4 LATI" della 04 (griglia 2x2: fronte, fianco destro, retro, fianco sinistro), 2048x2048.
- **120_uffizi.png**: braccio degli Uffizi di Vasari: portico a pilastri e colonne doriche, statue nelle nicchie, piano con finestre a timpano, loggiato in alto. NIENTE torri né bifore gotiche.
- **121_bargello.png**: fortezza medievale in pietraforte bruna, merlature, finestre ad arco, torre Volognana. Nessun marmo.
- **122_badia_fiorentina.png**: chiesa in pietra semplice, portale rinascimentale, campanile esagonale a cuspide. Nessuna facciata in marmo policromo.
- **123_loggia_mercato_nuovo.png**: loggia APERTA del Cinquecento, archi a tutto sesto su colonne corinzie, pilastri d'angolo con nicchie, tetto a falde basse.
- **124_cappelle_medicee.png**: retro di San Lorenzo, corpo ottagonale in pietra con grande cupola di cotto e finestroni.
- **125_santissima_annunziata.png**: facciata con portico a sette arcate su colonne corinzie, intonaco chiaro e pietra serena.

- **126_arredo_nitido.png** (2048x2048, griglia 4x2, celle 512x1024, oggetti interi): lampione fiorentino in ghisa; orologio stradale; edicola dei giornali; ombrellone da caffè aperto; tabernacolo con Madonna su mensola; buchetta del vino in pietra; fontanella in ghisa; rastrelliera con bicicletta. (Niente cabine telefoniche inglesi né idranti americani: li ho tolti.)

Scene della storia, illustrazioni piene (NON fondo bianco), 1536x1024, stesso tratto. Andrea è quello della 25 e Lucia quella dei ritratti 94: visi e cappotto coerenti.
- **127_foto_lampione.png**: fotografia stampata di Andrea Rinaldi visto di spalle davanti a Palazzo Vecchietti, di sera, presa di nascosto.
- **128_foto_0614.png**: foto del 2006, un po' sbiadita: Lucia Rinaldi davanti a Santa Maria Novella, con il cappotto verde-bruno che oggi porta il protagonista.
- **129_notte_del_2006.png**: deposito in fiamme, fuoco rosso che sale da una porta nel pavimento, Lucia con il disco di bronzo, compagni dietro di lei.
- **130_evocazione.png**: Leone Vieri più giovane con gli uomini della Soglia davanti alla porta che si apre.
- **131_porta_sigillata.png**: il finale: la porta di pietra richiusa, il sigillo del giglio di nuovo intero.

## Lotto 22: una sola immagine da rifare

- **132_evocazione_2006.png** (1536x1024, scena piena, sostituisce la 130): la 130 mostra persone in abiti dell'Ottocento, ma i fatti sono del **2006**. Serve Leone Vieri di vent'anni più giovane (stesso viso del ritratto, sui 45 anni, capelli scuri appena brizzolati) in abiti del 2006, con quattro o cinque uomini della Soglia in impermeabili e giacche moderne, davanti a una botola di pietra nel pavimento di un deposito d'archivio da cui esce luce rossa. Scaffali metallici e faldoni come nella 129. Nessun cappello d'epoca, nessun mantello.
- **133_rastrelliera.png** (1536x1024, fondo bianco): rastrelliera con una bicicletta vista di lato, TUTTA dentro l immagine. In 126 la bici ha la ruota posteriore tagliata e spezzata in due.

## Lotto 23: copertina per B3PZ World (134-136)
Il gioco entra nella raccolta B3PZ World. Servono tre immagini, stesso stile del resto (disegno dipinto, inchiostro, gouache). Allega come riferimento i ritratti di Andrea (`92_ritratti_a.png`).

**134_copertina.png (1024x1024)**: copertina quadrata da avventura investigativa horror.
- Andrea di spalle, con il cappotto di sua madre, in mano il disco di bronzo con il giglio; davanti a lui Firenze al crepuscolo con la cupola del Duomo; la strada si apre in una scala che scende verso una luce ambra e verde petrolio; in fondo, l'ombra di una figura cornuta. Niente sangue.
- Il sito copre la parte bassa con il logo: volto, disco, cupola e ombra devono stare nel 55% SUPERIORE. Nel 45% inferiore solo la scala e il buio.
- Lascia libera una fascia a sinistra del 6% (dorso della custodia).
- Unica scritta: "B3PZ" piccola, in alto al centro. Nessun titolo.

**135_logo.png (1536x1024, sfondo trasparente)**: il gioco ora si chiama "La Sesta Stanza". Scritta su due righe: "LA SESTA" e sotto "STANZA", grande; lettere incise da lapide rinascimentale in oro antico, con un piccolo giglio. Sotto, piccolo: "UN MISTERO A FIRENZE". Nessun'altra scritta. Deve leggersi anche largo 250 px, su fondo verde quasi nero.

**136_copertina_larga.png (1536x1024)**: la stessa scena in orizzontale, per lo sfondo del sito. Soggetti dentro la fascia centrale 16:9 (margine di 80 px sopra e sotto). Nessuna scritta.

## Lotto 24: ancoraggio, limiti della città e guida (137-149) — FALLO SUBITO, in quest'ordine

Salva tutto in `art/nuovi/` con il nome indicato e segna ogni file in `STATO.md`. Stesso stile dipinto.
Dove è scritto "4 VISTE": lo stesso oggetto, stessa scala e stessa linea di terra, nelle colonne fronte, destra, retro, sinistra (come la 119). Fondo bianco puro, niente ombre a terra, niente bianco chiuso dentro i disegni.

- **137_spalletta_arno.png** (1536x1024, due fasce da 1536x512, ripetibili in orizzontale senza giunte): sopra, la spalletta del Lungarno vista di fronte (muretto pieno in pietraforte e pietra serena, cimasa larga, zoccolo); sotto, la cimasa vista dall'alto. La fascia riempie tutta l'altezza del suo riquadro, niente fondo.
- **138_limiti_4_viste.png** (1536x2048, griglia 4x4, celle 384x512, 4 VISTE): siepe di bosso in cassone di cotto; fioriera lunga in pietra con fiori; transenna da cantiere con telo; bancarella chiusa con telone.
- **139_arredi_4_viste.png** (1536x2048, griglia 4x4, 4 VISTE): panchina; bicicletta in rastrelliera; tavolino con due sedie; edicola dei giornali.
- **140_cose_strada_4_viste.png** (1536x2048, griglia 4x4, 4 VISTE): carretto coi limoni; carriola; cassette di frutta; sacchi.
- **141_botteghe_ponte_vecchio_alte.png** (2048x2048, griglia 2x2, celle 1024x1024, facciate piene di fronte): quattro botteghe orafe del Ponte Vecchio A DUE PIANI (bottega a terra con sporti di legno, sopra una o due file di finestre, gronda in cima). Proporzione: la facciata è alta circa una volta e mezzo la larghezza del singolo negozio; riempi tutto il riquadro.
- **142_chiusure_strada.png** (2048x2048, griglia 2x2, pannelli di fronte, fondo bianco): arco con cancello di ferro chiuso; cantiere con impalcatura e telo; portone carraio antico chiuso in un muro; recinzione ferroviaria con siepe (lato stazione).
- **143_benzinaio_4_viste.png** (2048x1024, 4 VISTE, celle 512x1024): piccolo distributore italiano anni '60 con chiosco, pensilina e due pompe. Marca inventata, nessun marchio vero.
- **144_cruscotto.png** (1536x1024, SFONDO TRASPARENTE): abitacolo di una piccola utilitaria italiana d'epoca (come la 51) visto dagli occhi di chi guida: cruscotto, tachimetro e indicatore benzina SENZA lancette, montanti, specchietto, cofano appena visibile. Il parabrezza è completamente trasparente. SENZA volante.
- **145_volante.png** (1024x1024, sfondo trasparente): solo il volante con le due mani del protagonista (maniche del cappotto della 25), visto di fronte, centrato esattamente nel mezzo del riquadro perché lo faccio ruotare.
- **146_parabrezza_crepato.png** (1536x1024, sfondo trasparente): tre fasce da 1536x341: crepa piccola, crepa grande, vetro rotto a ragnatela.
- **147_auto_ammaccata.png** (stessa impaginazione a 8 viste della 51 turchese, stessa scala): la stessa auto con parafanghi e cofano ammaccati, un fanale rotto.
- **148_benzinaio_uomo.png** (1536x512, 4 VISTE, celle 384x512): benzinaio anziano in tuta e berretto. Più **148b_ritratto_benzinaio.png** (384x384, busto di fronte).
- **149_oggetti_missioni.png** (1536x768, griglia 4x2, celle 384x384): per le missioni secondarie: lettera sigillata; mazzo di chiavi; anello; spartito; gatto soriano seduto; tanica di benzina; vecchia macchina fotografica; pacco legato con lo spago.

## Lotto 25: Firenze di notte, polizia, inseguimento e spaventi (150-159) — FALLO SUBITO

Consegnati e ricevuti 137-142: ottimi. Stesso stile dipinto. "PERSONAGGIO" = stessa impaginazione e stessi nomi di vista della 25 (5 righe x 4 passi, fondo bianco, piedi allineati). Niente sangue, niente marchi o stemmi veri.

- **150_poliziotto.png** (PERSONAGGIO): agente di polizia italiano, divisa blu scura e berretto, torcia in mano.
- **151_scientifica.png** (PERSONAGGIO): tecnico della scientifica in tuta bianca con cappuccio e valigetta.
- **152_uomo_della_soglia.png** (PERSONAGGIO): l'inseguitore. Impermeabile lungo nero, bavero alto, cappello che lascia il viso in ombra, al collo un medaglione di bronzo col giglio spezzato. Passo pesante, spalle avanti. Deve far paura già da lontano.
- **153_auto_polizia.png** (stesse 8 viste della 51 turchese, stessa scala): utilitaria blu della polizia con fascia bianca e lampeggiante sul tetto, senza scritte.
- **154_scena_delitto_4_viste.png** (1536x2048, griglia 4x4, 4 VISTE): paletti con nastro giallo e nero; faro da indagine su treppiede; cartellini numerati delle prove con valigetta; telo bianco che copre una sagoma a terra (composto, non crudo).
- **155_luci_notturne.png** (2048x1024, SFONDO TRASPARENTE, griglia 4x2, celle 512x512): quattro finestre con persiane e luce calda (una con una sagoma nera dietro il vetro); lampione fiorentino acceso con alone; lanterna a muro accesa; alone di luce tondo sul selciato visto dall'alto; vetrina illuminata di notte.
- **156_spavento_ombra.png**, **157_spavento_uomo.png**, **158_spavento_finestra.png**, **159_spavento_cavallo.png** (1536x1024 ciascuno, scena piena su nero, soggetto al centro e vicinissimo): il volto della presenza (quella della 110) con gli occhi di brace; il viso dell'uomo della Soglia che sbuca di colpo; una mano pallida contro il vetro di una finestra buia; il muso del cavallo nero con gli occhi accesi.

## Lotto 26: paura, sconfitta e fuga (160-165) — FALLO SUBITO, in quest'ordine

Stesso stile dipinto. Niente sangue, niente marchi, niente disco, sigillo o colpevole. Ogni disegno ha la sua fonte nella storia.

- **160_sbarramento_notte.png** (2048x1024, sfondo trasparente, griglia 2x1, celle 1024x1024, visti di fronte): a sinistra un cancello di ferro battuto chiuso con catena, a destra transenne da cantiere con lanterna rossa. Devono riempire la cella da bordo a bordo, affiancabili, e leggersi di notte da 30 metri. Fonte: la fuga nella Firenze notturna.
- **161_preso_cavallo.png** (1536x1024, scena piena): il cavallo nero impennato sopra chi guarda, visto dal basso, nella corte del capitolo I. Fonte: capitolo I.
- **162_preso_ombre.png** (1536x1024, scena piena): mani d'ombra che si chiudono intorno a chi guarda, nella camera della folla. Fonte: capitolo VI.
- **163_preso_uomo.png** (1536x1024, scena piena): la mano guantata dell'uomo della 152 che afferra il bavero del cappotto, il suo cappello in alto. Fonte: l'inseguitore.
- **164_nicchia_corte.png** (1024x1536, sfondo trasparente, di fronte): nicchia di pietra con arco e lanterna accesa, dentro lo spazio per una persona; deve dire da lontano "qui ci si nasconde". Fonte: capitolo I.
- **165_riparo_verde.png** (1024x1024, sfondo trasparente, visto dall'alto): cerchio di luce verde sul pavimento con un giglio appena accennato. Fonte: capitolo VI, i ripari.

## Lotto 27 - pavimento pedonale (sostituisce il cotto delle pavimentazioni)

- **166_lastrico_pedonale.png** (1024x1024, texture ripetibile senza giunte, vista perfettamente dall'alto): lastricato fiorentino in pietraforte, lastre rettangolari di taglio irregolare in toni caldi beige e ocra chiaro, fughe sottili. SOLO pavimento piatto: niente cornici, cordoli, gradini, canaline, fasce o ombre in una direzione (nel gioco sembrano binari). Il bordo destro deve combaciare col sinistro e quello in alto col basso.

## Lotto 28 - Firenze vera (al posto delle cose fatte da codice o non italiane)

Stesso stile degli altri disegni, soggetto intero, sfondo trasparente.

- **167_cabina_telefonica_italiana.png** (1024x1536): cabina telefonica italiana anni 2000, telaio metallico grigio e vetro, fascia rossa con cornetta in alto, apparecchio arancione o grigio. NIENTE cabina rossa inglese, niente marchi.
- **168_bandiere_fiorentine.png** (griglia 4x1, 2048x1024): stendardi di stoffa appesi a un'asta orizzontale, con pieghe: giglio rosso di Firenze su bianco; i quattro colori dei quartieri (azzurro Santa Croce, rosso Santa Maria Novella, verde San Giovanni, bianco Santo Spirito).
- **169_panni_stesi.png** (griglia 2x2, 2048x1024): filo con panni stesi tra due finestre, mollette, stoffe morbide e diverse.
- **170_lanterna_fiorentina.png** (griglia 2x1, 1024x1024): lanterna fiorentina in ferro battuto con braccio a muro e vetri ambrati, vista di fronte e di profilo; spenta e accesa.
- **171_gente_in_piazza.png** (griglia 4x2, 2048x1536): gruppi fermi di 3-5 persone: turisti con guida e ombrellino alzato, turisti che fotografano, oratore su una cassetta con megafono e ascoltatori, capannello che discute, artista di strada, famiglia con gelati, studenti seduti su un gradino, venditore con clienti.
- **172_bus_coerente.png** (griglia 4x2, otto viste allineate alla 51): autobus urbano italiano arancione nello STESSO stile, stessa linea di contorno e stessa prospettiva delle auto della 51.
- **173_treno_viste.png** (griglia 2x2): treno regionale italiano disegnato: muso, fiancata di una carrozza, coda, porta aperta; la fiancata deve ripetersi senza stacchi.

## Lotto 29 - i due volti veri di Firenze (easter egg che danno indizi)

- **174_importuno.png** (1024x1024, sfondo trasparente): il graffito dell'"Importuno" su una bugna di pietraforte di Palazzo Vecchio: solo un profilo d'uomo inciso a tratto sottile nella pietra, di profilo, poco vistoso. Un riquadro di pietra con i bordi che si confondono col muro.
- **175_volto_dante.png** (2048x1024, griglia 2x1, vista dall'alto): la pietra del selciato in via Santa Margherita col profilo di Dante. A sinistra ASCIUTTA (il profilo si vede appena), a destra BAGNATA (profilo scuro e ben leggibile). Stessa pietra, stesso inquadramento.

## Lotto 30 - interfaccia del 2026 e lampione fiorentino

- **176_pulsanti.png** (2048x1024, griglia 4x2 di icone 512x512, sfondo trasparente): pulsanti tondi illustrati, stesso stile dipinto del gioco, ottone e cuoio, simbolo chiaro e leggibile anche a 48 pixel, SENZA scritte. In ordine: mappa piegata; taccuino (missioni); borsa a tracolla (inventario); mano (interagisci); altoparlante (audio); tre righe (menu); biglietto dell'autobus; lampadina (aiuto).
- **177_oggetti_inventario.png** (2048x1024, griglia 4x2, sfondo trasparente): biglietti dell'autobus, smartphone, chiave di un'auto, giornale piegato, foto stampata, pagina strappata di un quaderno, torcia, bottiglietta d'acqua. Tutti oggetti di oggi (2026).
- **178_lampione_fiorentino.png** (1024x2048, sfondo trasparente, vista frontale intera): lampione stradale di Firenze in ghisa scura, base lavorata col giglio, fusto scanalato e UNA lanterna esagonale in cima uguale a quella del disegno 170. Intero, dalla base alla punta, niente tagli.

## Lotto 31 - coerenza 2026, persone proprie, finale, superfici (PRIORITA' MASSIMA)

Siamo nel 2026: NESSUN abito d'epoca (niente cuffiette, grembiuli lunghi, braghe, cappelloni da anni Quaranta). Stesso stile dipinto e stesso contorno di 116/117. Sfondo bianco pieno per persone e oggetti.
Griglia PERSONE = 4 colonne (fronte, destra, retro, sinistra), celle 384x512, ogni RIGA e' la stessa persona, piedi sempre alla stessa altezza.

- **179_informatori_2026_a.png** (1536x2048): ridisegno della 116 in abiti di oggi. Righe: 1 sacrestano anziano (maglione scuro, camicia, mazzo di chiavi); 2 tipografo in pensione (camicia a quadri, gilet, occhiali sulla fronte); 3 orefice (camicia con maniche rimboccate, grembiule corto da banco moderno, lente al collo); 4 vicina di casa sui 60 (cardigan, gonna al ginocchio, borsa della spesa).
- **180_informatori_2026_b.png** (1536x2048): come la 117 in abiti di oggi. Righe: 1 fioraia (felpa, grembiule verde da fiorista, mazzo); 2 bibliotecario (giacca di velluto, badge); 3 portinaia (maglia e pantaloni, chiavi); 4 anziana custode del chiostrino (cappotto grigio, foulard al collo).
- **181_ritratti_informatori_2026.png** (1536x768, griglia 4x2, celle 384x384): busto di fronte degli stessi otto, stesso ordine, stesse facce.
- **182_secondari_a.png** (1536x2048): 1 Ugo, orafo sui 45, barba corta, camicia scura; 2 Irene, studentessa, zaino e occhiali tondi; 3 Claire, turista straniera, cappello di paglia, macchina fotografica; 4 signor Ettore, ottantenne curvo con bastone e cardigan marrone.
- **183_secondari_b.png** (1536x2048): 1 fioraia di Via Cavour, sui 30, capelli rossi corti, giacca di jeans (diversa dalla fioraia della 180); 2 ragionier Lapi, completo grigio, cartella di pelle; 3 Marta, restauratrice sui 40, tuta da lavoro macchiata di colore, capelli legati; 4 Piero, guida turistica, giacca a vento gialla, cordino con badge.
- **184_secondari_c.png** (1536x2048): 1 campanaro, robusto, sui 60, maglione a collo alto blu; 2 libraio, magro, gilet e occhiali a mezzaluna; 3 Suor Agnese, suora di oggi con abito grigio e velo; 4 Dino, tassista in pensione, coppola e giubbotto di pelle.
- **185_secondari_d.png** (1536x1024, due righe): 1 signora Pacini, sui 70, elegante, tailleur blu; 2 "il pensionato" = Leone Vieri in borghese da anziano cordiale (STESSA faccia del ritratto di Vieri in 93), cappotto beige, coppola, giornale sotto il braccio.
- **186_ritratti_secondari.png** (1536x1536, griglia 4x4): busto di fronte, in ordine: Ugo, Irene, vigile Bruni, Claire / Ettore, fioraia di Via Cavour, Lapi, Marta / Piero, campanaro, libraio, Suor Agnese / Dino, Pacini, pensionato, ultima cella bianca.
- **187_ombre_2006.png** (1536x1024): STESSA griglia e stesse otto pose della 83 (cammina, carrello, faldoni in braccio, indica; corre, di spalle, mano alzata, scrive), stesse figure scure senza volto, ma vestite come nel 2006: giacconi corti, jeans, felpe, un tailleur con gonna. Niente cappotti lunghi.
- **188_foto_lampione_b.png** (1536x1024, foto stampata come la 127): Palazzo Vecchietti la sera; sull'ANGOLO, in primo piano e ben visibile, il Diavolino di bronzo (due corna, accovacciato); davanti, piccola e di spalle, una DONNA col cappotto verde oliva di Lucia (la stessa della 128).
- **189_finale_porta.png** (1536x1024, scena piena): la porta nel muro di ghiaccio che si richiude, il disco di bronzo col giglio al suo posto, braci che si spengono.
- **190_finale_arresto.png** (1536x1024, scena piena): agenti di oggi e la commissaria Vanni portano via Vieri; Paolo Neri avvolto in una coperta termica.
- **191_finale_lucia.png** (1536x1024, foto del 2006): Lucia di notte, stanca e sporca di fumo, con in mano il disco di bronzo.
- **192_verbale_strappato.png** (1536x1024, a tutto quadro, niente sfondo): UN SOLO documento d'archivio del 2006 diviso idealmente in 3x2 parti riconoscibili: stemma in alto al centro, parola VERBALE in alto a sinistra, data scritta a mano in alto a destra, righe di testo, sigillo di ceralacca in basso al centro, firma in basso a destra, strappi e bordi irregolari.
- **193_pianta_stanze.png** (1536x1024, a tutto quadro, griglia 3x2, vista dall'alto, stile della 103, NESSUN numero): 1 corte con portici, pozzo e telo bianco; 2 corridoio di scaffali con carrello; 3 sala degli specchi rotondi; 4 deposito pieno di pile di carta; 5 camere con cassette di sicurezza e ponte di pietra; 6 pavimento col giglio, stanza vuota.
- **194_segno_soglia.png** (1024x1024, sfondo trasparente, di fronte): una porta socchiusa graffiata nella pietra, simbolo della Confraternita.
- **195_coppi.png** (1024x1024, texture ripetibile senza giunte): tetto di coppi e tegole in cotto fiorentino visto dall'alto.
- **196_tettoia_stazione.png** (1024x1024, texture ripetibile): lamiera e travi d'acciaio verde-grigio con bulloni, da stazione italiana.
- **197_cordolo.png** (1024x256, ripetibile in orizzontale): cordolo di pietra serena visto dall'alto.
- **198_vernice_strada.png** (1024x1024, texture ripetibile): vernice bianca consumata su asfalto, per strisce e linee.
- **199_volta_corte.png** (1024x1024, texture ripetibile): volta di pietra scura umida, vista da sotto.

## Lotto 32

- **200_vetrina_scala.png** (1024x1024, scena piena, di fronte): la vetrina di un negozio fiorentino di oggi vista da fuori, cornice di legno scuro; nel vetro il riflesso di una scala di pietra che scende nel buio, con una luce calda in fondo. Nessuna scritta, nessuna persona. Stesso stile dipinto.

## Lotto 33 — stazione e interni dei negozi

Stesso stile dipinto delle botteghe delle strade, Firenze di oggi, nessuna persona se non richiesta.

- **201_muro_stazione.png** (1024x1024, texture ripetibile senza giunte): intonaco chiaro color crema con zoccolo di travertino in basso, come in una stazione italiana. Poco contrasto, niente macchie arancioni.
- **202_fronti_stazione.png** (1536x1024, griglia 3x1, di fronte, sfondo bianco): 1 edicola con giornali, 2 bar della stazione con bancone, 3 biglietteria con sportelli. Ognuna con la sua insegna: EDICOLA, BAR, BIGLIETTERIA.
- **203_interni_a.png** (1536x1024, griglia 2x2, scena piena vista di fronte): parete di fondo di 1 libreria, 2 caffè, 3 pelletteria, 4 antiquario, con il banco e il negoziante dietro (persone del 2026).
- **204_interni_b.png** (1536x1024, griglia 2x1): parete di fondo di 1 edicola, 2 bar della stazione, con banco e persona dietro.

## Lotto 34 · animazioni, mobili veri e persone nei negozi

Regola per TUTTI i file di questo lotto: fondo **magenta pieno #FF00FF**, anche negli spazi chiusi
(fra criniera e zampe, fra le gambe di un tavolo). Niente bianco, niente ombre sul fondo, niente scritte.
Stesso stile dipinto degli altri disegni.

- `205_cavallo_galoppo.png` (1536x1152): griglia 4 colonne x 3 righe, caselle 384x384.
  Riga 1 di fianco (testa a sinistra), riga 2 di fronte, riga 3 di spalle. Quattro fasi di un galoppo
  vero, in sequenza. Stesso cavallo nero di 76, stessa scala e stessa linea di terra in ogni casella.
  È un cavallo: quattro zampe, nessun busto umano.
- `206_mobili_facce.png` (1536x1536): griglia 4 x 4, caselle 384x384, viste **ortografiche piatte**
  (di faccia, senza prospettiva), che riempiono la casella fino ai bordi: servono come pelle di solidi 3D.
  Riga 1: cassa (fronte, fianco, coperchio visto dall'alto, retro).
  Riga 2: tavolo rustico di 114 (piano dall'alto, fascia di lato con cassetto, gamba, piano con carte).
  Riga 3: tavolo rosso di 107 (piano con la pianta, tovaglia di fronte col giglio, tovaglia di fianco, gamba).
  Riga 4: banco da pittore di 105 (piano dall'alto, fronte, fianco, gamba).
- `207_negozianti_interi.png` (1536x1024): 6 figure intere in piedi, di fronte, caselle 256x1024:
  libraia, barista, pellettiera, antiquario, edicolante, barista della stazione (gli stessi volti di 203 e 204).
- `208_clienti.png` (1536x1024): 6 clienti, figure intere, caselle 256x1024: chi sfoglia un libro,
  chi beve un caffè, chi prova una borsa, chi osserva un oggetto, chi legge un giornale, chi aspetta col trolley.
- `209_fondi_botteghe.png` (1536x1536): 2 colonne x 3 righe, caselle 768x512: gli stessi sei ambienti
  di 203 e 204 **senza persone**, visti di fronte, col banco in basso. Qui niente magenta.

## Lotto 35 · prologo sul treno e capitolo I (copione: versione unica)

Stesso stile dipinto, Italia del 2026 (il ricordo è del 2006-2011). Nessuna scritta nelle immagini:
i testi li mette il gioco, quindi lascia pulite le zone di carta e gli schermi.
I ritagli vanno su fondo **magenta pieno #FF00FF**; le scene intere no.

- `210_treno_interno.png` (1536x1024, scena intera): dal proprio posto, tavolino, finestrino grande,
  sul sedile accanto un cappotto da uomo scuro con bottoni, uno leggermente diverso dagli altri.
  Il vetro del finestrino è magenta #FF00FF (dietro ci va il paesaggio).
- `211_firenze_dal_treno.png` (2048x768, scena intera): Firenze al tramonto vista dai binari, cupola e campanile.
- `212_documenti.png` (1536x1024, griglia 3x2, visti di fronte, fondo magenta): 1 cartella di fascicolo
  di polizia chiusa, 2 foglio di servizio con graffetta, 3 telefono con schermata di messaggio vuota,
  4 cartolina di Firenze consumata, 5 foto stampata con due piccole corna a matita, 6 agenda di pelle aperta.
- `213_ricordo_lucia.png` (1536x1024, scena intera, colori caldi e sfumati): una madre di quarant'anni
  cuce un bottone su un cappotto troppo grande, un ragazzo di quindici la guarda, di spalle.
- `214_cappotto_bottone.png` (1536x1024, griglia 2x1, fondo magenta): 1 il cappotto di fronte, intero,
  2 primo piano del bottone, ottone scuro con un giglio appena visibile.
- `215_borsa_giulia.png` (1536x1024, scena intera vista dall'alto): borsa da donna aperta sul selciato
  con telefono, foto, chiavi; nella fodera un piccolo segno a gesso, visibile solo guardando bene.
- `216_foto_2006.png` (1024x768, fotografia stampata del 2006): tre persone davanti a un deposito:
  Lucia (la donna di 213), un uomo anziano distinto (Vieri di 28), una giovane agente di 24 anni (Vanni di 26, ringiovanita).
- `217_anziana_diavolino.png` (1024x1536, fondo magenta): signora anziana fiorentina, figura intera di fronte.
- `218_libro_cavallo.png` (1536x1024, scena intera): libro antico aperto con un'incisione: un frate fa il segno
  della croce davanti a un cavallo nero che carica la folla.

## Lotto 36 · il vagone del treno, da abitare in 3D (PRIORITÀ)

Il prologo si gioca **dentro** il vagone: il giocatore cammina nel corridoio, guarda i sedili da vicino,
vede Firenze scorrere dai finestrini e scende dalla porta. Servono superfici piatte e pezzi ritagliati,
NON vedute in prospettiva. Treno italiano del 2026 (tipo Frecciarossa/regionale nuovo), stesso stile di 210.
Ritagli e vetri su **magenta pieno #FF00FF**. Nessuna scritta.

- `219_vagone_parete.png` (2048x768): parete laterale vista esattamente di fronte, un solo modulo
  ripetibile (i bordi sinistro e destro devono combaciare): un finestrino largo col vetro magenta,
  sopra la cappelliera con la luce, sotto il rivestimento fino al pavimento.
- `220_vagone_sedili.png` (2048x1024, griglia 4x1, fondo magenta): la coppia di sedili blu di 210,
  vista 1 di fronte, 2 di fianco destro, 3 di schiena, 4 di fianco sinistro. Stessa scala, piedi allineati in basso.
- `221_vagone_cose.png` (1536x1024, griglia 3x2, fondo magenta): 1 cappotto di 214 piegato sul sedile,
  2 fascicolo chiuso sul tavolino, 3 telefono, 4 cartolina, 5 foglio di servizio, 6 tavolino ribaltabile visto di fronte.
- `222_vagone_pavimento_soffitto.png` (2048x1024, due metà quadrate ripetibili, viste dall'alto):
  sinistra la moquette del corridoio, destra il soffitto con la striscia di luce.
- `223_vagone_porta.png` (1024x1536): la porta di fondo vista di fronte, due ante, vetri magenta.
- `224_paesaggio_scorrimento.png` (3072x768, scena intera): campagna toscana che diventa periferia e poi
  Firenze con la cupola, al tramonto, vista di lato dal treno; orizzonte alla stessa altezza ovunque.

### Lotto 36 · aggiunta (scena decisa da Giuseppe, vale su quanto sopra)
Si è **seduti al proprio posto**: davanti il tavolino del treno con le cose sparse, di fronte il sedile con il
cappotto, accanto il finestrino. Quando lo speaker annuncia Firenze si raccoglie tutto e si scende.
- `225_tavolino_dall_alto.png` (1536x1024, scena intera): il piano del tavolino visto dall'alto, **vuoto**,
  con un po' di bordo del sedile e della parete; sopra ci mettiamo gli oggetti uno per uno.
- `226_sedile_di_fronte.png` (1024x1536, fondo magenta): la coppia di sedili vista di fronte con il cappotto
  di 214 buttato sopra.
- In `221_vagone_cose.png` gli oggetti vanno **visti dall'alto**, come appoggiati sul tavolino.

## Lotto 37: passeggeri seduti sul treno

Stesso stile dei personaggi e dei sedili (220). Fondo magenta pieno #FF00FF, figura intera, niente sedile disegnato, niente ombre a terra, niente bianco fra braccia e busto.
Ogni persona è SEDUTA (cosce orizzontali, piedi a terra), in quattro viste in fila: davanti, profilo che guarda a destra, da dietro, profilo che guarda a sinistra. Stessa scala e piedi alla stessa altezza in tutte le viste. File 2048x768, una persona per file, in art/nuovi/:

- 227_seduta_signora.png: signora sui 60, borsa sulle ginocchia.
- 228_seduto_studente.png: studente con cuffie e telefono.
- 229_seduto_pendolare.png: uomo in giacca che legge un giornale.
- 230_seduta_ragazza.png: ragazza che dorme appoggiata.
- 231_seduto_turista.png: turista con mappa di Firenze e zaino fra i piedi.

Abiti del 2026. Consegna un file alla volta.
