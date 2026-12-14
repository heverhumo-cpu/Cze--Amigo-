
// ==================================================
// CZEŚĆ AMIGO
// MOTOR CENTRAL DE APRENDIZAJE Y PROGRESO
// ==================================================


// ==================================================
// 1. NAVEGACIÓN
// ==================================================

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

  window.scrollTo({ top: 0, behavior: "smooth" });
}


// ==================================================
// 2. NAVEGACIÓN MEDIANTE ENLACES
// ==================================================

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

window.addEventListener("hashchange", () => {
  const screenName = window.location.hash.replace("#", "");

  if (document.querySelector(`[data-screen="${screenName}"]`)) {
    showScreen(screenName);
  } else {
    showScreen("inicio");
  }
});


// ==================================================
// 3. SELECCIÓN DEL NIVEL
// ==================================================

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


// ==================================================
// 4. CONFIGURACIÓN DEL PROGRESO
// ==================================================

const progressKey = "cze-amigo-progress-v1";
const cafeMissionKey = "cze-amigo-cafe-mission-v1";
const migrationKey = "cze-amigo-progress-migration-v2";

const XP_REWARDS = {
  mission: 50,
  lesson: 20,
  challenge: 10,
  dailyReview: 5,
  specialEvaluation: 25
};


// ==================================================
// 5. RANGOS DE AVENTURA
// ==================================================

const adventureRanks = [
  { id: "beginner", name: "Principiante", icon: "🌱", minXP: 0, nextXP: 100 },
  { id: "explorer", name: "Explorador", icon: "🧭", minXP: 100, nextXP: 250 },
  { id: "traveler", name: "Viajero", icon: "🏡", minXP: 250, nextXP: 500 },
  { id: "resident", name: "Residente", icon: "⭐", minXP: 500, nextXP: 1000 },
  { id: "poland-friend", name: "Amigo de Polonia", icon: "🦅", minXP: 1000, nextXP: null }
];

function getRank(xp) {
  let currentRank = adventureRanks[0];

  for (const rank of adventureRanks) {
    if (xp >= rank.minXP) currentRank = rank;
  }

  return currentRank;
}

function getRankProgress(xp) {
  const rank = getRank(xp);
  const rankIndex = adventureRanks.indexOf(rank);

  if (rank.nextXP === null) {
    return {
      rank,
      nextRank: null,
      percentage: 100,
      remainingXP: 0,
      currentXP: xp - rank.minXP
    };
  }

  const nextRank = adventureRanks[rankIndex + 1];
  const range = rank.nextXP - rank.minXP;
  const earned = xp - rank.minXP;

  return {
    rank,
    nextRank,
    percentage: Math.min(100, Math.max(0, (earned / range) * 100)),
    remainingXP: Math.max(0, rank.nextXP - xp),
    currentXP: earned
  };
}


// ==================================================
// 6. INSIGNIAS
// ==================================================

const badgeDefinitions = [
  {
    id: "first-conversation",
    name: "Primera conversación",
    icon: "💬",
    category: "Conversación",
    description: "Completa tu primera conversación en polaco."
  },
  {
    id: "first-coffee",
    name: "Primer café",
    icon: "☕",
    category: "Aventura",
    description: "Completa la misión Un café en Polonia."
  },
  {
    id: "alphabet-friend",
    name: "Amigo del alfabeto",
    icon: "🔤",
    category: "Gramática",
    description: "Domina las letras y los sonidos básicos."
  },
  {
    id: "consistency",
    name: "Constancia",
    icon: "🔥",
    category: "Constancia",
    description: "Mantén una racha de aprendizaje de 7 días."
  },
  {
    id: "discoverer",
    name: "Descubridor",
    icon: "🗺️",
    category: "Cultura",
    description: "Descubre varios destinos de Polonia."
  },
  {
    id: "word-hawk",
    name: "Halcón de las palabras",
    icon: "🦅",
    category: "Vocabulario",
    description: "Supera tu primer desafío de vocabulario."
  }
];


// ==================================================
// 7. FECHAS
// ==================================================

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateToNumber(dateString) {
  const parts = dateString.split("-").map(Number);

  return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000;
}

function getDateDifference(dateA, dateB) {
  return dateToNumber(dateB) - dateToNumber(dateA);
}


