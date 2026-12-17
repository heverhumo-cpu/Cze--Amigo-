(()=>{"use strict";
const normalize=s=>String(s??"").toLocaleLowerCase("pl-PL").normalize("NFC").replace(/[.,!?;:„”"'()]/g," ").replace(/\s+/g," ").trim();
function phoneticNormalize(value){
 return normalize(value)
  .replace(/rz/g,"ż")
  .replace(/ch/g,"h")
  .replace(/ó/g,"u")
  .replace(/ł/g,"w");
}
function distance(a,b){
 const left=Array.from(a),right=Array.from(b);
 const row=Array.from({length:right.length+1},(_,i)=>i);
 for(let i=1;i<=left.length;i++){
  let previous=row[0];row[0]=i;
  for(let j=1;j<=right.length;j++){
   const old=row[j];
   row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(left[i-1]===right[j-1]?0:1));
   previous=old;
  }
 }
 return row[right.length];
}
function compare(target,heard){
 const a=phoneticNormalize(target),b=phoneticNormalize(heard);
 if(!a||!b)return{correct:false,similarity:0};
 if(a===b)return{correct:true,similarity:1};
 const longest=Math.max(Array.from(a).length,Array.from(b).length);
 const edits=distance(a,b),similarity=Math.max(0,1-edits/Math.max(1,longest));
 let correct=false;
 if(longest<=6)correct=false;
 else if(longest<=8)correct=edits===1;
 else correct=similarity>=0.9;
 return{correct,similarity};
}
const closeEnough=(target,heard)=>compare(target,heard).correct;
let active=null;
function setFeedback(element,message,correct=null){
 if(!element)return;
 element.textContent=message;
 element.classList.toggle("is-correct",correct===true);
 element.classList.toggle("is-incorrect",correct===false);
}
function restoreButton(button,word){
 if(!button)return;
 button.disabled=false;
 button.classList.remove("is-listening");
 button.textContent="🎙️";
 button.setAttribute("aria-label","Practicar pronunciación de "+word);
 button.title="Comparación aproximada de la transcripción del navegador; no mide cada fonema.";
}
function stopActive(){
 if(!active)return;
 const previous=active;
 active=null;
 try{previous.recognition.abort();}catch{}
 restoreButton(previous.button,previous.word);
}
function practice(button){
 const word=button.dataset.practicePronunciation||"";
 const card=button.closest("article")||button.parentElement;
 const feedback=card?.querySelector(".pronunciation-feedback");
 if(!word){setFeedback(feedback,"No se pudo identificar la palabra que debes practicar.");return;}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){
  setFeedback(feedback,"Este navegador no admite reconocimiento de voz. Escucha el modelo y repite la palabra en voz alta.");
  return;
 }
 stopActive();
 const recognition=new Recognition();
 const session={recognition,button,word,feedback};
 active=session;
 recognition.lang="pl-PL";
 recognition.interimResults=false;
 recognition.maxAlternatives=5;
 recognition.continuous=false;
 button.disabled=true;
 button.classList.add("is-listening");
 button.textContent="●";
 button.setAttribute("aria-label","Escuchando tu pronunciación");
 button.title="Escuchando en polaco";
 setFeedback(feedback,"Escuchando… Di la palabra. La comparación se basa en la transcripción del navegador, no en una medición fonética completa.");
 recognition.onresult=event=>{
  if(active!==session)return;
  const alternatives=Array.from(event.results?.[0]||[])
   .map(item=>({transcript:String(item.transcript||"").trim(),confidence:Number.isFinite(item.confidence)?item.confidence:null}))
   .filter(item=>item.transcript)
   .map(item=>({...item,comparison:compare(word,item.transcript)}));
  if(!alternatives.length){
   setFeedback(feedback,"No he podido entender la respuesta. Inténtalo otra vez.",false);
   return;
  }
  const accepted=alternatives.filter(item=>item.comparison.correct)
   .sort((a,b)=>(b.confidence??0)-(a.confidence??0));
  const ranked=accepted.length?accepted:alternatives.sort((a,b)=>b.comparison.similarity-a.comparison.similarity||(b.confidence??0)-(a.confidence??0));
  const best=ranked[0];
  const wordId=button.dataset.wordId||"";
  const growth=window.CzeAmigoGrowth;
  let savedForReview=false;
  if(best.comparison.correct){
   if(wordId)growth?.recordCorrect?.(wordId);
  }else if(wordId){
   savedForReview=Boolean(growth?.recordMistake?.(wordId,word,"pronunciation"));
  }
  setFeedback(feedback,best.comparison.correct
   ?"¡Muy bien! ✓ El navegador ha reconocido la palabra. Esta comprobación es aproximada."
   :"He entendido: «"+best.transcript+"». El reconocimiento puede equivocarse; escucha el modelo y vuelve a intentarlo."+(savedForReview?" La añadiré a tu repaso personal.":""),best.comparison.correct);
 };
 recognition.onnomatch=()=>{
  if(active===session)setFeedback(feedback,"No he reconocido la palabra. Escucha el modelo y vuelve a intentarlo.",false);
 };
 recognition.onerror=event=>{
  if(active!==session)return;
  const messages={
   "not-allowed":"No hay permiso para usar el micrófono. Actívalo en los permisos del navegador.",
   "service-not-allowed":"El servicio de reconocimiento de voz no está permitido en este navegador.",
   "no-speech":"No he detectado voz. Inténtalo otra vez.",
   "audio-capture":"No encuentro un micrófono disponible.",
   "network":"El reconocimiento necesita conexión y ha fallado la comunicación.",
   "language-not-supported":"Este navegador no dispone de reconocimiento para polaco (pl-PL).",
   "aborted":"La escucha se ha detenido."
  };
  setFeedback(feedback,messages[event.error]||"No se pudo reconocer la pronunciación. Puedes volver a intentarlo.",false);
 };
 recognition.onend=()=>{
  if(active===session)active=null;
  restoreButton(button,word);
 };
 try{recognition.start();}
 catch(error){
  if(active===session)active=null;
  restoreButton(button,word);
  setFeedback(feedback,"No se pudo iniciar el micrófono. Comprueba los permisos y vuelve a intentarlo.",false);
 }
}
document.addEventListener("click",event=>{
 const target=event.target;
 const button=target instanceof Element?target.closest("[data-practice-pronunciation]"):null;
 if(!button)return;
 event.preventDefault();
 practice(button);
});
window.CzeAmigoPronunciation={practice,stop(){stopActive();},compare:closeEnough,evaluate:compare,phoneticNormalize};
})();