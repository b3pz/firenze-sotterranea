// L'indagine in città: prima di ogni discesa si gira Firenze, e in certi capitoli bisogna risalire.
// need: il passo compare solo dopo che sotto è servito (nota 'need-N').
const step=(id,place,title,text,note,need)=>({id,place,title,text,note,need});
// Chi si vede per strada: un numero è la colonna degli informatori (116-117), 'vanni' la commissaria; Virgilio è solo una voce.
const by=(who,...a)=>({...step(...a),who});
export const CASE={
 3:[by('vanni','up-3a','Piazza della Repubblica','Commissaria Vanni','«L’agenda di Giulia Bellini, ultima pagina: “Neri. Lo specchio. Non fidarsi degli occhi.” Il sacrestano del Duomo ha chiamato due volte. Ci vada lei: con me non parla.»','Agenda di Bellini: «Neri. Lo specchio. Non fidarsi degli occhi».'),
  by(0,'up-3b','Duomo','Il sacrestano','«Il professor Neri è passato di qui. Chiedeva di un vetro, di uno specchio rotto. Ha detto che senza quello la donna vera non si distingue. Poi è andato verso Santa Maria Maggiore, guardandosi alle spalle.»','Neri cercava il vetro di uno specchio, a Santa Maria Maggiore.')],
 4:[step('up-4a','San Lorenzo','Virgilio · Auricolare','«Sotto c’erano specchi: copie di una donna. Adesso guardi le carte. Qui dietro lavorava una copisteria: nel 2006 stampò lo stesso verbale centinaia di volte. Il vecchio tipografo abita a Palazzo Pucci.»','Nel 2006 una copisteria stampò centinaia di copie di un verbale.'),
  by(1,'up-4b','Palazzo Pucci · finestra murata','Il tipografo','«Me le ordinò il direttore del deposito. Voleva che l’originale sparisse in mezzo alle copie. L’originale però si riconosce: è l’unico strappato e ricomposto. Scenda da dove è salito.»','L’originale è l’unico verbale strappato e ricomposto. Lo ordinò il direttore del deposito.'),
  by('vieri','up-4c','Piazza della Repubblica','Un pensionato','«Scusi… lei è il figlio di Lucia Rinaldi? Il cappotto è il suo. Lavoravamo nello stesso deposito. Sua madre teneva un medaglione di bronzo, un caro ricordo: l’ha mai visto? No? Se le capita fra le mani, me lo faccia rivedere.»','Un pensionato che lavorava con Lucia mi ha chiesto di un suo medaglione di bronzo.')],
 5:[by(2,'up-5a','Loggia del Mercato Nuovo','L’orefice','«Le camere di custodia sotto il Ponte Vecchio? Le usavano gli orafi. L’ultimo ad affittarne una fu un impiegato dell’archivio, un certo Santi. Aveva paura di dimenticare qualcosa.»','Santi aveva una camera di custodia sotto il Ponte Vecchio.'),
  by('vanni','up-5b','Galleria degli Uffizi','Commissaria Vanni','«Il direttore del deposito, nel 2006, era Leone Vieri. Andò in pensione un anno dopo, con gli elogi. Non ho niente per fermarlo: mi serve un registro originale. E non escludo Neri: è l’unico che non abbiamo trovato, e aveva le chiavi dell’archivio.»','Il direttore del deposito nel 2006 era Leone Vieri.'),
  by(3,'up-5c','Piazzetta del Giglio','La vicina di Santi','«Marco mi lasciò una busta: “Se chiedono della cassetta: prima il numero del trasferimento, poi le ultime due cifre dell’anno”. Non ho mai capito. Adesso forse lei sì.»','Regola di Santi: numero del trasferimento, poi le ultime due cifre dell’anno.','need-5')],
 6:[by(4,'up-6a','Santa Croce','La fioraia','«La notte dell’incendio, nel 2006, vidi una donna uscire dal fumo con un disco di bronzo in mano. Piangeva i suoi compagni. Non era un incendio come gli altri: veniva da sotto.»','2006: una donna uscì dal fumo con un disco di bronzo. Il fuoco veniva da sotto.'),
  step('up-6b','Museo del Bargello','Virgilio · Auricolare','«Quelle che troverà sotto il rogo sono scene che si ripetono. Guardi i tre punti a terra, rimetta in ordine la sera, e se qualcosa la insegue si fermi nel verde. Il disco di cui parla la fioraia… io non ne sapevo nulla.»','Sotto il rogo: tre punti di vista, una lanterna, i segni verdi come riparo.')],
 7:[by(5,'up-7a','Badia Fiorentina','Il bibliotecario','«Una data corretta si legge lo stesso: carta velina sopra, matita grassa di taglio, e il solco della prima scrittura affiora. Lo insegnai a una collega, Lucia Rinaldi. Lei è il figlio? Le somiglia.»','Velina e matita fanno affiorare la scrittura cancellata. Lo imparò anche Lucia.'),
  by('vanni','up-7b','Palazzo Vecchio','Commissaria Vanni','«Agli atti ci sono due copie del verbale dell’incendio, con due date diverse. Una delle due è stata ritoccata. La scala è in Piazza della Signoria, dove bruciarono il frate. Scenda e me lo dimostri.»','Due copie del verbale hanno date diverse.')],
 8:[by(6,'up-8a','Ospedale degli Innocenti','La portinaia','«Sua madre veniva qui ogni settimana, col cappotto che adesso porta lei. Diceva che il chiostro dipinto mente: una porta che c’è sembra un muro, e una che non c’è sembra una porta.»','Lucia: nel chiostro dipinto i muri mentono.'),
  step('up-8b','Cappelle Medicee','Virgilio · Auricolare','«I Custodi del Giglio si passavano il sigillo di madre in figlio. Se Lucia era l’ultima, qualcosa di lei è arrivato a lei, Rinaldi. Cerchi nel chiostro la sua denuncia.»','Il sigillo dei Custodi passa di madre in figlio.'),
  by(7,'up-8c','Chiostrino dei Voti','La custode del chiostrino','«La scheda 0614? Sua madre me la affidò: “Rimettila nello schedario quando verrà mio figlio”. L’ho fatto stamattina. Torni giù.»','La scheda 0614 è tornata nello schedario: l’aveva custodita un’amica di Lucia.','need-8')],
 9:[by('vanni','up-9a','Palazzo Strozzi','Commissaria Vanni','«L’ultima chiamata di Neri viene da sotto la Colonna della Giustizia. La squadra è pronta, ma senza un accesso aspetta lei. Passi dal Battistero: Virgilio deve dirle una cosa.»','L’ultima chiamata di Neri viene da sotto la Colonna della Giustizia.'),
  step('up-9b','Battistero di San Giovanni','Virgilio · Auricolare','«Ho riletto i suoi fogli. Il disco non si usa da fuori: si gira da dentro, con la porta aperta, finché il giglio torna intero. Il disco che ha trovato nella fodera di sua madre lo tenga a portata di mano.»','Il sigillo si usa da dentro, con la porta aperta. È il disco trovato nel cappotto di Lucia.')]
};
export const INQUIRY_NOTES=Object.fromEntries(Object.values(CASE).flat().map(s=>[s.id,s.note]));
// Indagine senza freccia: ogni meta è un indizio, e il posto lo ricava chi gioca.
export const RIDDLES={
 'up-3a':'Vanni aspetta dov’era il mercato vecchio: oggi ci sono un grande arco e una colonna.',
 'up-3b':'Il sacrestano sta all’ombra della cupola più grande della città.',
 'up-4a':'La chiesa dei Medici, quella rimasta con la facciata nuda.',
 'up-4b':'Il tipografo abita sotto una finestra che non guarda più: la murarono dopo una congiura.',
 'up-4c':'Torni alla colonna dell’Abbondanza: un pensionato chiede di lei.',
 'up-5a':'L’orefice aspetta sotto la loggia del cinghiale, quello a cui tutti toccano il muso.',
 'up-5b':'Vanni è fra le due ali lunghe che dal palazzo del potere scendono verso l’Arno.',
 'up-5c':'La piazzetta che porta il nome del fiore della città.',
 'up-6a':'Davanti alla chiesa dove riposano i grandi, tranne Dante.',
 'up-6b':'Il palazzo con la torre che fu carcere, oggi pieno di statue.',
 'up-7a':'La badia col campanile sottile, di fronte al palazzo delle statue.',
 'up-7b':'La torre che comanda la piazza del potere.',
 'up-8a':'Il portico di Brunelleschi dove si lasciavano i bambini.',
 'up-8b':'Dove i Medici dormono sotto una cupola rossa, alle spalle della loro chiesa.',
 'up-8c':'Il piccolo chiostro degli ex voto, sulla stessa piazza del portico dei bambini.',
 'up-9a':'Il palazzo di bugnato che un banchiere volle più imponente di quello dei Medici.',
 'up-9b':'La porta del Paradiso.'
};
export const ENTRY_RIDDLES={
 'Santa Maria Maggiore':'La scala è sotto la chiesa dal cui campanile si affaccia una testa di pietra.',
 'Ponte Vecchio':'La scala è sul ponte delle botteghe d’oro.',
 'Rogo di Savonarola':'La scala è dove bruciarono il frate: cerchi il disco di marmo nel selciato.',
 'Santissima Annunziata':'La scala è nella basilica che guarda il portico dei bambini.',
 'Colonna della Giustizia':'La scala è sotto la colonna venuta da Roma, con la Giustizia in cima.'
};
// Il prossimo passo in città, se c'è.
export const pendingStep=(n,has)=>(CASE[n]||[]).find(s=>!has(s.id)&&(!s.need||has(s.need)))||null;
// Si può scendere quando i passi obbligatori prima della discesa sono fatti.
export const ready=(n,has)=>(CASE[n]||[]).every(s=>s.need||has(s.id));