// ==================================================
// 8. ESTRUCTURA INICIAL
// ==================================================

function createEmptyProgress() {
  return {
    version: 2,
    xp: 0,
    completedMissions: [],
    completedLessons: [],
    rewardedActivities: [],
    badges: [],
    activeDates: [],
    history: [],
    celebratedRanks: []
  };
}


// ==================================================
// 9. CARGAR Y MIGRAR EL PROGRESO
// ==================================================

function loadProgress() {
  let savedProgress = null;

  try {
    savedProgress = JSON.parse(localStorage.getItem(progressKey));
  } catch (error) {
    savedProgress = null;
  }

  const currentProgress = createEmptyProgress();

  if (savedProgress && typeof savedProgress === "object") {
    currentProgress.xp = Number.isFinite(Number(savedProgress.xp))
      ? Math.max(0, Number(savedProgress.xp))
      : 0;

    const arrayFields = [
      "completedMissions",
      "completedLessons",
      "rewardedActivities",
      "badges",
      "activeDates",
      "history",
      "celebratedRanks"
    ];

    arrayFields.forEach((field) => {
      if (Array.isArray(savedProgress[field])) {
        currentProgress[field] = savedProgress[field];
      }
    });
  }

  const oldMissionCompleted =
    localStorage.getItem(cafeMissionKey) === "true";

  const migrationAlreadyDone =
    localStorage.getItem(migrationKey) === "true";

  const cafeRewardId = "mission:cafe-01";

  // Recuperar una misión antigua sin duplicar la recompensa.

  if (
    oldMissionCompleted &&
    !currentProgress.completedMissions.includes("cafe-01")
  ) {
    currentProgress.completedMissions.push("cafe-01");

    if (
      !migrationAlreadyDone &&
      !currentProgress.rewardedActivities.includes(cafeRewardId)
    ) {
      currentProgress.xp += XP_REWARDS.mission;
      currentProgress.rewardedActivities.push(cafeRewardId);
    }
  }

  // Si la misión ya figura como completada, su recompensa
  // debe considerarse entregada. Así nunca se vuelve a pagar.

  if (currentProgress.completedMissions.includes("cafe-01")) {
    if (!currentProgress.rewardedActivities.includes(cafeRewardId)) {
      currentProgress.rewardedActivities.push(cafeRewardId);
    }

    if (!currentProgress.badges.includes("first-coffee")) {
      currentProgress.badges.push("first-coffee");
    }

    if (!currentProgress.badges.includes("first-conversation")) {
      currentProgress.badges.push("first-conversation");
    }

    try {
      localStorage.setItem(cafeMissionKey, "true");
    } catch (error) {
      console.error("No se pudo actualizar el estado de la misión:", error);
    }
  }

  const uniqueArrayFields = [
    "completedMissions",
    "completedLessons",
    "rewardedActivities",
    "badges",
    "activeDates",
    "celebratedRanks"
  ];

  uniqueArrayFields.forEach((field) => {
    currentProgress[field] = [...new Set(currentProgress[field])];
  });

  currentProgress.activeDates.sort();

  currentProgress.history = currentProgress.history
    .filter((entry) => (
      entry &&
      typeof entry.id === "string" &&
      typeof entry.title === "string" &&
      typeof entry.date === "string"
    ))
    .slice(0, 100);

  try {
    localStorage.setItem(progressKey, JSON.stringify(currentProgress));
    localStorage.setItem(migrationKey, "true");
  } catch (error) {
    console.error("No se pudo guardar la migración:", error);
  }

  return currentProgress;
}

const progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  } catch (error) {
    console.error("No se pudo guardar el progreso:", error);
  }
}


// ==================================================
// 10. HISTORIAL
// ==================================================

function addHistoryEntry(id, type, title, xp = 0) {
  const alreadyExists = progress.history.some(
    (entry) => entry.id === id
  );

  if (alreadyExists) return;

  progress.history.unshift({
    id,
    type,
    title,
    date: getLocalDate(),
    xp
  });

  progress.history = progress.history.slice(0, 100);
}


// ==================================================
// 11. DÍAS ACTIVOS
// ==================================================

function registerActiveDay() {
  const today = getLocalDate();

  if (!progress.activeDates.includes(today)) {
    progress.activeDates.push(today);
    progress.activeDates.sort();
  }
}

