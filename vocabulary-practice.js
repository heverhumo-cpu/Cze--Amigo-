(()=>{"use strict";
const normalize=s=>String(s??"").toLocaleLowerCase("pl-PL").normalize("NFC").replace(/[.,!?;:„”"'()]/g," ").replace(/\s+/g," ").trim();
function distance(a,b){
 const row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let previous=row[0];row[0]=i;
  for(let j=1;j<=b.length;j++){
   const old=row[j];
   row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));
   previous=old;
  }
 }
 return row[b.length];
}
function closeEnough(target,heard){
 const a=normalize(target),b=normalize(heard);
 if(!a||!b)return false;
 if(a===b)return true;
 const longest=Math.max(a.length,b.length);
 const edits=distance(a,b);
 if(longest<=4)return false;
 if(longest<=8)return edits===1;
 return 1-edits/longest>=0.9;
}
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
 button.title="Pronuncia esta palabra";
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
 recognition.maxAlternatives=3;
 recognition.continuous=false;
 button.disabled=true;
 button.classList.add("is-listening");
 button.textContent="●";
 button.setAttribute("aria-label","Escuchando tu pronunciación");
 setFeedback(feedback,"Escuchando… Pronuncia la palabra en polaco.");
 recognition.onresult=event=>{
  if(active!==session)return;
  const alternatives=Array.from(event.results?.[0]||[]);
  const transcripts=alternatives.map(item=>String(item.transcript||"").trim()).filter(Boolean);
  if(!transcripts.length){
   setFeedback(feedback,"No he podido entender la respuesta. Inténtalo otra vez.",false);
   return;
  }
  const correct=alternatives.some(item=>closeEnough(word,item.transcript));
  const heard=transcripts.join(" / ");
  setFeedback(feedback,correct
   ?"¡Muy bien! ✓ La transcripción coincide con la palabra."
   :"He entendido: «"+heard+"». Escucha el modelo y vuelve a intentarlo.",correct);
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
window.CzeAmigoPronunciation={practice,stop(){stopActive();},compare:closeEnough};
})();