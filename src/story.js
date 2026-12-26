export const scenes = {
  train: {text:'09:47. Il treno entra a Santa Maria Novella. Dai finestrini vedi il binario affollato. Un addetto pulisce il pavimento, un viaggiatore aspetta e gli annunci si confondono con il rumore dei treni. Hai un fascicolo su tre sparizioni e un messaggio della Questura.', actions:[
    {label:'Leggi il fascicolo',next:'file',note:'Tre persone scomparse in nove giorni. Appunto dello studioso: Non sto più seguendo la mappa. Seguo solo quello che manca.'}
  ]},
  file: {text:'Nel fascicolo trovi un appunto dello studioso scomparso: «Non sto più seguendo la mappa. Seguo solo quello che manca.» La commissaria Vanni conferma l’incarico. Lo studioso aveva fotografato il Diavolino di Palazzo Vecchietti.',actions:[
    {label:'Contatta la commissaria',next:'police',note:'La Questura ha ritrovato il telefono dello studioso.'},
    {label:'Chiedi a Virgilio',next:'guide',note:'Il Diavolino è legato alla leggenda del cavallo nero.'}
  ]},
  police:{text:'Vanni: «Il telefono è stato repertato. Le immagini della strada non mostrano nessuno nell’istante della registrazione.»',actions:[{label:'Esci sul piazzale',next:'plaza'}]},
  guide:{text:'Virgilio: «La leggenda parla di un cavallo nero. Osservi la fotografia quando arriva al palazzo.»',actions:[{label:'Raggiungi il centro',next:'street'}]},
  plaza:{text:'Sul piazzale una fotografia stampata è fissata con del nastro a un palo. Ti ritrae mentre esci dalla stazione, pochi istanti fa. Sul retro, una data di vent’anni prima e un indirizzo: Palazzo Vecchietti.',actions:[
    {label:'Stacca e gira la fotografia',next:'street',note:'Una stampa sul palo ritrae il mio arrivo. Sul retro: Palazzo Vecchietti e una data di vent’anni fa.'}
  ]},
  street:{text:'Via degli Strozzi. Al palazzo confronti la fotografia del fascicolo con il Diavolino. Il bordo della statua non coincide con quello dello scatto.',actions:[
    {label:'Confronta la fotografia',next:'gate',note:'La figura nella foto non coincide con la statua.'},
    {label:'Chiedi un indizio a Virgilio',next:'streetHint'}
  ]},
  streetHint:{text:'Virgilio: «Guardi il vetro della vetrina. Il riflesso mostra un’apertura che dalla strada non si vede.»',actions:[{label:'Esamina il riflesso',next:'gate',note:'Un’apertura compare nel riflesso.'}]},
  gate:{text:'Nel vetro compare una scala. Una voce dal telefono sussurra di non voltarsi. Il passaggio è aperto.',actions:[{label:'Scendi la scala',next:'end',note:'Accesso sotterraneo presso Palazzo Vecchietti.'}]},
  end:{text:'Fine della demo del Capitolo Zero. Dal buio arriva il suono di una campana.',actions:[]}
};
export function advance(state,index){
  const action=scenes[state.scene]?.actions[index];
  if(!action) return state;
  return {scene:action.next,notes:[...new Set([...state.notes,...(action.note?[action.note]:[])])]};
}
export const initialState=()=>({scene:'train',notes:[]});