function getActiveDays() {
  return progress.activeDates.length;
}


// ==================================================
// 12. RACHA
// ==================================================

function getStreak() {
  const dates = [...progress.activeDates].sort();

  if (dates.length === 0) return 0;

  const today = getLocalDate();
  const lastDate = dates[dates.length - 1];
  const difference = getDateDifference(lastDate, today);

  if (difference > 1 || difference < 0) return 0;

  let streak = 1;

  for (let i = dates.length - 1; i > 0; i--) {
    const dayDifference = getDateDifference(dates[i - 1], dates[i]);

    if (dayDifference === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}


// ==================================================
// 13. INSIGNIAS
// ==================================================

function unlockBadge(badgeId) {
  if (progress.badges.includes(badgeId)) return false;

  const badge = badgeDefinitions.find(
    (item) => item.id === badgeId
  );

  if (!badge) return false;

  progress.badges.push(badgeId);

  addHistoryEntry(
    `badge:${badgeId}`,
    "badge",
    `Nueva insignia: ${badge.name}`,
    0
  );

  return true;
}

function checkBadgeMilestones() {
  if (getStreak() >= 7) {
    unlockBadge("consistency");
  }
}


// ==================================================
// 14. REGISTRAR ACTIVIDADES
// ==================================================

function registerActivity(activityId, title, type = "practice") {
  const today = getLocalDate();
  const historyId = `${type}:${activityId}:${today}`;

  registerActiveDay();
  addHistoryEntry(historyId, type, title, 0);
  checkBadgeMilestones();

  saveProgress();
  renderProgress();
}


// ==================================================
// 15. RECOMPENSAS
// ==================================================

function awardXP(activityId, amount, title, type = "practice") {
  const rewardId = `${type}:${activityId}`;

  if (
    progress.rewardedActivities.includes(rewardId) ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null
    };
  }

  const previousRank = getRank(progress.xp);

  progress.rewardedActivities.push(rewardId);
  progress.xp += amount;

  registerActiveDay();

  addHistoryEntry(
    `reward:${rewardId}`,
    type,
    title,
    amount
  );

  const newRank = getRank(progress.xp);
  let rankUp = null;

  if (
    newRank.id !== previousRank.id &&
    !progress.celebratedRanks.includes(newRank.id)
  ) {
    progress.celebratedRanks.push(newRank.id);
    rankUp = newRank;
  }

  checkBadgeMilestones();
  saveProgress();

  return {
    awarded: true,
    amount,
    rankUp
  };
}


// ==================================================
// 16. MOTOR PARA OTROS MÓDULOS
// ==================================================

window.CzeAmigoProgress = {
  award(activityId, amount, title, type = "practice") {
    const result = awardXP(activityId, amount, title, type);

    if (!result.awarded) {
      registerActivity(activityId, title, type);
    } else {
      renderProgress();
    }

    return result;
  },

  registerActivity,

  getSnapshot() {
    return {
      xp: progress.xp,
      rank: getRank(progress.xp),
      streak: getStreak(),
      activeDays: getActiveDays(),
      completedMissions: [...progress.completedMissions],
      completedLessons: [...progress.completedLessons],
      badges: [...progress.badges]
    };
  }
};


// ==================================================
// 17. RANGOS EN PANTALLA
// ==================================================

function updateRankDisplay(prefix) {
  const data = getRankProgress(progress.xp);

  const icon = document.getElementById(`${prefix}-rank-icon`);
  const name = document.getElementById(`${prefix}-rank-name`);
  const rankText = document.getElementById(`${prefix}-rank`);
  const bar = document.getElementById(`${prefix}-rank-bar`);
  const fill = document.getElementById(`${prefix}-rank-fill`);
  const next = document.getElementById(`${prefix}-rank-next`);

  if (icon) icon.textContent = data.rank.icon;
  if (name) name.textContent = data.rank.name;
  if (rankText) rankText.textContent = data.rank.name;

  if (fill) {
    fill.style.width = `${data.percentage}%`;
  }

  if (bar) {
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(data.percentage)));
    bar.setAttribute("aria-label", "Progreso hacia el siguiente rango");
  }

  if (next) {
    next.textContent = data.nextRank === null
      ? "¡Has alcanzado el rango máximo!"
      : `Te faltan ${data.remainingXP} XP para alcanzar ${data.nextRank.name}.`;
  }
}


