// Gente della città: ti ferma, ti saluta, ti dà un indizio sulla zona e a volte ti affida un incarico.
// who: indice del disegno fra gli attori (5 pendolare, 6 studentessa, 7 anziano, 8 turista, 9 commerciante, 10 vigile).
export const PEOPLE=[
 {id:'orafo',name:'Ugo, l’orafo',who:9,place:'Ponte Vecchio',hail:'Ehi, dottore! Ha un minuto?',
  hint:'Sul ponte le botteghe chiudono presto, ma sopra le nostre teste corre il corridoio del Vasari: chi sa dove guardare attraversa Firenze senza farsi vedere.',
  title:'La chiave del nonno',ask:'Ho lasciato la chiave del laboratorio a mia sorella, che vende al mercato nuovo. Me la riporta?',
  steps:[{place:'Loggia del Mercato Nuovo',title:'La sorella dell’orafo',text:'«La chiave di Ugo? Eccola. Gli dica che il porcellino ha ancora il naso lucido anche per lui.»'}],
  thanks:'«Grazie. Senta: mio nonno fondeva sigilli per certi signori. Ne ricordo uno solo, un giglio spezzato in tre.»'},
 {id:'studentessa',name:'Irene, studentessa',who:6,place:'Santa Croce',hail:'Scusi! Lei legge il latino?',
  hint:'In Santa Croce c’è il cenotafio di Dante, ma è vuoto. I fiorentini lo rivogliono da secoli.',
  title:'La tesi su Dante',ask:'Mi manca il confronto con due luoghi: il Bargello e la Badia. Ci va lei e mi dice cosa vede?',
  steps:[{place:'Museo del Bargello',title:'La cappella del Bargello',text:'Sul muro della cappella, il ritratto più antico di Dante: giovane, con un libro stretto al petto.'},
         {place:'Badia Fiorentina',title:'La campana della Badia',text:'Una lapide ricorda che Dante regolava le giornate sulla campana della Badia.'}],
  thanks:'«Perfetto. Sa che in un verbale del 2006 la sua famiglia chiese i permessi per studiare proprio quella cappella?»'},
 {id:'vigile',name:'Il vigile Bruni',who:10,place:'Piazza della Repubblica',hail:'Alt! Tranquillo, niente multa.',
  hint:'Le strade col marciapiede sono per le auto; dove c’è il cotto si va solo a piedi. L’autobus si prende alle paline.',
  title:'Segnalazione al Duomo',ask:'Mi segnalano un pacco abbandonato dietro il Battistero. Ci dà un’occhiata mentre tengo la piazza?',
  steps:[{place:'Battistero di San Giovanni',title:'Il pacco',text:'È un pacco legato con lo spago: dentro, fotocopie di vecchie piante di Firenze con delle porte segnate in rosso.'}],
  thanks:'«Porte segnate in rosso? Ne ho sentito parlare da un collega in pensione. Diceva di non contarle mai ad alta voce.»'},
 {id:'turista',name:'Claire, turista',who:8,place:'Piazza della Signoria',hail:'Excuse me! Mi aiuta?',
  hint:'Davanti al palazzo c’è il disco di Savonarola, a terra: tutti lo calpestano, pochi lo leggono.',
  title:'La cartolina',ask:'Devo fotografare il posto di questa vecchia cartolina: una cupola, visto da Santissima Annunziata. Mi ci accompagna?',
  steps:[{place:'Santissima Annunziata',title:'L’inquadratura giusta',text:'Da qui la cupola entra esatta fra le case di Via dei Servi. Sul retro della cartolina, a matita: «L.R. 2006».'}],
  thanks:'«La tenga lei. L’ho trovata in un libro usato, e quelle iniziali mi sembravano sue.»'},
 {id:'anziano',name:'Il signor Ettore',who:7,place:'San Lorenzo',hail:'Giovanotto, lei ha la faccia di sua madre.',
  hint:'Al mercato di San Lorenzo si trova di tutto. Sotto la chiesa, i Medici; sotto i Medici, altro ancora.',
  title:'Il gatto della basilica',ask:'Il mio gatto se n’è andato verso le Cappelle. Io con queste gambe non lo rincorro.',
  steps:[{place:'Cappelle Medicee',title:'Il soriano',text:'Il gatto dorme su un gradino, sopra una grata da cui sale aria fredda. Si lascia prendere.'}],
  thanks:'«Lucia passava di qui ogni sera, nel 2006. Guardava quella grata a lungo, poi mi salutava.»'},
 {id:'fioraia',name:'La fioraia di Via Cavour',who:5,place:'Palazzo Pucci · finestra murata',hail:'Un fiore? No? Allora un favore.',
  hint:'La finestra murata dei Pucci ricorda una congiura. A Firenze i muri si chiudono quando c’è qualcosa da non far entrare.',
  title:'La consegna',ask:'Devo mandare questi fiori a una signora dello Spedale degli Innocenti. Me li porta?',
  steps:[{place:'Ospedale degli Innocenti',title:'La consegna',text:'«Per me? Sono quelli di ogni anno. Li mandava un’amica… si chiamava Lucia. Qualcuno continua al suo posto.»'}],
  thanks:'«Ha sorriso? Bene. I soldi per quei fiori arrivano ogni novembre in una busta senza nome.»'}
];
export const personStep=(q,has)=>q.steps.findIndex((_,i)=>!has('q:'+q.id+':'+i));
export function questState(q,has){
 if(has('q:'+q.id+':done'))return 'done';
 if(!has('q:'+q.id+':on'))return 'new';
 return personStep(q,has)<0?'return':'active';
}
// Dove andare adesso per questo incarico: il nome di un luogo.
export function questPlace(q,has){
 const s=questState(q,has);
 return s==='active'?q.steps[personStep(q,has)].place:s==='return'?q.place:null;
}
