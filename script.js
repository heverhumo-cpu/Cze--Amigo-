
// ==================================================
// CZEŚĆ AMIGO
// MOTOR CENTRAL DE APRENDIZAJE Y PROGRESO
// Versión 3
// ==================================================


// ==================================================
// 1. CONFIGURACIÓN GENERAL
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

const MODULE_SCREENS = {
  vocabulario: "cursos",
  gramatica: "cursos",
  conversaciones: "cursos",
  ejercicios: "cursos",
  "cafe-mission": "misiones"
};


// ==================================================
// 2. NAVEGACIÓN
// ==================================================

const navigationLinks = document.querySelectorAll("[data-view]");

function getNavigationParent(screenName) {
  return MODULE_SCREENS[screenName] || screenName;
}

function showScreen(screenName) {
  const targetScreen = document.querySelector(
    `[data-screen="${screenName}"]`
  );

  if (!targetScreen) return false;

  document.querySelectorAll("[data-screen]").forEach((screen) => {
    screen.hidden = true;
  });

  targetScreen.hidden = false;

  const navigationParent = getNavigationParent(screenName);

  navigationLinks.forEach((link) => {
    const isActive = link.dataset.view === navigationParent;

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

  return true;
}


// ==================================================
// 3. CAMBIOS DE PANTALLA
// ==================================================

function navigateTo(screenName) {
  if (!document.querySelector(`[data-screen="${screenName}"]`)) {
    return;
  }

  const newHash = `#${screenName}`;

  if (window.location.hash !== newHash) {
    window.location.hash = screenName;
  } else {
    showScreen(screenName);
  }
}

navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const screenName = link.dataset.view;

    if (!document.querySelector(`[data-screen="${screenName}"]`)) {
      return;
    }

    event.preventDefault();
    navigateTo(screenName);
  });
});

window.addEventListener("hashchange", () => {
  const screenName = window.location.hash.slice(1);

  if (showScreen(screenName)) {
    return;
  }

  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
});


// ==================================================
// 4. SELECCIÓN DEL NIVEL
// ==================================================

const levelCards = document.querySelectorAll(".level-card");

let selectedLevel = "A0";

levelCards.forEach((card) => {
  const levelName = card.textContent.trim();

  const isSelected = levelName === selectedLevel;

  card.classList.toggle("selected", isSelected);
  card.setAttribute("aria-pressed", String(isSelected));

  card.addEventListener("click", () => {
    selectedLevel = levelName;

    levelCards.forEach((item) => {
      const selected = item === card;

      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });

    console.log("Nivel seleccionado:", selectedLevel);
  });
});


// ==================================================
// 5. RANGOS DE AVENTURA
// ==================================================

const adventureRanks = [
  {
    id: "beginner",
    name: "Principiante",
    icon: "🌱",
    minXP: 0,
    nextXP: 100
  },
  {
    id: "explorer",
    name: "Explorador",
    icon: "🧭",
    minXP: 100,
    nextXP: 250
  },
  {
    id: "traveler",
    name: "Viajero",
    icon: "🏡",
    minXP: 250,
    nextXP: 500
  },
  {
    id: "resident",
    name: "Residente",
    icon: "⭐",
    minXP: 500,
    nextXP: 1000
  },
  {
    id: "poland-friend",
    name: "Amigo de Polonia",
    icon: "🦅",
    minXP: 1000,
    nextXP: null
  }
];

function getRank(xp) {
  let currentRank = adventureRanks[0];

  for (const rank of adventureRanks) {
    if (xp >= rank.minXP) {
      currentRank = rank;
    }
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
    percentage: Math.min(
      100,
      Math.max(0, (earned / range) * 100)
    ),
    remainingXP: Math.max(0, rank.nextXP - xp),
    currentXP: earned
  };
}


// ==================================================
// 6. DEFINICIÓN DE INSIGNIAS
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
// 7. FECHAS Y CALENDARIO
// ==================================================

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateToNumber(dateString) {
  if (typeof dateString !== "string") return NaN;

  const parts = dateString.split("-").map(Number);

  if (
    parts.length !== 3 ||
    parts.some((part) => !Number.isFinite(part))
  ) {
    return NaN;
  }

  return Date.UTC(
    parts[0],
    parts[1] - 1,
    parts[2]
  ) / 86400000;
}

