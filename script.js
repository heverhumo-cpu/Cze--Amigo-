
// =====================================
// CZEŚĆ AMIGO - NAVEGACIÓN
// =====================================

const screens = document.querySelectorAll("[data-screen]");
const navigationLinks = document.querySelectorAll("[data-view]");

function showScreen(screenName) {

  const targetScreen = document.querySelector(
    `[data-screen="${screenName}"]`
  );

  if (!targetScreen) return;

    document.querySelectorAll("[data-screen]").forEach((screen) => {
    screen.hidden = true;
  });

  targetScreen.hidden = false;

  navigationLinks.forEach((link) => {

    const isActive = link.dataset.view === screenName;

    link.classList.toggle("active", isActive);

    if (link.closest(".main-navigation")) {

      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }

    }

  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}

// =====================================
// NAVEGACIÓN MEDIANTE ENLACES
// =====================================

navigationLinks.forEach((link) => {

  link.addEventListener("click", (event) => {

    const screenName = link.dataset.view;

    if (!document.querySelector(`[data-screen="${screenName}"]`)) {
      return;
    }

    event.preventDefault();

    if (window.location.hash !== `#${screenName}`) {
      window.location.hash = screenName;
    } else {
      showScreen(screenName);
    }

  });

});

// =====================================
// DETECTAR CAMBIOS Y RETROCESO
// =====================================

window.addEventListener("hashchange", () => {

  const screenName = window.location.hash.replace("#", "");

  if (document.querySelector(`[data-screen="${screenName}"]`)) {
    showScreen(screenName);
  } else {
    showScreen("inicio");
  }

});

// =====================================
// SELECCIÓN DE NIVEL
// =====================================

const levelCards = document.querySelectorAll(".level-card");

let selectedLevel = "A0";

levelCards.forEach((card) => {

  card.addEventListener("click", () => {

    selectedLevel = card.textContent.trim();

    levelCards.forEach((item) => {
      item.classList.remove("selected");
    });

    card.classList.add("selected");

    console.log("Nivel seleccionado:", selectedLevel);

  });

});

// =====================================
// MISIÓN 01 - UN CAFÉ EN POLONIA
// =====================================

const startCafeButton = document.getElementById("start-cafe-mission");

const cafeMissionKey = "cze-amigo-cafe-mission-v1";
// =====================================
// SISTEMA CENTRAL DE PROGRESO
// =====================================

const progressKey = "cze-amigo-progress-v1";

function loadProgress() {

  let savedProgress = {};

  try {
    savedProgress = JSON.parse(
      localStorage.getItem(progressKey)
    ) || {};
  } catch (error) {
    savedProgress = {};
  }

  const currentProgress = {

    xp: Number.isFinite(Number(savedProgress.xp))
      ? Math.max(0, Number(savedProgress.xp))
      : 0,

    completedMissions: Array.isArray(savedProgress.completedMissions)
      ? savedProgress.completedMissions
      : []

  };

  // Recuperar la misión si ya estaba completada
  // con la versión anterior de la aplicación.

  const oldMissionCompleted =
    localStorage.getItem(cafeMissionKey) === "true";

  if (
    oldMissionCompleted &&
    !currentProgress.completedMissions.includes("cafe-01")
  ) {

    currentProgress.completedMissions.push("cafe-01");
    currentProgress.xp += 50;

    localStorage.setItem(
      progressKey,
      JSON.stringify(currentProgress)
    );

  }

  return currentProgress;

}

const progress = loadProgress();

function renderProgress() {

  const homeXP = document.getElementById("home-xp");
  const homeMissions = document.getElementById("home-missions");
  const profileXP = document.getElementById("profile-xp");

  if (homeXP) {
    homeXP.textContent = progress.xp + " XP";
  }

  if (homeMissions) {
    homeMissions.textContent =
      progress.completedMissions.length;
  }

  if (profileXP) {
    profileXP.textContent = progress.xp;
  }

}

// Mostrar el progreso guardado al abrir la aplicación.

renderProgress();

let cafeStep = 0;
let cafeAnswered = false;

const cafeMission = [

  {
    speaker: "Camarera",
    polish: "Dzień dobry!",
    translation: "¡Buenos días!",
    pronunciation: "DYEN DO-bri",
    question: "La camarera te saluda. ¿Qué respondes?",

    options: [
      "Dzień dobry",
      "Dobranoc",
      "Do widzenia"
    ],

    correct: 0,

    explanation: "¡Exacto! Dzień dobry es una forma habitual y educada de saludar durante el día."
  },

  {
    speaker: "Camarera",
    polish: "Co podać?",
    translation: "¿Qué te sirvo?",
    pronunciation: "Tso PO-dach",
    question: "Quieres pedir un café. ¿Qué dices?",

    options: [
      "Dziękuję",
      "Poproszę kawę",
      "Do widzenia"
    ],

    correct: 1,

    explanation: "¡Muy bien! Poproszę kawę significa «Un café, por favor». Es una expresión muy útil para pedir algo."
  },

  {
    speaker: "Camarera",
    polish: "Czy coś jeszcze?",
    translation: "¿Algo más?",
    pronunciation: "Chi chosh YESH-che",
    question: "No quieres pedir nada más. ¿Qué respondes?",

    options: [
      "Dzień dobry",
      "Poproszę kawę",
      "Nie, dziękuję"
    ],

    correct: 2,

    explanation: "¡Correcto! Nie, dziękuję significa «No, gracias»."
  },

  {
    speaker: "Camarera",
    polish: "Kartą czy gotówką?",
    translation: "¿Con tarjeta o en efectivo?",
    pronunciation: "KAR-tom chi go-TUUF-kom",
    question: "Quieres pagar con tarjeta. ¿Qué dices?",

    options: [
      "Kartą, proszę",
      "Nie, dziękuję",
      "Dzień dobry"
    ],

    correct: 0,

    explanation: "¡Excelente! Kartą, proszę significa «Con tarjeta, por favor»."
  },

  {
    speaker: "Camarera",
    polish: "Proszę. Miłego dnia!",
    translation: "Aquí tiene. ¡Que tenga un buen día!",
    pronunciation: "PRO-she. Mi-WE-go DNIA",
    question: "Recibes tu café. ¿Cómo te despides?",

    options: [
      "Co podać?",
      "Dziękuję, do widzenia",
      "Poproszę kawę"
    ],

    correct: 1,

    explanation: "¡Perfecto! Has terminado la conversación de forma educada: «Gracias, hasta luego»."
  }

];

// =====================================
// CREAR PANTALLA DE LA MISIÓN
// =====================================

let cafeMissionPanel = null;

if (startCafeButton) {

  cafeMissionPanel = document.createElement("section");

  cafeMissionPanel.id = "cafe-mission-stage";
  cafeMissionPanel.className = "app-screen";
  cafeMissionPanel.dataset.screen = "cafe-mission";
  cafeMissionPanel.hidden = true;

  document.querySelector("main").appendChild(cafeMissionPanel);

}

// =====================================
// MOSTRAR UNA ETAPA
// =====================================

function renderCafeStep() {

  if (!cafeMissionPanel) return;

  cafeAnswered = false;

  const step = cafeMission[cafeStep];

  cafeMissionPanel.innerHTML = `

    <p class="eyebrow">MISIÓN 01 · UN CAFÉ EN POLONIA</p>

    <h2>☕ La conversación</h2>

    <p>Etapa ${cafeStep + 1} de ${cafeMission.length}</p>

    <div class="daily-phrase">

      <p><strong>${step.speaker}</strong></p>

      <h2>${step.polish}</h2>

      <p class="translation">${step.translation}</p>

      <p class="pronunciation">
        Pronunciación aproximada: ${step.pronunciation}
      </p>

    </div>

    <h3>${step.question}</h3>

    <div id="cafe-options"></div>

    <div id="cafe-feedback" aria-live="polite"></div>

    <button
      type="button"
      class="primary-button"
      id="cafe-next"
      hidden>
      Continuar →
    </button>

    <button
      type="button"
      class="primary-button"
      id="cafe-retry"
      hidden>
      Intentar de nuevo
    </button>

    <button
      type="button"
      class="primary-button"
      id="cafe-exit">
      Volver a misiones
    </button>

  `;

  const optionsContainer = document.getElementById("cafe-options");

  step.options.forEach((option, index) => {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "feature-card";
    button.textContent = option;
    button.style.width = "100%";
    button.style.marginTop = "10px";
    button.dataset.answer = index;

    optionsContainer.appendChild(button);

  });

  document.getElementById("cafe-next").addEventListener(
    "click",
    nextCafeStep
  );

  document.getElementById("cafe-retry").addEventListener(
    "click",
    renderCafeStep
  );

  document.getElementById("cafe-exit").addEventListener(
    "click",
    exitCafeMission
  );

}

// =====================================
// COMPROBAR RESPUESTA
// =====================================

if (cafeMissionPanel) {

  cafeMissionPanel.addEventListener("click", (event) => {

    const answerButton = event.target.closest("[data-answer]");

    if (!answerButton || cafeAnswered) return;

    const selectedAnswer = Number(answerButton.dataset.answer);
    const step = cafeMission[cafeStep];

    const feedback = document.getElementById("cafe-feedback");
    const nextButton = document.getElementById("cafe-next");
    const retryButton = document.getElementById("cafe-retry");

    cafeAnswered = true;

    if (selectedAnswer === step.correct) {

      feedback.innerHTML = `
        <div class="progress">
          <h3>¡Muy bien! ✓</h3>
          <p>${step.explanation}</p>
        </div>
      `;

      nextButton.hidden = false;

    } else {

      feedback.innerHTML = `
        <div class="content-sections">
          <h3>¡Vamos a aprender!</h3>
          <p>La respuesta correcta era:</p>
          <h2>${step.options[step.correct]}</h2>
          <p>${step.explanation}</p>
        </div>
      `;

      retryButton.hidden = false;

    }

  });

}

// =====================================
// AVANZAR EN LA MISIÓN
// =====================================

function nextCafeStep() {

  cafeStep++;

  if (cafeStep < cafeMission.length) {

    renderCafeStep();

  } else {

    completeCafeMission();

  }

}

// =====================================
// COMPLETAR MISIÓN
// =====================================

function completeCafeMission() {

  const alreadyCompleted =
    progress.completedMissions.includes("cafe-01");

  if (!alreadyCompleted) {

    progress.xp += 50;

    progress.completedMissions.push("cafe-01");

    localStorage.setItem(
      progressKey,
      JSON.stringify(progress)
    );

  }

  renderProgress();

  cafeMissionPanel.innerHTML = `

    <div class="welcome">

      <p class="eyebrow">MISIÓN COMPLETADA</p>

      <div class="mascot">
        <span>🦅</span>
        <p>¡Lo has conseguido! Tu primera aventura ha terminado.</p>
      </div>

      <h2>¡Gratulacje!</h2>

      <p>
        Has completado tu primer pedido en polaco.
        Ya sabes saludar, pedir un café y pagar con tarjeta.
      </p>

      <h2>⭐ ${alreadyCompleted ? "Misión completada" : "+50 XP"}</h2>

      <p>
        ${alreadyCompleted
          ? "Ya habías obtenido la recompensa de esta misión."
          : "Has ganado 50 puntos de experiencia."}
      </p>

      <button
        type="button"
        class="primary-button"
        id="cafe-finish">
        Volver a misiones →
      </button>

    </div>

  `;

  document.getElementById("cafe-finish").addEventListener(
    "click",
    exitCafeMission
  );

}

// =====================================
// SALIR DE LA MISIÓN
// =====================================

function exitCafeMission() {

  cafeStep = 0;

  if (window.location.hash !== "#misiones") {
    window.location.hash = "misiones";
  } else {
    showScreen("misiones");
  }

}

// =====================================
// INICIAR MISIÓN
// =====================================

if (startCafeButton && cafeMissionPanel) {

  startCafeButton.addEventListener("click", () => {

    cafeStep = 0;

    renderCafeStep();

    if (window.location.hash !== "#cafe-mission") {
      window.location.hash = "cafe-mission";
    } else {
      showScreen("cafe-mission");
    }

  });

}

// =====================================
// INICIAR APLICACIÓN
// =====================================

const initialScreen = window.location.hash.replace("#", "");

if (document.querySelector(`[data-screen="${initialScreen}"]`)) {
  showScreen(initialScreen);
} else {
  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
}