// ==================================================
// 18. ESTADÍSTICAS
// ==================================================

function updateText(id, value) {
  const element = document.getElementById(id);

  if (element) element.textContent = value;
}

function updateStatistics() {
  const missions = progress.completedMissions.length;
  const lessons = progress.completedLessons.length;
  const words = 0;
  const days = getActiveDays();
  const streak = getStreak();

  updateText("home-xp", `${progress.xp} XP`);
  updateText("home-missions", missions);
  updateText("home-words", words);
  updateText("home-days", days);

  updateText("profile-xp", progress.xp);
  updateText("profile-xp-total", progress.xp);
  updateText("profile-missions", missions);
  updateText("profile-lessons", lessons);
  updateText("profile-words", words);
  updateText("profile-days", days);

  updateText("home-streak", `${streak} días`);
  updateText("profile-streak", streak);
  updateText("profile-streak-days", streak);

  const streakMessage = document.getElementById("profile-streak-message");

  if (streakMessage) {
    if (streak === 0) {
      streakMessage.textContent =
        "Completa una actividad para comenzar tu racha.";
    } else if (streak === 1) {
      streakMessage.textContent =
        "¡Has comenzado! Vuelve mañana para mantener tu racha.";
    } else {
      streakMessage.textContent =
        `¡Llevas ${streak} días consecutivos aprendiendo!`;
    }
  }
}


// ==================================================
// 19. ÚLTIMO LOGRO
// ==================================================

function renderLastAchievement() {
  const element = document.getElementById("home-last-achievement");

  if (!element) return;

  const latestBadge = progress.history.find(
    (entry) => entry.type === "badge"
  );

  if (latestBadge) {
    element.textContent = latestBadge.title;
    return;
  }

  // Recuperar el logro incluso si la insignia procede
  // de una versión anterior y no tiene historial.

  if (progress.badges.includes("first-coffee")) {
    element.textContent = "☕ Primer café · Misión completada";
    return;
  }

  if (progress.badges.includes("first-conversation")) {
    element.textContent = "💬 Primera conversación";
    return;
  }

  element.textContent = "Tu aventura está comenzando.";
}


// ==================================================
// 20. INSIGNIAS EN EL PERFIL
// ==================================================

function renderBadges() {
  const container = document.getElementById("profile-badges");

  if (!container) return;

  container.innerHTML = "";

  badgeDefinitions.forEach((badge) => {
    const unlocked = progress.badges.includes(badge.id);

    const card = document.createElement("article");
    card.className = unlocked
      ? "badge-card badge-unlocked"
      : "badge-card badge-locked";

    const icon = document.createElement("div");
    icon.className = "badge-icon";
    icon.textContent = badge.icon;

    const content = document.createElement("div");
    content.className = "badge-content";

    const title = document.createElement("h3");
    title.textContent = badge.name;

    const description = document.createElement("p");
    description.textContent = badge.description;

    const status = document.createElement("span");
    status.textContent = unlocked ? "Conseguida" : "Pendiente";

    content.append(title, description, status);
    card.append(icon, content);
    container.appendChild(card);
  });
}


// ==================================================
// 21. HISTORIAL EN EL PERFIL
// ==================================================

function renderHistory() {
  const container = document.getElementById("profile-history");

  if (!container) return;

  container.innerHTML = "";

  if (progress.history.length === 0) {
    container.textContent =
      "Aquí aparecerán tus actividades y logros.";
    return;
  }

  progress.history.slice(0, 10).forEach((entry) => {
    const item = document.createElement("article");
    item.className = "history-item";

    const content = document.createElement("div");
    content.className = "history-content";

    const title = document.createElement("strong");
    title.textContent = entry.title;

    const date = document.createElement("span");
    const parts = entry.date.split("-");
    date.textContent = `${parts[2]}/${parts[1]}/${parts[0]}`;

    const xp = document.createElement("span");
    xp.className = "history-xp";
    xp.textContent = entry.xp > 0 ? `+${entry.xp} XP` : "";

    content.append(title, date);
    item.append(content, xp);
    container.appendChild(item);
  });
}


