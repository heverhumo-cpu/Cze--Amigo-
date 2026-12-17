/* CZEŚĆ AMIGO · ÁLEX COBRA VIDA
   Reacciones contextuales, animación amable y accesibilidad.
   No modifica el motor de XP ni bloquea actividades. */
(() => {
  "use strict";
  const $=(s,r=document)=>r.querySelector(s);
  const companion=$(".eagle-companion");
  if(!companion)return;
  const toggle=$(".eagle-companion-toggle",companion);
  const bubble=$(".eagle-companion-bubble",companion);
  const message=$(".alex-message",companion);
  const setMessage=(text,mood="excited")=>{
    if(message)message.textContent=text;
    toggle?.classList.remove("is-excited","is-thinking","is-proud","is-idle");
    toggle?.classList.add("is-"+mood);
    document.querySelectorAll(".eagle-mascot").forEach(el=>{
      el.classList.remove("mood-excited","mood-thinking","mood-proud","mood-calm");
      el.classList.add("mood-"+(mood==="idle"?"calm":mood));
    });
  };
  const contextual={
    "inicio":"¡Qué bueno verte! Elige una aventura y vamos paso a paso.",
    "misiones":"¡A la aventura! Piensa cómo usarías estas frases en la vida real.",
    "cursos":"Estoy aquí. Escucha, observa la pronunciación y prueba por tu cuenta.",
    "pasaporte":"¡Vamos a descubrir Polonia! Cada ciudad tiene algo nuevo que enseñarte.",
    "perfil":"Mira cuánto has avanzado. El progreso también está en lo que ya recuerdas.",
    "laboratorio":"¡Hora de practicar! Equivocarse es parte de aprender."
  };
  document.addEventListener("click",event=>{
    const view=event.target.closest("[data-view]");
    if(view){
      const key=view.dataset.view;
      if(contextual[key])setMessage(contextual[key],key==="misiones"?"excited":"calm");
    }
    const level=event.target.closest("[data-level]");
    if(level)setMessage("¡Buena elección! Puedes empezar por este nivel y avanzar a tu ritmo.","proud");
    const mission=event.target.closest("[data-mission-start]");
    if(mission)setMessage("¡Misión aceptada! Lee la situación con calma; te acompaño.","excited");
    const lesson=event.target.closest("[data-lesson], [data-a1-action], [data-course-action]");
    if(lesson)setMessage("¡Una lección más! Primero comprende la frase y luego intenta recordarla sin mirar.","thinking");
    const action=event.target.closest("[data-alex-action]");
    if(action==="quiz")setMessage("¡Me encantan los retos cortos! Elige la respuesta que tenga sentido.","excited");
    if(action==="cheer")setMessage("¡Tú puedes! No hace falta hacerlo perfecto a la primera.","proud");
  },true);

  // La mascota saluda de nuevo tras un rato sin interacción, sin interrumpir.
  let idleTimer;
  const scheduleIdle=()=>{
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(bubble?.hidden)setMessage("Psst… ¿practicamos una palabra nueva? 🦅","idle");
    },90000);
  };
  ["pointerdown","keydown","touchstart"].forEach(type=>document.addEventListener(type,scheduleIdle,{passive:true}));
  scheduleIdle();

  // La burbuja acompaña al estudiante y anuncia cambios sin robar el foco.
  if(toggle){
    toggle.setAttribute("aria-controls","alex-companion-panel");
    bubble?.setAttribute("id","alex-companion-panel");
    toggle.addEventListener("mouseenter",()=>toggle.classList.add("is-hovered"));
    toggle.addEventListener("mouseleave",()=>toggle.classList.remove("is-hovered"));
  }
})();