function getDateDifference(dateA, dateB) {
  return dateToNumber(dateB) - dateToNumber(dateA);
}

function formatDate(dateString) {
  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}


// ==================================================
// 8. ESTRUCTURA DEL PROGRESO
// ==================================================

function createEmptyProgress() {
  return {
    version: 3,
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
// 9. VALIDACIÓN Y CARGA DEL PROGRESO
// ==================================================

function loadProgress() {
  let savedProgress = null;

  try {
    savedProgress = JSON.parse(
      localStorage.getItem(progressKey)
    );
  } catch (error) {
    console.error("No se pudo leer el progreso:", error);
  }

  const currentProgress = createEmptyProgress();

  if (
    savedProgress &&
    typeof savedProgress === "object" &&
    !Array.isArray(savedProgress)
  ) {
    const savedXP = Number(savedProgress.xp);

    currentProgress.xp = Number.isFinite(savedXP)
      ? Math.max(0, savedXP)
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

  // Recuperar una misión antigua si fuera necesario.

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

  // Una misión completada nunca vuelve a entregar su recompensa.

  if (currentProgress.completedMissions.includes("cafe-01")) {
    if (!currentProgress.rewardedActivities.includes(cafeRewardId)) {
      currentProgress.rewardedActivities.push(cafeRewardId);
    }

    if (!currentProgress.badges.includes("first-coffee")) {
      currentProgress.badges.push("first-coffee");
    }

    try {
      localStorage.setItem(cafeMissionKey, "true");
    } catch (error) {
      console.error("No se pudo actualizar la misión:", error);
    }
  }

  // Eliminar elementos duplicados.

  const uniqueFields = [
    "completedMissions",
    "completedLessons",
    "rewardedActivities",
    "badges",
    "activeDates",
    "celebratedRanks"
  ];

  uniqueFields.forEach((field) => {
    currentProgress[field] = [
      ...new Set(currentProgress[field])
    ];
  });

  // Validar fechas.

  currentProgress.activeDates = currentProgress.activeDates
    .filter((date) => (
      typeof date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(dateToNumber(date))
    ))
    .sort();

  // Validar historial.

  currentProgress.history = currentProgress.history
    .filter((entry) => (
      entry &&
      typeof entry.id === "string" &&
      typeof entry.title === "string" &&
      typeof entry.date === "string"
    ))
    .slice(0, 100);

  currentProgress.version = 3;

  try {
    localStorage.setItem(
      progressKey,
      JSON.stringify(currentProgress)
    );

    localStorage.setItem(migrationKey, "true");
  } catch (error) {
    console.error("No se pudo guardar el progreso:", error);
  }

  return currentProgress;
}

const progress = loadProgress();


// ==================================================
// 10. GUARDAR EL PROGRESO
// ==================================================

function saveProgress() {
  try {
    localStorage.setItem(
      progressKey,
      JSON.stringify(progress)
    );

    return true;
  } catch (error) {
    console.error("No se pudo guardar el progreso:", error);
    return false;
  }
}


// ==================================================
// 11. HISTORIAL DE ACTIVIDADES
// ==================================================

function addHistoryEntry(id, type, title, xp = 0) {
  const alreadyExists = progress.history.some(
    (entry) => entry.id === id
  );

  if (alreadyExists) return false;

  progress.history.unshift({
    id,
    type,
    title,
    date: getLocalDate(),
    xp
  });

  progress.history = progress.history.slice(0, 100);

  return true;
}


// ==================================================
// 12. DÍAS ACTIVOS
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
// 13. RACHA DE APRENDIZAJE
// ==================================================

function getStreak() {
  const dates = [...progress.activeDates].sort();

  if (dates.length === 0) return 0;

  const today = getLocalDate();
  const lastDate = dates[dates.length - 1];

  const difference = getDateDifference(lastDate, today);

  if (difference > 1 || difference < 0) {
    return 0;
  }

  let streak = 1;

  for (let i = dates.length - 1; i > 0; i--) {
    const dayDifference = getDateDifference(
      dates[i - 1],
      dates[i]
    );

    if (dayDifference === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}


// ==================================================
// 14. SISTEMA DE INSIGNIAS
// ==================================================

function unlockBadge(badgeId) {
  if (progress.badges.includes(badgeId)) {
    return false;
  }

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
// 15. REGISTRAR UNA ACTIVIDAD
// ==================================================

function registerActivity(
  activityId,
  title,
  type = "practice"
) {
  if (
    typeof activityId !== "string" ||
    typeof title !== "string" ||
    !activityId.trim() ||
    !title.trim()
  ) {
    return false;
  }

  const today = getLocalDate();
  const historyId = `${type}:${activityId}:${today}`;

  registerActiveDay();

  addHistoryEntry(
    historyId,
    type,
    title,
    0
  );

  checkBadgeMilestones();

  saveProgress();
  renderProgress();

  return true;
}


// ==================================================
// 16. SISTEMA CENTRAL DE RECOMPENSAS
// ==================================================

function awardXP(
  activityId,
  amount,
  title,
  type = "practice"
) {
  const rewardId = `${type}:${activityId}`;

  if (
    typeof activityId !== "string" ||
    !activityId.trim() ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    progress.rewardedActivities.includes(rewardId)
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
// 17. COMPLETAR UNA MISIÓN
// Preparado para futuras misiones.
// ==================================================

function completeMission(
  missionId,
  title,
  amount = XP_REWARDS.mission
) {
  if (
    typeof missionId !== "string" ||
    !missionId.trim()
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null
    };
  }

  if (progress.completedMissions.includes(missionId)) {
    registerActivity(
      missionId,
      `Práctica: ${title}`,
      "mission"
    );

    return {
      awarded: false,
      amount: 0,
      rankUp: null
    };
  }

  progress.completedMissions.push(missionId);

  const result = awardXP(
    missionId,
    amount,
    `Misión completada: ${title}`,
    "mission"
  );

  saveProgress();
  renderProgress();

  return result;
}


// ==================================================
// 18. COMPLETAR UNA LECCIÓN
// Preparado para el módulo de cursos.
// ==================================================

function completeLesson(
  lessonId,
  title,
  amount = XP_REWARDS.lesson
) {
  if (
    typeof lessonId !== "string" ||
    !lessonId.trim()
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null
    };
  }

  if (progress.completedLessons.includes(lessonId)) {
    registerActivity(
      lessonId,
      `Repaso: ${title}`,
      "lesson"
    );

    return {
      awarded: false,
      amount: 0,
      rankUp: null
    };
  }

  progress.completedLessons.push(lessonId);

  const result = awardXP(
    lessonId,
    amount,
    `Lección completada: ${title}`,
    "lesson"
  );

  saveProgress();
  renderProgress();

  return result;
}


// ==================================================
// 19. INTERFAZ PARA OTROS MÓDULOS
// ==================================================

window.CzeAmigoProgress = {
  award(activityId, amount, title, type = "practice") {
    const result = awardXP(
      activityId,
      amount,
      title,
      type
    );

    if (!result.awarded) {
      registerActivity(
        activityId,
        title,
        type
      );
    } else {
      renderProgress();
    }

    return result;
  },

  completeMission,

  completeLesson,

  registerActivity,

  getSnapshot() {
    return {
      xp: progress.xp,
      rank: { ...getRank(progress.xp) },
      streak: getStreak(),
      activeDays: getActiveDays(),
      completedMissions: [...progress.completedMissions],
      completedLessons: [...progress.completedLessons],
      rewardedActivities: [...progress.rewardedActivities],
      badges: [...progress.badges],
      activeDates: [...progress.activeDates],
      history: progress.history.map((entry) => ({ ...entry }))
    };
  }
};


// ==================================================
// 20. ACTUALIZAR LOS RANGOS EN PANTALLA
// ==================================================

function updateRankDisplay(prefix) {
  const data = getRankProgress(progress.xp);

  const icon = document.getElementById(
    `${prefix}-rank-icon`
  );

  const name = document.getElementById(
    `${prefix}-rank-name`
  );

  const rankText = document.getElementById(
    `${prefix}-rank`
  );

  const bar = document.getElementById(
    `${prefix}-rank-bar`
  );

  const fill = document.getElementById(
    `${prefix}-rank-fill`
  );

  const next = document.getElementById(
    `${prefix}-rank-next`
  );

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

    bar.setAttribute(
      "aria-valuenow",
      String(Math.round(data.percentage))
    );

    bar.setAttribute(
      "aria-label",
      "Progreso hacia el siguiente rango"
    );
  }

  if (next) {
    next.textContent = data.nextRank === null
      ? "¡Has alcanzado el rango máximo!"
      : `Te faltan ${data.remainingXP} XP para alcanzar ${data.nextRank.name}.`;
  }
}


// ==================================================
// 21. ACTUALIZAR ESTADÍSTICAS
// ==================================================

function updateText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function updateStatistics() {
  const missions = progress.completedMissions.length;
  const lessons = progress.completedLessons.length;

  // El vocabulario se conectará cuando exista su módulo.
  const words = 0;

  const days = getActiveDays();
  const streak = getStreak();

  // INICIO

  updateText("home-xp", `${progress.xp} XP`);
  updateText("home-missions", missions);
  updateText("home-words", words);
  updateText("home-days", days);
  updateText("home-streak", `${streak} días`);

  // PERFIL

  updateText("profile-xp", progress.xp);
  updateText("profile-xp-total", progress.xp);
  updateText("profile-missions", missions);
  updateText("profile-lessons", lessons);
  updateText("profile-words", words);
  updateText("profile-days", days);
  updateText("profile-streak", streak);
  updateText("profile-streak-days", streak);

  const streakMessage = document.getElementById(
    "profile-streak-message"
  );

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
// 22. ÚLTIMO LOGRO
// ==================================================

function renderLastAchievement() {
  const element = document.getElementById(
    "home-last-achievement"
  );

  if (!element) return;

  const latestBadge = progress.history.find(
    (entry) => entry.type === "badge"
  );

  if (latestBadge) {
    element.textContent = latestBadge.title;
    return;
  }

  if (progress.badges.includes("first-coffee")) {
    element.textContent =
      "☕ Primer café · Misión completada";
    return;
  }

  if (progress.badges.includes("first-conversation")) {
    element.textContent = "💬 Primera conversación";
    return;
  }

  element.textContent = "Tu aventura está comenzando.";
}


// ==================================================
// 23. MOSTRAR INSIGNIAS
// ==================================================

function renderBadges() {
  const container = document.getElementById(
    "profile-badges"
  );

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

    const category = document.createElement("span");
    category.className = "badge-category";
    category.textContent = badge.category;

    const status = document.createElement("span");
    status.className = "badge-status";
    status.textContent = unlocked
      ? "Conseguida"
      : "Pendiente";

    content.append(
      title,
      description,
      category,
      status
    );

    card.append(icon, content);
    container.appendChild(card);
  });
}


// ==================================================
// 24. MOSTRAR HISTORIAL
// ==================================================

function renderHistory() {
  const container = document.getElementById(
    "profile-history"
  );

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
    date.textContent = formatDate(entry.date);

    const xp = document.createElement("span");
    xp.className = "history-xp";

    xp.textContent = entry.xp > 0
      ? `+${entry.xp} XP`
      : "";

    content.append(title, date);
    item.append(content, xp);

    container.appendChild(item);
  });
}


// ==================================================
// 25. ACTUALIZAR EL PASAPORTE
// ==================================================

function updatePassport() {
  const destinations = document.getElementById(
    "passport-destinations"
  );

  const stamps = document.getElementById(
    "passport-stamps"
  );

  // No se inventan destinos ni sellos.
  // Se conectarán cuando exista el sistema de exploración.

  if (destinations) {
    destinations.textContent = "0";
  }

  if (stamps) {
    stamps.textContent = "0";
  }
}


// ==================================================
// 26. ESTADO DE LA MISIÓN DEL CAFÉ
// ==================================================

function updateCafeMissionDisplay() {
  const button = document.getElementById(
    "start-cafe-mission"
  );

  const status = document.getElementById(
    "cafe-mission-status"
  );

  const categoryStatus = document.getElementById(
    "daily-missions-status"
  );

  const completed = progress.completedMissions.includes(
    "cafe-01"
  );

  if (button) {
    if (completed) {
      button.textContent = "Volver a practicar →";

      button.setAttribute(
        "aria-label",
        "Repetir la misión Un café en Polonia. Recompensa ya conseguida."
      );

      button.title =
        "Misión completada. Puedes repetirla para practicar.";
    } else {
      button.textContent = "Comenzar misión →";

      button.setAttribute(
        "aria-label",
        "Comenzar la misión Un café en Polonia"
      );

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
// 27. ACTUALIZACIÓN GENERAL
// ==================================================

function renderProgress() {
  updateRankDisplay("home");
  updateRankDisplay("profile");

  updateStatistics();
  renderLastAchievement();
  renderBadges();
  renderHistory();
  updatePassport();
  updateCafeMissionDisplay();
}


// ==================================================
// 28. CELEBRACIÓN DE NUEVO RANGO
// ==================================================

function createRankCelebration(rank) {
  if (!rank) return "";

  return `
    <div class="rank-celebration">
      <div class="rank-celebration-mascot">🦅</div>

      <p class="eyebrow">¡NUEVO RANGO!</p>

      <div class="rank-celebration-icon">
        ${rank.icon}
      </div>

      <h2>¡Ahora eres ${rank.name}!</h2>

      <p>
        Tu aventura por Polonia continúa.
        ¡Sigue aprendiendo!
      </p>
    </div>
  `;
}


// ==================================================
// 29. MISIÓN 01 - UN CAFÉ EN POLONIA
// ==================================================

const startCafeButton = document.getElementById(
  "start-cafe-mission"
);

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
    options: [
      "Dzień dobry",
      "Dobranoc",
      "Do widzenia"
    ],
    correct: 0,
    explanation:
      "¡Exacto! Dzień dobry es una forma habitual y educada de saludar durante el día."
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
    explanation:
      "¡Muy bien! Poproszę kawę significa «Un café, por favor». Es una expresión muy útil para pedir algo."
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
    explanation:
      "¡Correcto! Nie, dziękuję significa «No, gracias»."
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
    explanation:
      "¡Excelente! Kartą, proszę significa «Con tarjeta, por favor»."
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
    explanation:
      "¡Perfecto! Has terminado la conversación de forma educada: «Gracias, hasta luego»."
  }
];


// ==================================================
// 30. CREAR LA PANTALLA DE LA MISIÓN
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
// 31. MOSTRAR UNA ETAPA
// ==================================================

function renderCafeStep() {
  if (!cafeMissionPanel) return;

  cafeAnswered = false;

  const step = cafeMission[cafeStep];

  if (!step) return;

  cafeMissionPanel.innerHTML = `
    <p class="eyebrow">
      MISIÓN 01 · UN CAFÉ EN POLONIA
    </p>

    <h2>☕ La conversación</h2>

    <p>Etapa ${cafeStep + 1} de ${cafeMission.length}</p>

    <div class="daily-phrase">
      <p><strong>${step.speaker}</strong></p>

      <h2>${step.polish}</h2>

      <p class="translation">
        ${step.translation}
      </p>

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
      hidden
    >
      Continuar →
    </button>

    <button
      type="button"
      class="primary-button"
      id="cafe-retry"
      hidden
    >
      Intentar de nuevo
    </button>

    <button
      type="button"
      class="primary-button"
      id="cafe-exit"
    >
      Volver a misiones
    </button>
  `;

  const optionsContainer = document.getElementById(
    "cafe-options"
  );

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

  document.getElementById(
    "cafe-next"
  ).addEventListener("click", nextCafeStep);

  document.getElementById(
    "cafe-retry"
  ).addEventListener("click", renderCafeStep);

  document.getElementById(
    "cafe-exit"
  ).addEventListener("click", exitCafeMission);
}


// ==================================================
// 32. COMPROBAR LAS RESPUESTAS
// ==================================================

if (cafeMissionPanel) {
  cafeMissionPanel.addEventListener("click", (event) => {
    const answerButton = event.target.closest("[data-answer]");

    if (!answerButton || cafeAnswered) return;

    const selectedAnswer = Number(
      answerButton.dataset.answer
    );

    const step = cafeMission[cafeStep];

    if (!step) return;

    const feedback = document.getElementById(
      "cafe-feedback"
    );

    const nextButton = document.getElementById(
      "cafe-next"
    );

    const retryButton = document.getElementById(
      "cafe-retry"
    );

    cafeAnswered = true;

    // Evitar múltiples respuestas en la misma etapa.

    cafeMissionPanel
      .querySelectorAll("[data-answer]")
      .forEach((button) => {
        button.disabled = true;
      });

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
// 33. AVANZAR EN LA MISIÓN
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
// 34. COMPLETAR LA MISIÓN
// ==================================================

function completeCafeMission() {
  const alreadyCompleted = progress.completedMissions.includes(
    "cafe-01"
  );

  let rewardResult = {
    awarded: false,
    amount: 0,
    rankUp: null
  };

  if (!alreadyCompleted) {
    rewardResult = completeMission(
      "cafe-01",
      "Un café en Polonia",
      XP_REWARDS.mission
    );

    unlockBadge("first-coffee");

    saveProgress();
  } else {
    registerActivity(
      "cafe-01",
      "Práctica: Un café en Polonia",
      "mission"
    );
  }

  try {
    localStorage.setItem(cafeMissionKey, "true");
  } catch (error) {
    console.error("No se pudo guardar la misión:", error);
  }

  saveProgress();
  renderProgress();

  const rankCelebration = rewardResult.rankUp
    ? createRankCelebration(rewardResult.rankUp)
    : "";

  const rewardMessage = rewardResult.awarded
    ? `
      <h2>⭐ +${rewardResult.amount} XP</h2>
      <p>Has ganado puntos de experiencia.</p>
    `
    : `
      <h2>☕ Misión completada</h2>
      <p>Ya habías obtenido la recompensa de esta misión.</p>
    `;

  cafeMissionPanel.innerHTML = `
    <div class="welcome">
      <p class="eyebrow">MISIÓN COMPLETADA</p>

      <div class="mascot">
        <span>🦅</span>
        <p>
          ¡Lo has conseguido! Tu primera aventura ha terminado.
        </p>
      </div>

      <h2>¡Gratulacje!</h2>

      <p>
        Has completado tu primer pedido en polaco.
        Ya sabes saludar, pedir un café y pagar con tarjeta.
      </p>

      ${rewardMessage}

      ${rankCelebration}

      <button
        type="button"
        class="primary-button"
        id="cafe-finish"
      >
        Volver a misiones →
      </button>
    </div>
  `;

  document.getElementById(
    "cafe-finish"
  ).addEventListener("click", exitCafeMission);
}


// ==================================================
// 35. SALIR DE LA MISIÓN
// ==================================================

function exitCafeMission() {
  cafeStep = 0;
  navigateTo("misiones");
}


// ==================================================
// 36. INICIAR LA MISIÓN
// ==================================================

if (startCafeButton && cafeMissionPanel) {
  startCafeButton.addEventListener("click", () => {
    cafeStep = 0;

    renderCafeStep();
    navigateTo("cafe-mission");
  });
}


// ==================================================
// 37. INICIAR LA APLICACIÓN
// ==================================================

renderProgress();

const initialScreen = window.location.hash.slice(1);

if (initialScreen === "cafe-mission" && cafeMissionPanel) {
  cafeStep = 0;
  renderCafeStep();
}

if (!showScreen(initialScreen)) {
  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
}


// ==================================================
// FIN DEL MOTOR CZEŚĆ AMIGO
// ==================================================