// ==================================================
// 22. ESTADO DE LA MISIÓN EN LA INTERFAZ
// ==================================================

function updateCafeMissionDisplay() {
  const button = document.getElementById("start-cafe-mission");
  const status = document.getElementById("cafe-mission-status");
  const categoryStatus = document.getElementById("daily-missions-status");

  const completed = progress.completedMissions.includes("cafe-01");

  if (button) {
    if (completed) {
      button.textContent = "Volver a practicar →";
      button.setAttribute(
        "aria-label",
        "Repetir la misión Un café en Polonia. Recompensa ya conseguida."
      );
      button.title = "Misión completada. Puedes repetirla para practicar.";
    } else {
      button.textContent = "Comenzar misión →";
      button.setAttribute("aria-label", "Comenzar la misión Un café en Polonia");
      button.removeAttribute("title");
    }
  }

  if (status) {
    status.textContent = completed
      ? "☕ Misión completada"
      : "Disponible en Misiones";
  }

  if (categoryStatus) {
    categoryStatus.textContent = completed
      ? "1 misión completada"
      : "1 misión disponible";
  }
}

// ==================================================
// 23. ACTUALIZAR TODA LA INTERFAZ
// ==================================================

function renderProgress() {
  updateRankDisplay("home");
  updateRankDisplay("profile");

  updateStatistics();
  renderLastAchievement();
  renderBadges();
  renderHistory();
  updateCafeMissionDisplay();
}


// ==================================================
// 24. CELEBRACIÓN DE NUEVO RANGO
// ==================================================

function createRankCelebration(rank) {
  if (!rank) return "";

  return `
    <div class="rank-celebration">
      <div class="rank-celebration-mascot">🦅</div>
      <p class="eyebrow">¡NUEVO RANGO!</p>
      <div class="rank-celebration-icon">${rank.icon}</div>
      <h2>¡Ahora eres ${rank.name}!</h2>
      <p>Tu aventura por Polonia continúa. ¡Sigue aprendiendo!</p>
    </div>
  `;
}


// ==================================================
// 25. MISIÓN 01 - UN CAFÉ EN POLONIA
// ==================================================

const startCafeButton = document.getElementById("start-cafe-mission");

let cafeStep = 0;
let cafeAnswered = false;
let cafeMissionPanel = null;

const cafeMission = [
  {
    speaker: "Camarera",
    polish: "Dzień dobry!",
    translation: "¡Buenos días!",
    pronunciation: "DYEN DO-bri",
    question: "La camarera te saluda. ¿Qué respondes?",
    options: ["Dzień dobry", "Dobranoc", "Do widzenia"],
    correct: 0,
    explanation: "¡Exacto! Dzień dobry es una forma habitual y educada de saludar durante el día."
  },
  {
    speaker: "Camarera",
    polish: "Co podać?",
    translation: "¿Qué te sirvo?",
    pronunciation: "Tso PO-dach",
    question: "Quieres pedir un café. ¿Qué dices?",
    options: ["Dziękuję", "Poproszę kawę", "Do widzenia"],
    correct: 1,
    explanation: "¡Muy bien! Poproszę kawę significa «Un café, por favor». Es una expresión muy útil para pedir algo."
  },
  {
    speaker: "Camarera",
    polish: "Czy coś jeszcze?",
    translation: "¿Algo más?",
    pronunciation: "Chi chosh YESH-che",
    question: "No quieres pedir nada más. ¿Qué respondes?",
    options: ["Dzień dobry", "Poproszę kawę", "Nie, dziękuję"],
    correct: 2,
    explanation: "¡Correcto! Nie, dziękuję significa «No, gracias»."
  },
  {
    speaker: "Camarera",
    polish: "Kartą czy gotówką?",
    translation: "¿Con tarjeta o en efectivo?",
    pronunciation: "KAR-tom chi go-TUUF-kom",
    question: "Quieres pagar con tarjeta. ¿Qué dices?",
    options: ["Kartą, proszę", "Nie, dziękuję", "Dzień dobry"],
    correct: 0,
    explanation: "¡Excelente! Kartą, proszę significa «Con tarjeta, por favor»."
  },
  {
    speaker: "Camarera",
    polish: "Proszę. Miłego dnia!",
    translation: "Aquí tiene. ¡Que tenga un buen día!",
    pronunciation: "PRO-she. Mi-WE-go DNIA",
    question: "Recibes tu café. ¿Cómo te despides?",
    options: ["Co podać?", "Dziękuję, do widzenia", "Poproszę kawę"],
    correct: 1,
    explanation: "¡Perfecto! Has terminado la conversación de forma educada: «Gracias, hasta luego»."
  }
];


