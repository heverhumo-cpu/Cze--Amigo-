(()=>{"use strict";
const host=document.getElementById("conversation-content");
if(!host)return;
const endpoint=String(window.CZE_AMIGO_AI_ENDPOINT||"").replace(/\/+$/,"");
const characters=[
 {id:"anna",name:"Anna",role:"Camarera en Gdańsk",description:"Pedidos, cafeterías y conversaciones cotidianas.",photo:"anna"},
 {id:"marek",name:"Marek",role:"Compañero de trabajo",description:"Turnos, tareas, instrucciones y compañeros.",photo:"marek"},
 {id:"kasia",name:"Kasia",role:"Vecina polaca",description:"Barrio, familia, planes y vida diaria.",photo:"kasia"},
 {id:"piotr",name:"Piotr",role:"Empleado de estación",description:"Billetes, horarios, trenes e indicaciones.",photo:"piotr"},
 {id:"zofia",name:"Zofia",role:"Profesora de polaco",description:"Conversación guiada y correcciones amables.",photo:"zofia"},
 {id:"tomek",name:"Tomek",role:"Dependiente de supermercado",description:"Compras, precios, productos y cantidades.",photo:"tomek"}
];
let selected="anna";
let selectedLevel="A0";
let active=null;
let starting=false;
let timer=null;
let lastTranscript={role:null,time:0,node:null};
let audioElement=null;
let liveStarted=false;
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function status(message,kind="info"){
 const node=host.querySelector("#ai-voice-status");
 if(!node)return;
 node.textContent=message;
 node.dataset.kind=kind;
}
function render(){
 const selectedCharacter=characters.find(item=>item.id===selected)||characters[0];
 host.innerHTML='<section class="ai-voice-lab">'+
  '<div class="ai-voice-intro"><span class="eyebrow">CONVERSACIÓN ORAL CON IA</span><h2>Habla con personajes polacos</h2><p>Elige a una persona, selecciona tu nivel y conversa con voz y micrófono en tiempo real. No son diálogos cerrados: el personaje escucha y responde a lo que dices.</p></div>'+
  '<div class="ai-character-grid">'+characters.map(item=>'<button type="button" class="ai-character-card '+(item.id===selected?"is-selected":"")+'" data-ai-character="'+item.id+'" aria-pressed="'+(item.id===selected)+'" '+(active||starting?"disabled":"")+'><span class="ai-character-avatar ai-photo-'+item.photo+'" role="img" aria-label="Retrato ilustrado de '+item.name+'"></span><span class="ai-character-name">'+item.name+'</span><span class="ai-character-role">'+item.role+'</span><span class="ai-character-description">'+item.description+'</span></button>').join("")+'</div>'+
  '<div class="ai-voice-controls"><label for="ai-voice-level">Nivel de polaco</label><select id="ai-voice-level" '+(active||starting?"disabled":"")+'><option value="A0" '+(selectedLevel==="A0"?"selected":"")+'>A0 · Desde cero</option><option value="A1" '+(selectedLevel==="A1"?"selected":"")+'>A1 · Principiante</option><option value="A2" '+(selectedLevel==="A2"?"selected":"")+'>A2 · Elemental</option><option value="B1" '+(selectedLevel==="B1"?"selected":"")+'>B1 · Intermedio</option><option value="B2" '+(selectedLevel==="B2"?"selected":"")+'>B2 · Intermedio alto</option></select><p class="ai-voice-selected">Conversarás con <strong>'+selectedCharacter.name+'</strong>. El personaje adaptará el vocabulario y la longitud de sus frases a tu nivel.</p></div>'+
  '<div class="ai-voice-consent"><strong>Antes de empezar</strong><p>Tu voz se transmite a OpenAI para generar la conversación. Cześć Amigo no guarda el audio ni las transcripciones en este dispositivo. El almacenamiento de la sesión en el servicio está desactivado.</p><label class="ai-voice-consent-check"><input id="ai-voice-consent-check" type="checkbox"> Acepto usar el micrófono y enviar mi audio a OpenAI durante esta conversación.</label></div>'+
  '<div id="ai-voice-status" class="ai-voice-status" role="status" aria-live="polite" data-kind="info">'+(endpoint?"Selecciona un personaje y comienza cuando quieras.":"La conexión segura con el servidor de voz todavía no está configurada.")+'</div>'+
  '<div class="ai-voice-actions"><button type="button" class="primary-button" data-ai-action="start" '+(!endpoint||active||starting?"disabled":"")+'>▶ Iniciar conversación</button><button type="button" class="secondary-button" data-ai-action="mute" disabled>Silenciar micrófono</button><button type="button" class="secondary-button" data-ai-action="stop" disabled>Terminar</button></div>'+
  '<div id="ai-voice-transcript" class="ai-voice-transcript" aria-live="polite"><p class="ai-transcript-placeholder">Aquí aparecerá la transcripción mientras habláis.</p></div>'+
  '<audio id="ai-voice-output" autoplay playsinline></audio>'+
  '<p class="ai-voice-note">La sesión tiene un límite inicial de cinco minutos. GPT-Live 1.1 cuesta actualmente 0,05 USD por minuto activo y 0,02 USD por minuto en espera. La API se factura aparte de ChatGPT. No se inicia ninguna sesión mientras el servidor no esté configurado.</p>'+
 '</section>';
 audioElement=host.querySelector("#ai-voice-output");
 setControls();
}
function setControls(){
 const start=host.querySelector('[data-ai-action="start"]');
 const mute=host.querySelector('[data-ai-action="mute"]');
 const stop=host.querySelector('[data-ai-action="stop"]');
 if(start)start.disabled=!endpoint||!host.querySelector("#ai-voice-consent-check")?.checked||!!active||starting;
 if(mute)mute.disabled=!active;
 if(stop)stop.disabled=!active||!!active.closing;
 host.querySelectorAll("[data-ai-character]").forEach(button=>{
  button.disabled=!!active||starting;
  button.classList.toggle("is-selected",button.dataset.aiCharacter===selected);
  button.setAttribute("aria-pressed",String(button.dataset.aiCharacter===selected));
 });
 const level=host.querySelector("#ai-voice-level");
 if(level)level.disabled=!!active||starting;
}
function appendTranscript(role,delta,startMs){
 if(!delta)return;
 const area=host.querySelector("#ai-voice-transcript");
 if(!area)return;
 const now=Date.now();
 if(!lastTranscript.node||lastTranscript.role!==role||now-lastTranscript.time>1400){
  const bubble=document.createElement("article");
  bubble.className="ai-transcript-bubble "+(role==="assistant"?"from-character":"from-student");
  const label=document.createElement("span");
  label.className="ai-transcript-speaker";
  label.textContent=role==="assistant"?(characters.find(item=>item.id===selected)?.name||"Personaje"):"Tú";
  const text=document.createElement("p");
  text.className="ai-transcript-text";
  bubble.append(label,text);
  area.appendChild(bubble);
  lastTranscript={role,time:now,node:text,startMs};
 }else{
  lastTranscript.time=now;
 }
 lastTranscript.node.textContent+=delta;
 area.scrollTop=area.scrollHeight;
}
function handleEvent(raw){
 let event;
 try{event=JSON.parse(raw);}catch{return;}
 if(event.type==="session.started"){
  liveStarted=true;
  status("Conexión establecida. "+(characters.find(item=>item.id===selected)?.name||"Tu personaje")+" está escuchando.","success");
  const placeholder=host.querySelector(".ai-transcript-placeholder");
  if(placeholder)placeholder.remove();
 }else if(event.type==="session.input_transcript.delta"){
  appendTranscript("user",event.delta,event.start_ms);
 }else if(event.type==="session.output_transcript.delta"){
  appendTranscript("assistant",event.delta,event.start_ms);
 }else if(event.type==="session.usage.updated"&&active){
  active.usageSeconds=Number(event.usage?.seconds)||active.usageSeconds||0;
 }else if(event.type==="session.closed"){
  if(active?.closeResolve){active.closeResolve({confirmed:true,usageSeconds:Number(event.usage?.seconds)||active.usageSeconds||0});}
  else if(active){
   const ended=active;active=null;
   if(timer){clearTimeout(timer);timer=null;}
   ended.stream?.getTracks().forEach(track=>track.stop());
   try{ended.peer?.close();}catch{}
   if(audioElement){audioElement.pause();audioElement.srcObject=null;}
   liveStarted=false;
   setControls();status("La sesión de voz ha finalizado.","info");
  }
 }else if(event.type==="error"||event.type==="session.error"){
  status("La sesión de voz ha comunicado un error. Puedes terminarla e intentarlo de nuevo.","error");
 }
}
function waitForIce(peer,timeout=9000){
 return new Promise(resolve=>{
  if(peer.iceGatheringState==="complete"){resolve();return;}
  let finished=false;
  const done=()=>{
   if(finished)return;
   finished=true;
   clearTimeout(timer);
   peer.removeEventListener("icegatheringstatechange",check);
   resolve();
  };
  const check=()=>{if(peer.iceGatheringState==="complete")done();};
  const timer=setTimeout(done,timeout);
  peer.addEventListener("icegatheringstatechange",check);
 });
}
async function startSession(){
 if(starting||active)return;
 if(!endpoint){status("El servidor de voz aún no está configurado. No se ha iniciado ninguna sesión.","error");return;}
 if(!host.querySelector("#ai-voice-consent-check")?.checked){status("Antes de empezar, confirma que aceptas el uso del micrófono y el envío de audio a OpenAI.","error");return;}
 if(!window.RTCPeerConnection||!navigator.mediaDevices?.getUserMedia){
  status("Este navegador no permite iniciar una conversación WebRTC con micrófono. Actualiza el navegador o utiliza otro compatible.","error");return;
 }
 starting=true;liveStarted=false;setControls();status("Solicitando permiso para el micrófono…");
 let peer=null,stream=null,channel=null;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  peer=new RTCPeerConnection();
  stream.getTracks().forEach(track=>peer.addTrack(track,stream));
  channel=peer.createDataChannel("oai-events");
  channel.addEventListener("message",event=>handleEvent(event.data));
  peer.addEventListener("track",event=>{
   if(!audioElement)return;
   audioElement.srcObject=event.streams[0];
   audioElement.play().catch(()=>status("La sesión está conectada. Toca la pantalla si el navegador bloquea el audio.","info"));
  });
  peer.addEventListener("connectionstatechange",()=>{
   if(peer.connectionState==="failed"){
    if(active?.peer===peer)stopSession("Se perdió la conexión de voz. La sesión se ha cerrado; puedes volver a intentarlo.");
    else{
     try{peer.close();}catch{}
     if(stream)stream.getTracks().forEach(track=>track.stop());
     status("No se pudo establecer la conexión de voz. Comprueba tu conexión e inténtalo otra vez.","error");
    }
   }
  });
  status("Preparando la conexión de voz…");
  const offer=await peer.createOffer();
  await peer.setLocalDescription(offer);
  await waitForIce(peer);
  const response=await fetch(endpoint+"/api/live",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({character:selected,level:selectedLevel,sdp:peer.localDescription?.sdp||""})
  });
  let data={};
  try{data=await response.json();}catch{}
  if(!response.ok||!data.sdp)throw new Error(data.error||"No se pudo iniciar la sesión de voz.");
  await peer.setRemoteDescription({type:"answer",sdp:data.sdp});
  active={peer,stream,channel,sessionId:data.sessionId||null,startedAt:Date.now()};
  lastTranscript={role:null,time:0,node:null};
  timer=setTimeout(()=>stopSession("La sesión ha terminado al alcanzar el límite de cinco minutos."),300000);
  status(liveStarted?"Conexión establecida. "+(characters.find(item=>item.id===selected)?.name||"Tu personaje")+" está escuchando.":"Conectando con "+(characters.find(item=>item.id===selected)?.name||"el personaje")+"…",liveStarted?"success":"info");
 }catch(error){
  liveStarted=false;
  if(channel)try{channel.close();}catch{}
  if(peer)try{peer.close();}catch{}
  if(stream)stream.getTracks().forEach(track=>track.stop());
  status(error?.name==="NotAllowedError"?"No se concedió permiso para el micrófono. Actívalo en los permisos del navegador.":(error.message||"No se pudo iniciar la conversación."),"error");
 }finally{
  starting=false;setControls();
 }
}
async function stopSession(message="Conversación terminada."){
 if(timer){clearTimeout(timer);timer=null;}
 const current=active;
 if(current){
  if(current.closing)return;
  current.closing=true;setControls();
  status("Cerrando la sesión de voz…","info");
  let finalUsage=null;
  if(current.channel?.readyState==="open"){
   finalUsage=await new Promise(resolve=>{
    let settled=false;
    const finish=result=>{if(settled)return;settled=true;clearTimeout(closeTimer);current.closeResolve=null;resolve(result);};
    current.closeResolve=finish;
    const closeTimer=setTimeout(()=>finish({confirmed:false,usageSeconds:current.usageSeconds||0}),5000);
    try{current.channel.send(JSON.stringify({type:"session.close"}));}
    catch{finish({confirmed:false,usageSeconds:current.usageSeconds||0});}
   });
  }
  if(active===current)active=null;
  try{current.channel?.close();}catch{}
  current.stream?.getTracks().forEach(track=>track.stop());
  try{current.peer?.close();}catch{}
  if(finalUsage&&!finalUsage.confirmed)message+=" No se confirmó el cierre final del servicio.";
  if(finalUsage?.confirmed&&finalUsage.usageSeconds)message+=" Duración facturada informada: "+finalUsage.usageSeconds+" segundos.";
 }
 if(audioElement){audioElement.pause();audioElement.srcObject=null;}
 liveStarted=false;
 lastTranscript={role:null,time:0,node:null};
 setControls();
 status(message,"info");
}
function toggleMute(){
 if(!active)return;
 const tracks=active.stream.getAudioTracks();
 const muted=tracks.length>0&&tracks.every(track=>!track.enabled);
 tracks.forEach(track=>{track.enabled=muted;});
 const button=host.querySelector('[data-ai-action="mute"]');
 if(button)button.textContent=muted?"Silenciar micrófono":"Activar micrófono";
}
host.addEventListener("change",event=>{
 if(event.target?.id==="ai-voice-consent-check")setControls();
 if(event.target?.id==="ai-voice-level")selectedLevel=event.target.value;
});
host.addEventListener("click",event=>{
 const characterButton=event.target.closest("[data-ai-character]");
 if(characterButton&&!active&&!starting){
  selected=characterButton.dataset.aiCharacter;
  render();return;
 }
 const actionButton=event.target.closest("[data-ai-action]");
 if(!actionButton)return;
 const action=actionButton.dataset.aiAction;
 if(action==="start")startSession();
 if(action==="stop")stopSession();
 if(action==="mute")toggleMute();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&active)stopSession("La conversación se ha cerrado al salir de la aplicación para evitar consumo de voz en segundo plano.");});
window.addEventListener("pagehide",()=>{if(active)stopSession("Conversación cerrada.");});
render();
window.CzeAmigoAI={start:startSession,stop:stopSession};
})();