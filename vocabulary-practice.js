(()=>{"use strict";
const normalize=s=>String(s||"").toLocaleLowerCase("pl-PL").normalize("NFC").replace(/[.,!?;:„”"'()]/g," ").replace(/\s+/g," ").trim();
function distance(a,b){const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}return row[b.length];}
function closeEnough(target,heard){const a=normalize(target),b=normalize(heard);if(!a||!b)return false;if(a===b)return true;const max=Math.max(a.length,b.length);return max>0&&1-distance(a,b)/max>=0.84;}
let active=null;
function practice(button){
 const word=button.dataset.practicePronunciation||"",card=button.closest("article")||button.parentElement,feedback=card?.querySelector(".pronunciation-feedback");
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){if(feedback)feedback.textContent="Este navegador no admite reconocimiento de voz. Puedes escuchar el modelo y repetirlo en voz alta.";return;}
 if(active){try{active.stop();}catch{} active=null;}
 const recognition=new Recognition();active=recognition;recognition.lang="pl-PL";recognition.interimResults=false;recognition.maxAlternatives=3;recognition.continuous=false;
 button.disabled=true;button.classList.add("is-listening");button.textContent="🎙️";if(feedback)feedback.textContent="Escuchando… Pronuncia la palabra en polaco.";
 recognition.onresult=event=>{
  const alternatives=Array.from(event.results[0]||[]),heard=alternatives.map(x=>x.transcript).join(" / ");
  const correct=alternatives.some(x=>closeEnough(word,x.transcript));
  if(feedback)feedback.textContent=correct?"¡Muy bien! ✓ El reconocimiento coincide.":"He entendido: «"+heard+"». Escucha el modelo y vuelve a intentarlo.";
  if(feedback)feedback.classList.toggle("is-correct",correct);
 };
 recognition.onerror=event=>{if(feedback)feedback.textContent=event.error==="not-allowed"?"No hay permiso para usar el micrófono. Actívalo en los permisos del navegador.":event.error==="no-speech"?"No he detectado voz. Inténtalo otra vez.":"No se pudo reconocer la pronunciación. Puedes volver a intentarlo.";};
 recognition.onend=()=>{button.disabled=false;button.classList.remove("is-listening");button.textContent="🎙️";if(active===recognition)active=null;};
 try{recognition.start();}catch(error){button.disabled=false;button.classList.remove("is-listening");if(feedback)feedback.textContent="No se pudo iniciar el micrófono. Espera un momento y vuelve a intentarlo.";}
}
document.addEventListener("click",event=>{const button=event.target.closest("[data-practice-pronunciation]");if(!button)return;event.preventDefault();practice(button);});
window.CzeAmigoPronunciation={practice};
})();