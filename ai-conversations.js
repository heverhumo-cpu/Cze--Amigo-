(()=>{"use strict";
const host=document.getElementById("conversation-content");
if(!host)return;
const endpoint=String(window.CZE_AMIGO_AI_ENDPOINT||"").replace(/\/+$/,"");
const characters=[
 {id:"anna",name:"Anna",role:"Camarera en Gdańsk",description:"Pedidos, cafeterías y conversaciones cotidianas.",photo:"anna"},
 {id:"marek",name:"Marek",role:"Compañero de trabajo",description:"Turnos, tareas e instrucciones en el trabajo.",photo:"marek"},
 {id:"kasia",name:"Kasia",role:"Vecina polaca",description:"Barrio, familia y vida diaria.",photo:"kasia"},
 {id:"piotr",name:"Piotr",role:"Empleado de estación",description:"Billetes, trenes e indicaciones.",photo:"piotr"},
 {id:"zofia",name:"Zofia",role:"Profesora de polaco",description:"Conversación guiada y correcciones amables.",photo:"zofia"},
 {id:"tomek",name:"Tomek",role:"Dependiente de supermercado",description:"Compras, precios y cantidades.",photo:"tomek"}
];
const levels=["A0","A1","A2","B1","B2"];
let selected="anna",selectedLevel="A0",conversation=[],busy=false;
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function status(message,kind="info"){const node=host.querySelector("#ai-chat-status");if(node){node.textContent=message;node.dataset.kind=kind;}}
function parseReply(raw){
 let value=String(raw||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"");
 try{const parsed=JSON.parse(value);return{reply:String(parsed.reply||""),translation:String(parsed.translation||""),correction:String(parsed.correction||"")};}catch{}
 const reply=value.match(/(?:POLSKI|REPLY)\s*:\s*([\s\S]*?)(?=\n(?:ESPAÑOL|TRANSLATION|CORRECCI[ÓO]N|CORRECTION)\s*:|$)/i);
 const translation=value.match(/(?:ESPAÑOL|TRANSLATION)\s*:\s*([\s\S]*?)(?=\n(?:CORRECCI[ÓO]N|CORRECTION)\s*:|$)/i);
 const correction=value.match(/(?:CORRECCI[ÓO]N|CORRECTION)\s*:\s*([\s\S]*)$/i);
 return{reply:(reply?.[1]||value).trim(),translation:(translation?.[1]||"").trim(),correction:(correction?.[1]||"").trim()};
}
function addBubble(role,content,details={}){
 const area=host.querySelector("#ai-chat-messages");if(!area)return;
 const bubble=el("article","ai-chat-bubble "+(role==="assistant"?"from-character":"from-student"));
 const speaker=el("span","ai-chat-speaker",role==="assistant"?(characters.find(x=>x.id===selected)?.name||"Personaje"):"Tú");
 bubble.append(speaker);
 if(role==="assistant"){
  const parsed=details.parsed||parseReply(content);
  bubble.append(el("p","ai-chat-polish",parsed.reply||content));
  if(parsed.translation)bubble.append(el("p","ai-chat-translation",parsed.translation));
  if(parsed.correction&&parsed.correction.toLowerCase()!=="ninguna"&&parsed.correction.toLowerCase()!=="no"){
   const note=el("div","ai-chat-correction");note.append(el("strong","","Pequeña corrección"),el("p","",parsed.correction));bubble.append(note);
  }
  if(parsed.reply){const speak=el("button","ai-chat-speak","🔊 Escuchar");speak.type="button";speak.dataset.aiAction="speak";speak.dataset.text=parsed.reply;bubble.append(speak);}
 }else bubble.append(el("p","ai-chat-user-text",content));
 area.append(bubble);area.scrollTop=area.scrollHeight;
}
function render(){
 const character=characters.find(x=>x.id===selected)||characters[0];
 host.innerHTML='<section class="ai-chat-lab"><div class="ai-chat-intro"><span class="eyebrow">DIÁLOGOS CON INTELIGENCIA ARTIFICIAL</span><h2>Habla con personajes de Polonia</h2><p>Conversaciones abiertas que se adaptan a tu nivel. La IA responde a tus palabras, te ayuda a expresarte y corrige con tacto.</p></div><div class="ai-character-grid">'+characters.map(x=>'<button type="button" class="ai-character-card '+(x.id===selected?"is-selected":"")+'" data-ai-character="'+x.id+'" aria-pressed="'+(x.id===selected)+'"><span class="ai-character-avatar ai-photo-'+x.photo+'" role="img" aria-label="Retrato ilustrado de '+x.name+'"></span><span class="ai-character-name">'+x.name+'</span><span class="ai-character-role">'+x.role+'</span><span class="ai-character-description">'+x.description+'</span></button>').join("")+'</div><div class="ai-chat-level"><label for="ai-chat-level">Tu nivel de polaco</label><select id="ai-chat-level">'+levels.map(x=>'<option value="'+x+'" '+(selectedLevel===x?"selected":"")+'>'+x+(x==="A0"?" · Desde cero":x==="A1"?" · Principiante":x==="A2"?" · Elemental":x==="B1"?" · Intermedio":" · Intermedio alto")+'</option>').join("")+'</select><p>Estás hablando con <strong>'+character.name+'</strong>. Puedes cambiar de personaje o nivel cuando quieras.</p></div><div class="ai-chat-consent"><label><input id="ai-chat-consent" type="checkbox"> Entiendo que los mensajes que escriba se enviarán a Cloudflare Workers AI para generar las respuestas. La conversación no se guarda en mi cuenta.</label></div><div id="ai-chat-status" class="ai-voice-status" role="status" aria-live="polite" data-kind="info">'+(endpoint?"Elige un personaje, acepta el uso del servicio y empieza a conversar.":"La IA está preparada en el código, pero falta desplegar el servidor gratuito de Cloudflare y configurar su dirección.")+'</div><div id="ai-chat-messages" class="ai-chat-messages"><p class="ai-transcript-placeholder">Aquí aparecerá vuestra conversación. Puedes escribir en polaco o en español si necesitas ayuda.</p></div><div class="ai-chat-composer"><textarea id="ai-chat-input" rows="2" maxlength="700" placeholder="Escribe tu respuesta en polaco…"></textarea><div class="ai-chat-composer-actions"><button type="button" class="secondary-button" data-ai-action="help">Necesito ayuda</button><button type="button" class="secondary-button" data-ai-action="reset">Nueva conversación</button><button type="button" class="primary-button" data-ai-action="send" '+(!endpoint?"disabled":"")+'>Enviar ↗</button></div></div><p class="ai-chat-note">La conversación utiliza un modelo multilingüe con cuota gratuita diaria. Las respuestas habladas usan la voz polaca disponible en tu navegador; no se transmite audio.</p></section>';
 const area=host.querySelector("#ai-chat-messages");
 if(conversation.length){area.innerHTML="";conversation.forEach(item=>addBubble(item.role,item.content,item.details||{}));}
 updateControls();
}
function updateControls(){
 const input=host.querySelector("#ai-chat-input"),send=host.querySelector('[data-ai-action="send"]'),consent=host.querySelector("#ai-chat-consent");
 if(send)send.disabled=!endpoint||busy||!consent?.checked||!input?.value.trim();
 if(input)input.disabled=busy;
 host.querySelectorAll("[data-ai-character]").forEach(b=>b.disabled=busy);
 const level=host.querySelector("#ai-chat-level");if(level)level.disabled=busy;
}
async function sendMessage(text){
 const message=String(text||"").trim();if(!message||busy)return;
 if(!endpoint){status("El servidor todavía no está desplegado. No se ha enviado el mensaje.","error");return;}
 if(!host.querySelector("#ai-chat-consent")?.checked){status("Confirma primero que aceptas enviar tus mensajes al servicio de IA.","error");return;}
 const input=host.querySelector("#ai-chat-input");if(input)input.value="";
 conversation.push({role:"user",content:message});
 const area=host.querySelector("#ai-chat-messages");if(area.querySelector(".ai-transcript-placeholder"))area.innerHTML="";
 addBubble("user",message);
 busy=true;updateControls();status("Pensando en polaco…");
 const loading=el("div","ai-chat-loading","Preparando la respuesta…");area.append(loading);area.scrollTop=area.scrollHeight;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),45000);
 try{
  const response=await fetch(endpoint+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({character:selected,level:selectedLevel,messages:conversation.slice(-12).map(x=>({role:x.role,content:x.content}))}),signal:controller.signal});
  let data={};try{data=await response.json();}catch{}
  if(!response.ok)throw new Error(data.error||"No se pudo obtener una respuesta.");
  const parsed=parseReply(data.reply);
  if(!parsed.reply)throw new Error("La IA devolvió una respuesta vacía. Inténtalo otra vez.");
  conversation.push({role:"assistant",content:parsed.reply,details:{parsed}});
  loading.remove();addBubble("assistant",parsed.reply,{parsed});
  status("Respuesta recibida. ¡Sigue la conversación!","success");
 }catch(error){
  loading.remove();
  const message=error.name==="AbortError"?"La respuesta tardó demasiado. Comprueba tu conexión e inténtalo de nuevo.":(error.message||"No se pudo conectar con el servicio. Inténtalo de nuevo.");
  status(message,"error");
 }finally{clearTimeout(timeout);busy=false;updateControls();input?.focus();}
}
function speak(text){
 if(!("speechSynthesis"in window)||typeof SpeechSynthesisUtterance==="undefined"){status("Tu navegador no dispone de lectura de voz.","error");return;}
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="pl-PL";utterance.rate=.88;
 const voices=window.speechSynthesis.getVoices();const polish=voices.find(v=>/^pl([_-]|$)/i.test(v.lang));if(polish)utterance.voice=polish;
 window.speechSynthesis.speak(utterance);
}
host.addEventListener("change",event=>{
 if(event.target.id==="ai-chat-consent")updateControls();
 if(event.target.id==="ai-chat-level"){selectedLevel=event.target.value;status("Nivel actualizado a "+selectedLevel+".","info");}
});
host.addEventListener("input",event=>{if(event.target.id==="ai-chat-input")updateControls();});
host.addEventListener("keydown",event=>{if(event.target.id==="ai-chat-input"&&event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage(event.target.value);}});
host.addEventListener("click",event=>{
 const character=event.target.closest("[data-ai-character]");
 if(character&&!busy){selected=character.dataset.aiCharacter;conversation=[];render();return;}
 const button=event.target.closest("[data-ai-action]");if(!button)return;
 const action=button.dataset.aiAction;
 if(action==="send")sendMessage(host.querySelector("#ai-chat-input")?.value||"");
 if(action==="help"){const input=host.querySelector("#ai-chat-input");input.value="Nie rozumiem. Czy możesz wyjaśnić po hiszpańsku?";updateControls();input.focus();}
 if(action==="reset"&&!busy){conversation=[];render();status("Conversación nueva. ¡Empieza cuando quieras!","success");}
 if(action==="speak")speak(button.dataset.text||"");
});
render();
window.CzeAmigoAI={send:sendMessage,reset:()=>{conversation=[];render();}};
})();