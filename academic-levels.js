/* CZEŚĆ AMIGO · ESTADO ACADÉMICO DE LOS NIVELES
   Lee el progreso de los motores existentes sin modificar
   ni duplicar sus datos. El reconocimiento se deriva del
   progreso real guardado por cada curso. */
(() => {
  "use strict";
  const LEVELS = [
    { id:"A0", title:"A0 · Primeros pasos", description:"Pre-A1: base inicial del idioma." },
    { id:"A1", title:"A1 · Principiante", description:"Comunicación básica en situaciones conocidas." },
    { id:"A2", title:"A2 · Elemental", description:"Intercambios cotidianos con mayor autonomía." },
    { id:"B1", title:"B1 · Intermedio", description:"Comunicación independiente sobre temas conocidos." },
    { id:"B2", title:"B2 · Intermedio alto", description:"Comunicación más fluida y argumentación." }
  ];
  const TOTAL_UNITS=6;
  const root=document.getElementById("academic-levels-progress");

  function safeSnapshot(api){
    if(!api||typeof api.getProgressSnapshot!=="function")return null;
    try{const value=api.getProgressSnapshot();return value&&typeof value==="object"?value:null;}
    catch(error){console.warn("No se pudo consultar el progreso académico:",error);return null;}
  }

  function getLevelState(level){
    if(level==="A0"){
      const snapshot=safeSnapshot(window.CzeAmigoA0);
      if(!snapshot)return{available:false,completed:0,total:TOTAL_UNITS,percent:0,status:"No disponible"};
      const completed=Number(snapshot.completedUnits)||0,total=Number(snapshot.totalUnits)||TOTAL_UNITS;
      return{
        available:true,completed,total,percent:Math.round(completed/total*100),
        earned:snapshot.isComplete===true,
        status:snapshot.isComplete===true?"Nivel completado":"En curso",
        detail:snapshot.isComplete===true?"Has completado las 18 lecciones y las seis evaluaciones de A0.":
          (Number(snapshot.completedLessonCount)||0)+" de "+(Number(snapshot.totalLessons)||18)+" lecciones · "+
          (Number(snapshot.completedEvaluations)||0)+" de "+(Number(snapshot.totalEvaluations)||6)+" evaluaciones."
      };
    }
    if(level==="A1"){
      const snapshot=safeSnapshot(window.CzeAmigoA1);
      if(!snapshot)return{available:false,completed:0,total:TOTAL_UNITS,percent:0,status:"No disponible"};
      const completed=Number(snapshot.completedUnits)||0,total=Number(snapshot.totalUnits)||TOTAL_UNITS;
      const available=Number(snapshot.availableUnits)||0;
      let capstonePassed=false;
      try{capstonePassed=JSON.parse(localStorage.getItem("cze-amigo-a1-capstone-v1")||"{}").passed===true;}catch{}
      const unitsComplete=snapshot.isComplete===true;
      const earned=unitsComplete&&capstonePassed;
      return{
        available:available>0,completed,total,percent:Math.round(completed/total*100),earned,
        status:earned?"Nivel completado":(unitsComplete?"Evaluación final pendiente":(available===total?"En curso":"En desarrollo")),
        detail:unitsComplete&&!capstonePassed?"Has completado las seis unidades. Supera el reto integrador final para obtener el reconocimiento interno.":
          available+" de "+total+" unidades tienen lecciones disponibles. "+completed+" unidades completadas."
      };
    }
    if(level==="A2"){
      const snapshot=safeSnapshot(window.CzeAmigoA2);
      if(!snapshot)return{available:false,completed:0,total:TOTAL_UNITS,percent:0,status:"En preparación",detail:"El curso A2 todavía se está cargando."};
      const completed=Number(snapshot.completedUnits)||0,total=Number(snapshot.totalUnits)||TOTAL_UNITS;
      const available=Number(snapshot.availableUnits)||0;
      const earned=snapshot.isComplete===true;
      return{
        available:available>0,completed,total,percent:Math.round(completed/total*100),earned,
        status:earned?"Nivel completado":(available===total?"En curso":"En desarrollo"),
        detail:available+" de "+total+" unidades disponibles. "+(Number(snapshot.completedLessonCount)||0)+" de "+(Number(snapshot.totalLessons)||18)+" lecciones completadas."
      };
    }
    if(level==="B1"||level==="B2"){
      const snapshot=safeSnapshot(window["CzeAmigo"+level]);
      if(!snapshot)return{available:false,completed:0,total:TOTAL_UNITS,percent:0,status:"En preparación",detail:"El curso "+level+" todavía se está cargando."};
      const completed=Number(snapshot.completedUnits)||0,total=Number(snapshot.totalUnits)||TOTAL_UNITS;
      const available=Number(snapshot.availableUnits)||0;
      const earned=snapshot.isComplete===true;
      return{
        available:available>0,completed,total,percent:Math.round(completed/total*100),earned,
        status:earned?"Nivel completado":(available===total?"En curso":"En desarrollo"),
        detail:available+" de "+total+" unidades disponibles. "+(Number(snapshot.completedLessonCount)||0)+" de "+(Number(snapshot.totalLessons)||18)+" lecciones completadas."
      };
    }
    return{
      available:false,completed:0,total:TOTAL_UNITS,percent:0,status:"En preparación",
      detail:"El itinerario está definido, pero las lecciones y evaluaciones todavía no están disponibles."
    };
  }

  function render(){
    if(!root)return;
    root.innerHTML=LEVELS.map(level=>{
      const state=getLevelState(level.id);
      const classes=state.earned?" is-earned":(!state.available?" is-planned":"");
      const actionLabel=state.earned?"Repasar nivel →":"Abrir curso →";
      return '<article class="academic-level-card'+classes+'">'+
        '<h3>'+level.title+'</h3><span class="academic-level-status">'+state.status+'</span>'+
        '<p>'+(state.detail||level.description)+'</p>'+
        '<div class="academic-level-track" role="progressbar" aria-label="Progreso de '+level.id+
        '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+state.percent+'"><span style="width:'+state.percent+'%"></span></div>'+
        '<p>'+state.completed+' de '+state.total+' unidades completadas</p>'+
        (state.earned?'<p><strong>Reconocimiento interno Cześć Amigo ✓</strong></p>':'')+
        (state.available?'<button type="button" class="text-button" data-academic-open="'+level.id+'">'+actionLabel+'</button>':'<button type="button" class="text-button" disabled>En preparación</button>')+'</article>';
    }).join("");
  }

  document.addEventListener("click",event=>{
    const openButton=event.target.closest("[data-academic-open]");
    if(openButton){
      const api=window.CzeAmigoProgress;
      if(api&&typeof api.selectLearningLevel==="function")api.selectLearningLevel(openButton.dataset.academicOpen);
      return;
    }
    if(event.target.closest('[data-view="perfil"]'))render();
  });
  window.addEventListener("hashchange",render);
  window.addEventListener("czeamigo:academic-progress",render);
  render();
  window.CzeAmigoAcademic={
    refresh:render,
    getProgress(){return LEVELS.map(level=>({level:level.id,...getLevelState(level.id)}));}
  };
})();