// ==================================================
// 26. CREAR LA PANTALLA DE LA MISIÓN
// ==================================================

if (startCafeButton) {
  cafeMissionPanel = document.createElement("section");

  cafeMissionPanel.id = "cafe-mission-stage";
  cafeMissionPanel.className = "app-screen";
  cafeMissionPanel.dataset.screen = "cafe-mission";
  cafeMissionPanel.hidden = true;

  const mainElement = document.querySelector("main");

  if (mainElement) {
    mainElement.appendChild(cafeMissionPanel);
  } else {
    cafeMissionPanel = null;
  }
}


// ==================================================
// 27. MOSTRAR UNA ETAPA
// ==================================================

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

    <button type="button" class="primary-button" id="cafe-next" hidden>
      Continuar →
    </button>

    <button type="button" class="primary-button" id="cafe-retry" hidden>
      Intentar de nuevo
    </button>

    <button type="button" class="primary-button" id="cafe-exit">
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

  document.getElementById("cafe-next").addEventListener("click", nextCafeStep);
  document.getElementById("cafe-retry").addEventListener("click", renderCafeStep);
  document.getElementById("cafe-exit").addEventListener("click", exitCafeMission);
}


// ==================================================
// 28. COMPROBAR LAS RESPUESTAS
// ==================================================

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


// ==================================================
// 29. AVANZAR EN LA MISIÓN
// ==================================================

function nextCafeStep() {
  cafeStep++;

  if (cafeStep < cafeMission.length) {
    renderCafeStep();
  } else {
    completeCafeMission();
  }
}


// ==================================================
// 30. COMPLETAR LA MISIÓN
// ==================================================

function completeCafeMission() {
  const alreadyCompleted =
    progress.completedMissions.includes("cafe-01");

  let rewardResult = {
    awarded: false,
    amount: 0,
    rankUp: null
  };

  if (!alreadyCompleted) {
    progress.completedMissions.push("cafe-01");

    rewardResult = awardXP(
      "cafe-01",
      XP_REWARDS.mission,
      "Misión completada: Un café en Polonia",
      "mission"
    );

    unlockBadge("first-coffee");
    unlockBadge("first-conversation");

    try {
      localStorage.setItem(cafeMissionKey, "true");
    } catch (error) {
      console.error("No se pudo guardar la misión:", error);
    }
  } else {
    registerActivity(
      "cafe-01",
      "Práctica: Un café en Polonia",
      "mission"
    );
  }

  saveProgress();
  renderProgress();

  const rankCelebration = rewardResult.rankUp
    ? createRankCelebration(rewardResult.rankUp)
    : "";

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

      <h2>⭐ ${rewardResult.awarded ? "+50 XP" : "Misión completada"}</h2>

      <p>
        ${rewardResult.awarded
          ? "Has ganado 50 puntos de experiencia."
          : "Ya habías obtenido la recompensa de esta misión."}
      </p>

      ${rankCelebration}

      <button type="button" class="primary-button" id="cafe-finish">
        Volver a misiones →
      </button>
    </div>
  `;

  document.getElementById("cafe-finish").addEventListener(
    "click",
    exitCafeMission
  );
}


// ==================================================
// 31. SALIR DE LA MISIÓN
// ==================================================

function exitCafeMission() {
  cafeStep = 0;

  if (window.location.hash !== "#misiones") {
    window.location.hash = "misiones";
  } else {
    showScreen("misiones");
  }
}


// ==================================================
// 32. INICIAR LA MISIÓN
// ==================================================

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


// ==================================================
// 33. INICIAR LA APLICACIÓN
// ==================================================

renderProgress();

const initialScreen = window.location.hash.replace("#", "");

if (document.querySelector(`[data-screen="${initialScreen}"]`)) {
  showScreen(initialScreen);
} else {
  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
}


// ==================================================
// FIN DEL MOTOR CZEŚĆ AMIGO
// ==================================================
