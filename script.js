// ==================================================
// CZEŚĆ AMIGO
// MOTOR CENTRAL DE APRENDIZAJE Y PROGRESO
// VERSIÓN 6
// ==================================================


// ==================================================
// 1. CONFIGURACIÓN GENERAL
// ==================================================

const STORAGE_KEYS = {
  progress: "cze-amigo-progress-v1",
  cafeMission: "cze-amigo-cafe-mission-v1",
  migration: "cze-amigo-progress-migration-v2",
  level: "cze-amigo-selected-level-v1"
};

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

const AVAILABLE_LEVELS = ["A0", "A1", "A2", "B1", "B2"];


// ==================================================
// 2. RANGOS DE AVENTURA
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
  const index = adventureRanks.indexOf(rank);

  if (rank.nextXP === null) {
    return {
      rank,
      nextRank: null,
      percentage: 100,
      remainingXP: 0,
      currentXP: xp - rank.minXP
    };
  }

  const nextRank = adventureRanks[index + 1];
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
// 3. DEFINICIÓN DE INSIGNIAS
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
// 4. ESTRUCTURA DEL PROGRESO
// ==================================================

function createEmptyProgress() {
  return {
    version: 5,
    xp: 0,
    completedMissions: [],
    completedLessons: [],
    completedChallenges: [],
    rewardedActivities: [],
    learnedWords: [],
    discoveredDestinations: [],
    passportStamps: [],
    badges: [],
    activeDates: [],
    history: [],
    celebratedRanks: []
  };
}

function uniqueArray(value) {
  return Array.isArray(value)
    ? [...new Set(value)]
    : [];
}

function isValidId(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function isValidTitle(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function isValidReward(amount) {
  return (
    Number.isInteger(amount) &&
    amount > 0 &&
    amount <= 10000
  );
}


// ==================================================
// 5. FECHAS Y CALENDARIO
// ==================================================

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateToNumber(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return NaN;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return NaN;
  }

  return Date.UTC(year, month - 1, day) / 86400000;
}

function getDateDifference(dateA, dateB) {
  return dateToNumber(dateB) - dateToNumber(dateA);
}

function formatDate(dateString) {
  if (typeof dateString !== "string") return "";

  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}


// ==================================================
// 6. NORMALIZACIÓN DE DATOS
// ==================================================

function normalizeProgress(savedProgress) {
  const current = createEmptyProgress();

  if (
    !savedProgress ||
    typeof savedProgress !== "object" ||
    Array.isArray(savedProgress)
  ) {
    return current;
  }

  const savedXP = Number(savedProgress.xp);

  current.xp = Number.isFinite(savedXP)
    ? Math.max(0, Math.floor(savedXP))
    : 0;

  const arrayFields = [
    "completedMissions",
    "completedLessons",
    "completedChallenges",
    "rewardedActivities",
    "discoveredDestinations",
    "passportStamps",
    "badges",
    "celebratedRanks"
  ];

  arrayFields.forEach((field) => {
    if (Array.isArray(savedProgress[field])) {
      current[field] = uniqueArray(
        savedProgress[field].filter(isValidId)
      );
    }
  });

  current.learnedWords = Array.isArray(savedProgress.learnedWords)
    ? savedProgress.learnedWords.filter((word) => (
        word &&
        typeof word === "object" &&
        isValidId(word.id) &&
        isValidTitle(word.word)
      )).map((word) => ({
        id: word.id,
        word: word.word,
        date: Number.isFinite(dateToNumber(word.date))
          ? word.date
          : getLocalDate()
      }))
    : [];

  current.activeDates = uniqueArray(
    Array.isArray(savedProgress.activeDates)
      ? savedProgress.activeDates
      : []
  )
    .filter((date) => Number.isFinite(dateToNumber(date)))
    .sort();

  current.history = Array.isArray(savedProgress.history)
    ? savedProgress.history
        .filter((entry) => (
          entry &&
          typeof entry === "object" &&
          isValidId(entry.id) &&
          isValidTitle(entry.title) &&
          Number.isFinite(dateToNumber(entry.date))
        ))
        .map((entry) => ({
          id: entry.id,
          type: isValidId(entry.type) ? entry.type : "activity",
          title: entry.title,
          date: entry.date,
          xp: Number.isFinite(Number(entry.xp))
            ? Math.max(0, Math.floor(Number(entry.xp)))
            : 0
        }))
        .filter((entry, index, array) => (
          array.findIndex((item) => item.id === entry.id) === index
        ))
        .slice(0, 100)
    : [];

  return current;
}


// ==================================================
// 7. CARGA Y MIGRACIÓN DEL PROGRESO
// ==================================================

function loadProgress() {
  let savedProgress = null;
  let oldMissionCompleted = false;
  let migrationAlreadyDone = false;

  try {
    const rawProgress = localStorage.getItem(
      STORAGE_KEYS.progress
    );

    savedProgress = rawProgress
      ? JSON.parse(rawProgress)
      : null;

    oldMissionCompleted =
      localStorage.getItem(STORAGE_KEYS.cafeMission) === "true";

    migrationAlreadyDone =
      localStorage.getItem(STORAGE_KEYS.migration) === "true";
  } catch (error) {
    console.error("Error leyendo el progreso:", error);
  }

  const current = normalizeProgress(savedProgress);

  const cafeRewardId = "mission:cafe-01";

  if (
    oldMissionCompleted &&
    !current.completedMissions.includes("cafe-01")
  ) {
    current.completedMissions.push("cafe-01");

    if (
      !migrationAlreadyDone &&
      !current.rewardedActivities.includes(cafeRewardId)
    ) {
      current.xp += XP_REWARDS.mission;
      current.rewardedActivities.push(cafeRewardId);
    }
  }

  if (current.completedMissions.includes("cafe-01")) {
    if (!current.rewardedActivities.includes(cafeRewardId)) {
      current.rewardedActivities.push(cafeRewardId);
    }

    if (!current.badges.includes("first-coffee")) {
      current.badges.push("first-coffee");
    }
  }

  current.version = 5;

  try {
    localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify(current)
    );

    try {
      localStorage.setItem(
        STORAGE_KEYS.migration,
        "true"
      );
    } catch (error) {
      console.error("No se pudo marcar la migración:", error);
    }

    if (current.completedMissions.includes("cafe-01")) {
      try {
        localStorage.setItem(
          STORAGE_KEYS.cafeMission,
          "true"
        );
      } catch (error) {
        console.error("No se pudo actualizar el estado antiguo:", error);
      }
    }
  } catch (error) {
    console.error(
      "No se pudo guardar la migración. Se conservará el estado en memoria:",
      error
    );
  }

  return current;
}

let progress = loadProgress();


// ==================================================
// 8. GUARDADO SEGURO Y TRANSACCIONES
// ==================================================

function commitProgress(mutator, shouldRender = true) {
  if (typeof mutator !== "function") {
    return {
      saved: false,
      progress
    };
  }

  let next;

  try {
    next = JSON.parse(JSON.stringify(progress));
    mutator(next);

    next.version = 5;

    localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify(next)
    );
  } catch (error) {
    console.error(
      "No se pudo guardar la operación. El progreso anterior se conserva:",
      error
    );

    return {
      saved: false,
      progress
    };
  }

  progress = next;

  if (shouldRender) {
    renderProgress();
  }

  return {
    saved: true,
    progress: next
  };
}


// ==================================================
// 9. HISTORIAL
// ==================================================

function addHistoryEntryTo(target, id, type, title, xp = 0) {
  if (target.history.some((entry) => entry.id === id)) {
    return false;
  }

  target.history.unshift({
    id,
    type,
    title,
    date: getLocalDate(),
    xp
  });

  target.history = target.history.slice(0, 100);

  return true;
}


// ==================================================
// 10. DÍAS ACTIVOS Y RACHA
// ==================================================

function registerActiveDayIn(target) {
  const today = getLocalDate();

  if (!target.activeDates.includes(today)) {
    target.activeDates.push(today);
    target.activeDates.sort();
  }
}

function getActiveDays() {
  return progress.activeDates.length;
}

function getStreakFromDates(dates) {
  const sorted = uniqueArray(dates)
    .filter((date) => Number.isFinite(dateToNumber(date)))
    .sort();

  if (sorted.length === 0) return 0;

  const today = getLocalDate();
  const lastDate = sorted[sorted.length - 1];

  const difference = getDateDifference(lastDate, today);

  if (difference > 1 || difference < 0) {
    return 0;
  }

  let streak = 1;

  for (let i = sorted.length - 1; i > 0; i--) {
    if (
      getDateDifference(sorted[i - 1], sorted[i]) === 1
    ) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getStreak() {
  return getStreakFromDates(progress.activeDates);
}


// ==================================================
// 11. INSIGNIAS
// ==================================================

function unlockBadgeIn(target, badgeId) {
  if (target.badges.includes(badgeId)) {
    return false;
  }

  const badge = badgeDefinitions.find(
    (item) => item.id === badgeId
  );

  if (!badge) return false;

  target.badges.push(badgeId);

  addHistoryEntryTo(
    target,
    `badge:${badgeId}`,
    "badge",
    `Nueva insignia: ${badge.name}`,
    0
  );

  return true;
}

function unlockBadge(badgeId) {
  if (!isValidId(badgeId)) return false;

  let unlocked = false;

  const result = commitProgress((target) => {
    unlocked = unlockBadgeIn(target, badgeId);
  });

  return result.saved && unlocked;
}

function checkBadgeMilestonesIn(target) {
  if (getStreakFromDates(target.activeDates) >= 7) {
    unlockBadgeIn(target, "consistency");
  }

  if (target.discoveredDestinations.length >= 3) {
    unlockBadgeIn(target, "discoverer");
  }
}

function getBadgeStatus(badgeId) {
  const unlocked = progress.badges.includes(badgeId);

  if (unlocked) return "conseguida";

  if (badgeId === "consistency") {
    const streak = getStreak();

    if (streak > 0 && streak < 7) {
      return "en progreso";
    }
  }

  if (badgeId === "discoverer") {
    const count = progress.discoveredDestinations.length;

    if (count > 0 && count < 3) {
      return "en progreso";
    }
  }

  if (
    badgeId === "word-hawk" &&
    progress.completedChallenges.length > 0
  ) {
    return "en progreso";
  }

  return "pendiente";
}


// ==================================================
// 12. REGISTRO DE ACTIVIDADES
// ==================================================

function registerActivity(
  activityId,
  title,
  type = "practice"
) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidId(type)
  ) {
    return false;
  }

  const result = commitProgress((target) => {
    const today = getLocalDate();

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `activity:${type}:${activityId}:${today}`,
      type,
      title,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 13. CELEBRACIÓN DE NUEVO RANGO
// ==================================================

function showRankCelebration(rank) {
  if (!rank || !document.body) return;

  const previous = document.getElementById(
    "cze-rank-celebration"
  );

  if (previous) previous.remove();

  const overlay = document.createElement("div");
  overlay.id = "cze-rank-celebration";

  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background: "rgba(35, 25, 15, 0.72)"
  });

  const panel = document.createElement("div");

  Object.assign(panel.style, {
    width: "100%",
    maxWidth: "380px",
    padding: "28px 22px",
    borderRadius: "24px",
    background: "#FFF0D5",
    color: "#49301F",
    textAlign: "center",
    boxShadow: "0 15px 50px rgba(0,0,0,0.25)"
  });

  const mascot = document.createElement("div");
  mascot.textContent = "🦅";
  mascot.style.fontSize = "64px";

  const eyebrow = document.createElement("p");
  eyebrow.textContent = "¡NUEVO RANGO!";
  eyebrow.style.fontWeight = "800";
  eyebrow.style.letterSpacing = "2px";

  const icon = document.createElement("div");
  icon.textContent = rank.icon;
  icon.style.fontSize = "48px";

  const heading = document.createElement("h2");
  heading.textContent = `¡Ahora eres ${rank.name}!`;

  const description = document.createElement("p");
  description.textContent =
    "Tu aventura por Polonia continúa. ¡Sigue aprendiendo!";

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "¡Continuar!";
  button.className = "primary-button";

  button.addEventListener("click", () => {
    overlay.remove();
  });

  panel.append(
    mascot,
    eyebrow,
    icon,
    heading,
    description,
    button
  );

  overlay.appendChild(panel);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });

  document.body.appendChild(overlay);

  button.focus();
}


// ==================================================
// 14. MOTOR CENTRAL DE XP
// ==================================================

function awardXP(
  activityId,
  amount,
  title,
  type = "practice"
) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidReward(amount) ||
    !isValidId(type)
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: false,
      invalid: true
    };
  }

  const rewardId = `${type}:${activityId}`;

  if (progress.rewardedActivities.includes(rewardId)) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: true,
      duplicate: true
    };
  }

  let result = {
    awarded: false,
    amount: 0,
    rankUp: null,
    saved: false
  };

  const transaction = commitProgress((target) => {
    const previousRank = getRank(target.xp);

    target.rewardedActivities.push(rewardId);
    target.xp += amount;

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `reward:${rewardId}`,
      type,
      title,
      amount
    );

    const newRank = getRank(target.xp);

    if (
      newRank.id !== previousRank.id &&
      !target.celebratedRanks.includes(newRank.id)
    ) {
      target.celebratedRanks.push(newRank.id);
      result.rankUp = newRank;
    }

    checkBadgeMilestonesIn(target);

    result.awarded = true;
    result.amount = amount;
  });

  result.saved = transaction.saved;

  if (!transaction.saved) {
    result.awarded = false;
    result.amount = 0;
    result.rankUp = null;
  }

  if (result.saved && result.rankUp) {
    showRankCelebration(result.rankUp);
  }

  return result;
}


// ==================================================
// 15. COMPLETAR MISIONES, LECCIONES Y DESAFÍOS
// ==================================================

function completeRewardedActivity({
  activityId,
  title,
  amount,
  type,
  completedField,
  historyTitle,
  badgeId = null
}) {
  if (
    !isValidId(activityId) ||
    !isValidTitle(title) ||
    !isValidReward(amount) ||
    !isValidId(type) ||
    ![
      "completedMissions",
      "completedLessons",
      "completedChallenges"
    ].includes(completedField)
  ) {
    return {
      awarded: false,
      amount: 0,
      rankUp: null,
      saved: false,
      invalid: true
    };
  }

  const rewardId = `${type}:${activityId}`;

  const wasCompleted =
    progress[completedField].includes(activityId);

  const wasRewarded =
    progress.rewardedActivities.includes(rewardId);

  let result = {
    awarded: false,
    amount: 0,
    rankUp: null,
    saved: false
  };

  const transaction = commitProgress((target) => {
    const previousRank = getRank(target.xp);

    if (!target[completedField].includes(activityId)) {
      target[completedField].push(activityId);
    }

    if (!target.rewardedActivities.includes(rewardId)) {
      target.rewardedActivities.push(rewardId);
    }

    const canAward = !wasCompleted && !wasRewarded;

    if (canAward) {
      target.xp += amount;

      addHistoryEntryTo(
        target,
        `reward:${rewardId}`,
        type,
        historyTitle,
        amount
      );

      registerActiveDayIn(target);

      result.awarded = true;
      result.amount = amount;
    } else {
      registerActiveDayIn(target);

      addHistoryEntryTo(
        target,
        `activity:${type}:${activityId}:${getLocalDate()}`,
        type,
        `Práctica: ${title}`,
        0
      );
    }

    const newRank = getRank(target.xp);

    if (
      result.awarded &&
      newRank.id !== previousRank.id &&
      !target.celebratedRanks.includes(newRank.id)
    ) {
      target.celebratedRanks.push(newRank.id);
      result.rankUp = newRank;
    }

    if (badgeId) {
      unlockBadgeIn(target, badgeId);
    }

    checkBadgeMilestonesIn(target);
  });

  result.saved = transaction.saved;

  if (!transaction.saved) {
    result.awarded = false;
    result.amount = 0;
    result.rankUp = null;
  }

  if (result.saved && result.rankUp) {
    showRankCelebration(result.rankUp);
  }

  return result;
}


// ==================================================
// 16. COMPLETAR UNA MISIÓN
// ==================================================

function completeMission(
  missionId,
  title,
  amount = XP_REWARDS.mission
) {
  return completeRewardedActivity({
    activityId: missionId,
    title,
    amount,
    type: "mission",
    completedField: "completedMissions",
    historyTitle: `Misión completada: ${title}`,
    badgeId: missionId === "cafe-01"
      ? "first-coffee"
      : null
  });
}


// ==================================================
// 17. COMPLETAR UNA LECCIÓN
// ==================================================

function completeLesson(
  lessonId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: lessonId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Lección completada: ${title}`
  });
}


// ==================================================
// 18. CONVERSACIONES Y ALFABETO
// ==================================================

function completeConversation(
  conversationId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: conversationId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Conversación completada: ${title}`,
    badgeId: "first-conversation"
  });
}

function completeAlphabetLesson(
  lessonId,
  title,
  amount = XP_REWARDS.lesson
) {
  return completeRewardedActivity({
    activityId: lessonId,
    title,
    amount,
    type: "lesson",
    completedField: "completedLessons",
    historyTitle: `Lección del alfabeto completada: ${title}`,
    badgeId: "alphabet-friend"
  });
}


// ==================================================
// 19. DESAFÍOS Y REPASOS
// ==================================================

function completeChallenge(
  challengeId,
  title,
  amount = XP_REWARDS.challenge
) {
  return completeRewardedActivity({
    activityId: challengeId,
    title,
    amount,
    type: "challenge",
    completedField: "completedChallenges",
    historyTitle: `Desafío completado: ${title}`
  });
}

function completeVocabularyChallenge(
  challengeId,
  title,
  amount = XP_REWARDS.challenge
) {
  return completeRewardedActivity({
    activityId: challengeId,
    title,
    amount,
    type: "challenge",
    completedField: "completedChallenges",
    historyTitle: `Desafío de vocabulario completado: ${title}`,
    badgeId: "word-hawk"
  });
}

function completeDailyReview(
  reviewId,
  title,
  amount = XP_REWARDS.dailyReview
) {
  return awardXP(
    reviewId,
    amount,
    `Repaso diario: ${title}`,
    "daily-review"
  );
}

function completeSpecialEvaluation(
  evaluationId,
  title,
  amount = XP_REWARDS.specialEvaluation
) {
  return awardXP(
    evaluationId,
    amount,
    `Evaluación superada: ${title}`,
    "special-evaluation"
  );
}


// ==================================================
// 20. REGISTRO DE VOCABULARIO
// ==================================================

function registerWord(wordId, word) {
  if (
    !isValidId(wordId) ||
    !isValidTitle(word)
  ) {
    return false;
  }

  if (
    progress.learnedWords.some(
      (item) => item.id === wordId
    )
  ) {
    return false;
  }

  const result = commitProgress((target) => {
    target.learnedWords.push({
      id: wordId,
      word: word.trim(),
      date: getLocalDate()
    });

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `word:${wordId}`,
      "vocabulary",
      `Nueva palabra: ${word}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 21. PASAPORTE Y DESTINOS
// ==================================================

function discoverDestination(destinationId, title) {
  if (
    !isValidId(destinationId) ||
    !isValidTitle(title)
  ) {
    return false;
  }

  if (progress.discoveredDestinations.includes(destinationId)) {
    return false;
  }

  const result = commitProgress((target) => {
    target.discoveredDestinations.push(destinationId);

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `destination:${destinationId}`,
      "passport",
      `Destino descubierto: ${title}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}

function addPassportStamp(stampId, title) {
  if (
    !isValidId(stampId) ||
    !isValidTitle(title)
  ) {
    return false;
  }

  if (progress.passportStamps.includes(stampId)) {
    return false;
  }

  const result = commitProgress((target) => {
    target.passportStamps.push(stampId);

    registerActiveDayIn(target);

    addHistoryEntryTo(
      target,
      `stamp:${stampId}`,
      "passport",
      `Nuevo sello: ${title}`,
      0
    );

    checkBadgeMilestonesIn(target);
  });

  return result.saved;
}


// ==================================================
// 22. NIVELES Y PANTALLAS DE CURSOS
// ==================================================

function getSelectedLevel() {
  try {
    const savedLevel = localStorage.getItem(
      STORAGE_KEYS.level
    );

    if (AVAILABLE_LEVELS.includes(savedLevel)) {
      return savedLevel;
    }
  } catch (error) {
    console.error("No se pudo leer el nivel:", error);
  }

  return "A0";
}

let selectedLevel = getSelectedLevel();

const COURSE_LEVEL_INFO = {
  A0: {
    title: "A0 · Primeros pasos",
    description: "Empieza desde cero y familiarízate con el idioma polaco.",
    status: "Disponible"
  },
  A1: {
    title: "A1 · Principiante",
    description: "Aprende a comunicarte en situaciones sencillas y cotidianas.",
    status: "En preparación"
  },
  A2: {
    title: "A2 · Básico",
    description: "Amplía tu vocabulario y aprende a desenvolverte con más autonomía.",
    status: "En preparación"
  },
  B1: {
    title: "B1 · Intermedio",
    description: "Desarrolla tu capacidad para comunicarte en situaciones habituales.",
    status: "En preparación"
  },
  B2: {
    title: "B2 · Intermedio avanzado",
    description: "Trabaja una comunicación más fluida y precisa en polaco.",
    status: "En preparación"
  }
};

function renderLevelSelection() {
  document.querySelectorAll(".level-card").forEach((card) => {
    const levelName = (
      card.dataset.level ||
      card.textContent.trim().match(/A0|A1|A2|B1|B2/)?.[0]
    );

    const selected = levelName === selectedLevel;

    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
}


// Crea una pantalla independiente para cada nivel.
// No modifica ni elimina el contenido de los otros módulos.

function createCourseLevelScreen(level) {
  const screenId = `curso-${level.toLowerCase()}`;

  let screen = document.querySelector(
    `[data-screen="${screenId}"]`
  );

  if (screen) return screen;

  screen = document.createElement("section");
  screen.id = screenId;
  screen.className = "app-screen course-level-screen";
  screen.dataset.screen = screenId;
  screen.hidden = true;

  const info = COURSE_LEVEL_INFO[level];

  const introduction = document.createElement("div");
  introduction.className = "course-introduction";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `CURSO DE POLACO · NIVEL ${level}`;

  const heading = document.createElement("h1");
  heading.textContent = info.title;

  const description = document.createElement("p");
  description.textContent = info.description;

  introduction.append(
    eyebrow,
    heading,
    description
  );

  const information = document.createElement("div");
  information.className = "course-information";

  const status = document.createElement("p");
  status.textContent = info.status;

  const explanation = document.createElement("p");
  explanation.textContent =
    "Este nivel tendrá su propio programa, unidades, lecciones y ejercicios. Su progreso se integrará en el motor central de Cześć Amigo.";

  information.append(
    status,
    explanation
  );

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "primary-button";
  backButton.textContent = "← Volver a cursos";

  backButton.addEventListener("click", () => {
    navigateTo("cursos");
  });

  screen.append(
    introduction,
    information,
    backButton
  );

  const mainElement = document.querySelector("main");

  if (!mainElement) {
    console.error("No se encontró el elemento principal de la aplicación.");
    return null;
  }

  mainElement.appendChild(screen);

  return screen;
}


// Prepara A0 y los otros niveles.
// El contenido original de A0 se traslada a su pantalla propia.

function prepareCourseLevelScreens() {
  const mainElement = document.querySelector("main");

  if (!mainElement) return;

  let a0Screen = document.querySelector(
    '[data-screen="curso-a0"]'
  );

  if (!a0Screen) {
    a0Screen = document.createElement("section");
    a0Screen.id = "curso-a0";
    a0Screen.className = "app-screen course-level-screen";
    a0Screen.dataset.screen = "curso-a0";
    a0Screen.hidden = true;
    mainElement.appendChild(a0Screen);
  }

  const a0Content = document.getElementById(
    "course-a0-content"
  );

  const a0Lessons = document.getElementById(
    "a0-course-lessons"
  );

  if (a0Content) {
    if (a0Lessons && a0Lessons.parentElement === a0Screen) {
      a0Screen.insertBefore(a0Content, a0Lessons);
    } else {
      a0Screen.appendChild(a0Content);
    }
  }

  // Si el HTML no contiene el contenido de A0,
  // mostramos un aviso en lugar de dejar una pantalla vacía.

  if (!a0Content) {
    const fallback = document.createElement("div");
    fallback.className = "course-information";

    const message = document.createElement("p");
    message.textContent =
      "No se ha encontrado el contenido del curso A0 en index.html.";

    fallback.appendChild(message);
    a0Screen.appendChild(fallback);
  }

  // Garantiza que A0 tenga un botón de regreso.

  if (!a0Screen.querySelector(
    '[data-course-back], [data-view="cursos"]'
  )) {
    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "primary-button";
    backButton.dataset.courseBack = "true";
    backButton.textContent = "← Volver a cursos";

    backButton.addEventListener("click", () => {
      navigateTo("cursos");
    });

    a0Screen.appendChild(backButton);
  }

  // Las pantallas A1, A2, B1 y B2 se crean por separado.

  ["A1", "A2", "B1", "B2"].forEach((level) => {
    createCourseLevelScreen(level);
  });

  renderLevelSelection();
}


// Selecciona, guarda y abre el nivel correspondiente.

function selectLearningLevel(level) {
  if (!AVAILABLE_LEVELS.includes(level)) {
    return false;
  }

  const screenName = `curso-${level.toLowerCase()}`;

  if (!findScreen(screenName)) {
    return false;
  }

  if (level !== selectedLevel) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.level,
        level
      );
    } catch (error) {
      console.error("No se pudo guardar el nivel:", error);
      return false;
    }

    selectedLevel = level;
  }

  renderLevelSelection();

  navigateTo(screenName);

  return true;
}


// Un único listener para todas las tarjetas de nivel.

document.addEventListener("click", (event) => {
  const card = event.target.closest(".level-card");

  if (!card) return;

  const levelName = (
    card.dataset.level ||
    card.textContent.trim().match(/A0|A1|A2|B1|B2/)?.[0]
  );

  if (!levelName) return;

  event.preventDefault();

  selectLearningLevel(levelName);
});


// ==================================================
// 23. API PÚBLICA PARA TODOS LOS MÓDULOS
// ==================================================

window.CzeAmigoProgress = {
  award(activityId, amount, title, type = "practice") {
    const result = awardXP(
      activityId,
      amount,
      title,
      type
    );

    if (
      result.duplicate &&
      isValidId(activityId) &&
      isValidTitle(title) &&
      isValidId(type)
    ) {
      result.practiceSaved = registerActivity(
        activityId,
        `Práctica: ${title}`,
        type
      );
    }

    return result;
  },

  completeMission,
  completeLesson,
  completeConversation,
  completeAlphabetLesson,

  completeChallenge,
  completeVocabularyChallenge,
  completeDailyReview,
  completeSpecialEvaluation,

  registerActivity,
  registerWord,

  unlockBadge,
  getBadgeStatus,

  discoverDestination,
  addPassportStamp,

  selectLearningLevel,
  getSelectedLevel,

  getSnapshot() {
    return {
      version: progress.version,
      xp: progress.xp,
      rank: { ...getRank(progress.xp) },
      rankProgress: getRankProgress(progress.xp),
      streak: getStreak(),
      activeDays: getActiveDays(),

      selectedLevel,

      completedMissions: [...progress.completedMissions],
      completedLessons: [...progress.completedLessons],
      completedChallenges: [...progress.completedChallenges],

      rewardedActivities: [...progress.rewardedActivities],

      learnedWords: progress.learnedWords.map((item) => ({
        ...item
      })),

      discoveredDestinations: [
        ...progress.discoveredDestinations
      ],

      passportStamps: [...progress.passportStamps],
      badges: [...progress.badges],
      activeDates: [...progress.activeDates],
      celebratedRanks: [...progress.celebratedRanks],

      history: progress.history.map((entry) => ({
        ...entry
      }))
    };
  }
};


// ==================================================
// 24. NAVEGACIÓN
// ==================================================

const navigationLinks = document.querySelectorAll("[data-view]");

function findScreen(screenName) {
  return Array.from(
    document.querySelectorAll("[data-screen]")
  ).find((screen) => screen.dataset.screen === screenName);
}

function getNavigationParent(screenName) {
  return MODULE_SCREENS[screenName] || screenName;
}

function showScreen(screenName) {
  const targetScreen = findScreen(screenName);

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

function navigateTo(screenName) {
  if (!findScreen(screenName)) return false;

  const newHash = `#${screenName}`;

  if (window.location.hash !== newHash) {
    window.location.hash = screenName;
  } else {
    showScreen(screenName);
  }

  return true;
}

navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const screenName = link.dataset.view;

    if (!findScreen(screenName)) return;

    event.preventDefault();
    navigateTo(screenName);
  });
});

window.addEventListener("hashchange", () => {
  const screenName = window.location.hash.slice(1);

  if (showScreen(screenName)) return;

  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
});


// ==================================================
// 25. ACTUALIZAR RANGOS EN PANTALLA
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
// 26. ESTADÍSTICAS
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
  const words = progress.learnedWords.length;
  const days = getActiveDays();
  const streak = getStreak();

  updateText("home-xp", `${progress.xp} XP`);
  updateText("home-missions", missions);
  updateText("home-words", words);
  updateText("home-days", days);
  updateText("home-streak", `${streak} días`);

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
// 27. ÚLTIMO LOGRO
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
// 28. INSIGNIAS EN PANTALLA
// ==================================================

function renderBadges() {
  const container = document.getElementById("profile-badges");

  if (!container) return;

  container.innerHTML = "";

  badgeDefinitions.forEach((badge) => {
    const status = getBadgeStatus(badge.id);
    const unlocked = status === "conseguida";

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

    const badgeStatus = document.createElement("span");
    badgeStatus.className = "badge-status";

    badgeStatus.textContent = unlocked
      ? "Conseguida"
      : status === "en progreso"
        ? "En progreso"
        : "Pendiente";

    content.append(
      title,
      description,
      category,
      badgeStatus
    );

    card.append(icon, content);
    container.appendChild(card);
  });
}


// ==================================================
// 29. HISTORIAL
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
// 30. PASAPORTE
// ==================================================

function updatePassport() {
  updateText(
    "passport-destinations",
    progress.discoveredDestinations.length
  );

  updateText(
    "passport-stamps",
    progress.passportStamps.length
  );
}


// ==================================================
// 31. ESTADO DE LA MISIÓN DEL CAFÉ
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
// 32. ACTUALIZACIÓN GENERAL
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
  renderLevelSelection();
}


// ==================================================
// 33. MISIÓN 01 - UN CAFÉ EN POLONIA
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
// 34. CREAR LA PANTALLA DE LA MISIÓN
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
// 35. MOSTRAR UNA ETAPA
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

  document.getElementById("cafe-next")
    .addEventListener("click", nextCafeStep);

  document.getElementById("cafe-retry")
    .addEventListener("click", renderCafeStep);

  document.getElementById("cafe-exit")
    .addEventListener("click", exitCafeMission);
}


// ==================================================
// 36. COMPROBAR LAS RESPUESTAS
// ==================================================

if (cafeMissionPanel) {
  cafeMissionPanel.addEventListener("click", (event) => {
    const answerButton = event.target.closest("[data-answer]");

    if (!answerButton || cafeAnswered) return;

    const selectedAnswer = Number(answerButton.dataset.answer);
    const step = cafeMission[cafeStep];

    if (!step) return;

    const feedback = document.getElementById("cafe-feedback");
    const nextButton = document.getElementById("cafe-next");
    const retryButton = document.getElementById("cafe-retry");

    cafeAnswered = true;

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
// 37. AVANZAR EN LA MISIÓN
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
// 38. COMPLETAR LA MISIÓN
// ==================================================

function completeCafeMission() {
  const rewardResult = completeMission(
    "cafe-01",
    "Un café en Polonia",
    XP_REWARDS.mission
  );

  if (!rewardResult.saved) {
    cafeMissionPanel.innerHTML = `
      <div class="welcome">
        <p class="eyebrow">NO SE PUDO GUARDAR</p>

        <h2>Tu misión está terminada, pero falta guardar el progreso.</h2>

        <p>
          No hemos añadido XP ni marcado la misión como completada.
          Comprueba tu conexión o el almacenamiento del navegador
          y vuelve a intentarlo.
        </p>

        <button
          type="button"
          class="primary-button"
          id="cafe-save-retry"
        >
          Intentar guardar de nuevo
        </button>

        <button
          type="button"
          class="primary-button"
          id="cafe-exit"
        >
          Volver a misiones
        </button>
      </div>
    `;

    document.getElementById("cafe-save-retry")
      .addEventListener("click", completeCafeMission);

    document.getElementById("cafe-exit")
      .addEventListener("click", exitCafeMission);

    return;
  }

  try {
    localStorage.setItem(
      STORAGE_KEYS.cafeMission,
      "true"
    );
  } catch (error) {
    console.error(
      "No se pudo actualizar la clave antigua de la misión:",
      error
    );
  }

  renderProgress();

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

      <button
        type="button"
        class="primary-button"
        id="cafe-finish"
      >
        Volver a misiones →
      </button>
    </div>
  `;

  document.getElementById("cafe-finish")
    .addEventListener("click", exitCafeMission);
}


// ==================================================
// 39. SALIR DE LA MISIÓN
// ==================================================

function exitCafeMission() {
  cafeStep = 0;
  navigateTo("misiones");
}


// ==================================================
// 40. INICIAR LA MISIÓN
// ==================================================

if (startCafeButton && cafeMissionPanel) {
  startCafeButton.addEventListener("click", () => {
    cafeStep = 0;

    renderCafeStep();
    navigateTo("cafe-mission");
  });
}


// ==================================================
// 41. INICIAR LA APLICACIÓN
// ==================================================

// IMPORTANTE:
// Primero se crean las pantallas de los cursos.
// Después se resuelve la pantalla inicial.
// Así también funcionan los enlaces directos a #curso-a1,
// #curso-a2, #curso-b1 y #curso-b2.

prepareCourseLevelScreens();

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
// VERSIÓN 6
// ==================================================
/* =========================================================
   CZEŚĆ AMIGO · CURSO A0
   MÓDULO COMPLETO DE APRENDIZAJE
   Compatible con el motor central v6
   ========================================================= */

(() => {
  "use strict";

  // -------------------------------------------------------
  // 1. CONFIGURACIÓN Y ALMACENAMIENTO ACADÉMICO
  // -------------------------------------------------------

  const A0_STORAGE_KEY = "cze-amigo-a0-learning-v1";

  const A0_XP = {
    lesson: 20,
    evaluation: 25
  };

  function createA0State() {
    return {
      version: 1,
      completedLessons: [],
      completedEvaluations: [],
      currentUnit: null
    };
  }

  function uniqueA0(values) {
    return [...new Set(
      Array.isArray(values)
        ? values.filter(value => typeof value === "string")
        : []
    )];
  }

  function loadA0State() {
    try {
      const raw = localStorage.getItem(A0_STORAGE_KEY);

      if (!raw) return createA0State();

      const saved = JSON.parse(raw);

      if (!saved || typeof saved !== "object") {
        return createA0State();
      }

      return {
        version: 1,
        completedLessons: uniqueA0(saved.completedLessons),
        completedEvaluations: uniqueA0(saved.completedEvaluations),
        currentUnit: typeof saved.currentUnit === "string"
          ? saved.currentUnit
          : null
      };
    } catch (error) {
      console.error("Error leyendo el progreso académico A0:", error);
      return createA0State();
    }
  }

  let a0State = loadA0State();

  function saveA0State() {
    try {
      localStorage.setItem(
        A0_STORAGE_KEY,
        JSON.stringify(a0State)
      );

      return true;
    } catch (error) {
      console.error("No se pudo guardar el progreso A0:", error);
      return false;
    }
  }

  function getCentralProgress() {
    if (
      !window.CzeAmigoProgress ||
      typeof window.CzeAmigoProgress.getSnapshot !== "function"
    ) {
      return null;
    }

    return window.CzeAmigoProgress.getSnapshot();
  }

  function isLessonCompleted(lessonId) {
    return a0State.completedLessons.includes(lessonId);
  }

  function isEvaluationCompleted(evaluationId) {
    return a0State.completedEvaluations.includes(evaluationId);
  }

  function getUnitLessons(unit) {
    return unit.lessons;
  }

  function getUnitCompletedCount(unit) {
    return unit.lessons.filter(
      lesson => isLessonCompleted(lesson.id)
    ).length;
  }

  function isUnitCompleted(unit) {
    return getUnitCompletedCount(unit) === unit.lessons.length;
  }

  function getTotalA0Lessons() {
    return A0_UNITS.reduce(
      (total, unit) => total + unit.lessons.length,
      0
    );
  }

  function getCompletedA0Lessons() {
    return A0_UNITS.reduce(
      (total, unit) => total + getUnitCompletedCount(unit),
      0
    );
  }


  // -------------------------------------------------------
  // 2. CONTENIDO DIDÁCTICO DEL CURSO
  // -------------------------------------------------------

  const A0_UNITS = [

    // =====================================================
    // UNIDAD 1
    // =====================================================

    {
      id: "a0-u1",
      number: "01",
      title: "Alfabeto y pronunciación",
      description: "Descubre cómo se escribe y cómo suena el polaco.",
      objective: "Reconocer las letras polacas y leer palabras sencillas.",
      lessons: [

        {
          id: "a0-u1-l1",
          title: "El alfabeto polaco",
          objective: "Reconocer las letras del alfabeto y sus vocales.",
          explanation: `
            El alfabeto polaco tiene 32 letras. Algunas son iguales
            a las españolas, pero otras tienen signos especiales.

            Las vocales polacas son: a, ą, e, ę, i, o, ó, u, y.

            Atención: la letra y no suena exactamente como la i española.
            Además, ó y u representan el mismo sonido.

            Las letras q, v y x aparecen principalmente en palabras
            extranjeras y no forman parte del alfabeto polaco tradicional.
          `,
          vocabulary: [
            {
              id: "a0-word-dom",
              word: "dom",
              meaning: "casa",
              pronunciation: "DOM"
            },
            {
              id: "a0-word-kot",
              word: "kot",
              meaning: "gato",
              pronunciation: "KOT"
            },
            {
              id: "a0-word-mama",
              word: "mama",
              meaning: "mamá",
              pronunciation: "MA-ma"
            },
            {
              id: "a0-word-tata",
              word: "tata",
              meaning: "papá",
              pronunciation: "TA-ta"
            }
          ],
          examples: [
            {
              polish: "dom",
              translation: "casa",
              pronunciation: "DOM"
            },
            {
              polish: "mama",
              translation: "mamá",
              pronunciation: "MA-ma"
            }
          ],
          questions: [
            {
              question: "¿Cuántas letras tiene el alfabeto polaco?",
              options: ["26", "32", "30"],
              correct: 1,
              explanation: "El alfabeto polaco tiene 32 letras."
            },
            {
              question: "¿Qué letras representan el mismo sonido?",
              options: ["ą y ę", "ó y u", "y e i"],
              correct: 1,
              explanation: "Ó y u representan el mismo sonido en polaco."
            },
            {
              question: "¿Cuál de estas letras es una vocal polaca?",
              options: ["ę", "sz", "cz"],
              correct: 0,
              explanation: "Ę es una vocal nasal del alfabeto polaco."
            }
          ]
        },

        {
          id: "a0-u1-l2",
          title: "Letras especiales y combinaciones",
          objective: "Distinguir los sonidos que no existen de la misma manera en español.",
          explanation: `
            El polaco utiliza letras con signos especiales y combinaciones
            de dos letras que representan un solo sonido.

            Algunos ejemplos importantes:

            SZ: sonido parecido a una «sh».
            CZ: parecido a «ch», pero con una articulación más marcada.
            RZ y Ż: normalmente representan el mismo sonido.
            CH y H: normalmente representan el mismo sonido.
            Ś, Ć, Ń y Ź: consonantes suaves.

            También encontrarás combinaciones como SI, CI, NI y ZI.
            Antes de i, estas combinaciones pueden representar sonidos
            suaves sin necesidad de escribir el signo especial.
          `,
          vocabulary: [
            {
              id: "a0-word-szkolа",
              word: "szkoła",
              meaning: "escuela",
              pronunciation: "SHKO-wa"
            },
            {
              id: "a0-word-czesc",
              word: "cześć",
              meaning: "hola / adiós informal",
              pronunciation: "CHESHCH"
            },
            {
              id: "a0-word-zaba",
              word: "żaba",
              meaning: "rana",
              pronunciation: "ZHA-ba"
            },
            {
              id: "a0-word-mis",
              word: "miś",
              meaning: "osito",
              pronunciation: "MISH"
            }
          ],
          examples: [
            {
              polish: "szkoła",
              translation: "escuela",
              pronunciation: "SHKO-wa"
            },
            {
              polish: "cześć",
              translation: "hola / adiós",
              pronunciation: "CHESHCH"
            },
            {
              polish: "żaba",
              translation: "rana",
              pronunciation: "ZHA-ba"
            }
          ],
          questions: [
            {
              question: "¿Qué sonido representa normalmente SZ?",
              options: ["Una sh", "Una m", "Una t"],
              correct: 0,
              explanation: "SZ se aproxima al sonido «sh»."
            },
            {
              question: "¿Qué letras suelen representar el mismo sonido?",
              options: ["RZ y Ż", "SZ y CZ", "Ś y S"],
              correct: 0,
              explanation: "RZ y Ż representan normalmente el mismo sonido."
            },
            {
              question: "¿Qué combinación aparece en la palabra cześć?",
              options: ["SZ", "CZ", "CH"],
              correct: 1,
              explanation: "Cześć comienza con la combinación CZ."
            }
          ]
        },

        {
          id: "a0-u1-l3",
          title: "Acento y lectura de palabras",
          objective: "Aplicar las reglas iniciales de acentuación y lectura.",
          explanation: `
            En polaco, el acento recae normalmente en la penúltima sílaba.

            Por ejemplo:

            KAWA: KA-wa.
            KOBIETA: ko-BIE-ta.
            DZIEŃ DOBRY: DYEN DO-bri.

            Existen excepciones, especialmente en algunas formas verbales,
            numerales y palabras de origen extranjero. Por ahora,
            aprenderemos la regla general y reconoceremos las excepciones
            cuando aparezcan.

            La pronunciación escrita en este curso es una aproximación
            para hispanohablantes, no una transcripción fonética exacta.
          `,
          vocabulary: [
            {
              id: "a0-word-kawa",
              word: "kawa",
              meaning: "café",
              pronunciation: "KA-va"
            },
            {
              id: "a0-word-kobieta",
              word: "kobieta",
              meaning: "mujer",
              pronunciation: "ko-BIE-ta"
            },
            {
              id: "a0-word-dziekuje",
              word: "dziękuję",
              meaning: "gracias",
              pronunciation: "dyen-KÚ-ye"
            },
            {
              id: "a0-word-dzien",
              word: "dzień",
              meaning: "día",
              pronunciation: "DYEN"
            }
          ],
          examples: [
            {
              polish: "kawa",
              translation: "café",
              pronunciation: "KA-va"
            },
            {
              polish: "kobieta",
              translation: "mujer",
              pronunciation: "ko-BIE-ta"
            },
            {
              polish: "dziękuję",
              translation: "gracias",
              pronunciation: "dyen-KÚ-ye"
            }
          ],
          questions: [
            {
              question: "¿En qué sílaba suele recaer el acento polaco?",
              options: ["Primera", "Penúltima", "Última"],
              correct: 1,
              explanation: "La regla general es acentuar la penúltima sílaba."
            },
            {
              question: "¿Cómo se divide normalmente kawa?",
              options: ["KA-wa", "ka-WA", "KAW-a"],
              correct: 0,
              explanation: "Kawa tiene dos sílabas y el acento suele ir en la penúltima."
            },
            {
              question: "¿La pronunciación aproximada en español es idéntica a la fonética polaca?",
              options: ["Sí", "No"],
              correct: 1,
              explanation: "Es una ayuda inicial. La pronunciación real requiere escuchar y practicar los sonidos."
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Cuántas letras tiene el alfabeto polaco?",
          options: ["26", "32", "30"],
          correct: 1,
          explanation: "El alfabeto polaco tiene 32 letras."
        },
        {
          question: "¿Qué letras representan el mismo sonido?",
          options: ["ó y u", "ą y ę", "y e i"],
          correct: 0,
          explanation: "Ó y u representan el mismo sonido."
        },
        {
          question: "¿Qué sonido se aproxima a SZ?",
          options: ["sh", "m", "t"],
          correct: 0,
          explanation: "SZ se aproxima al sonido «sh»."
        },
        {
          question: "¿Qué letras suelen sonar igual?",
          options: ["RZ y Ż", "S y Ś", "CZ y SZ"],
          correct: 0,
          explanation: "RZ y Ż suelen representar el mismo sonido."
        },
        {
          question: "¿Dónde recae normalmente el acento?",
          options: ["En la última sílaba", "En la penúltima", "En la primera"],
          correct: 1,
          explanation: "La regla general es la penúltima sílaba."
        }
      ]
    },


    // =====================================================
    // UNIDAD 2
    // =====================================================

    {
      id: "a0-u2",
      number: "02",
      title: "Saludos y presentaciones",
      description: "Aprende a saludar, presentarte y conversar.",
      objective: "Iniciar y terminar intercambios sencillos.",
      lessons: [

        {
          id: "a0-u2-l1",
          title: "Saludos y despedidas",
          objective: "Utilizar saludos formales e informales.",
          explanation: `
            En polaco hay saludos formales e informales.

            Dzień dobry se utiliza como saludo educado durante el día.
            Dobry wieczór significa buenas tardes o buenas noches al llegar
            por la tarde o por la noche.

            Cześć es informal y sirve tanto para saludar como para despedirse.
            Do widzenia es una despedida más formal.

            Dobranoc se utiliza principalmente cuando alguien se va a dormir
            o cuando deseas buenas noches antes de dormir.
          `,
          vocabulary: [
            {
              id: "a0-word-dzien-dobry",
              word: "Dzień dobry",
              meaning: "Buenos días / Buenas tardes",
              pronunciation: "DYEN DO-bri"
            },
            {
              id: "a0-word-dobry-wieczor",
              word: "Dobry wieczór",
              meaning: "Buenas tardes / Buenas noches",
              pronunciation: "DO-bri VIE-chur"
            },
            {
              id: "a0-word-czesc",
              word: "Cześć",
              meaning: "Hola / Adiós informal",
              pronunciation: "CHESHCH"
            },
            {
              id: "a0-word-do-widzenia",
              word: "Do widzenia",
              meaning: "Hasta luego / Adiós formal",
              pronunciation: "do vi-DZE-nia"
            }
          ],
          examples: [
            {
              polish: "Dzień dobry!",
              translation: "¡Buenos días!",
              pronunciation: "DYEN DO-bri"
            },
            {
              polish: "Cześć!",
              translation: "¡Hola!",
              pronunciation: "CHESHCH"
            },
            {
              polish: "Do widzenia!",
              translation: "¡Hasta luego!",
              pronunciation: "do vi-DZE-nia"
            }
          ],
          questions: [
            {
              question: "¿Qué saludo utilizarías al entrar en una oficina?",
              options: ["Dzień dobry", "Dobranoc", "Pa"],
              correct: 0,
              explanation: "Dzień dobry es un saludo educado y apropiado."
            },
            {
              question: "¿Cuál es una despedida formal?",
              options: ["Cześć", "Do widzenia", "Dzień dobry"],
              correct: 1,
              explanation: "Do widzenia es una despedida formal."
            },
            {
              question: "¿Qué expresión es informal?",
              options: ["Cześć", "Do widzenia", "Dobry wieczór"],
              correct: 0,
              explanation: "Cześć se utiliza entre personas con trato informal."
            }
          ]
        },

        {
          id: "a0-u2-l2",
          title: "Decir tu nombre",
          objective: "Presentarte y preguntar cómo se llama otra persona.",
          explanation: `
            Para decir tu nombre puedes utilizar:

            Mam na imię Hever.
            Me llamo Hever.

            También puedes decir:

            Nazywam się Hever.
            Me llamo Hever.

            Para preguntar el nombre de alguien:

            Jak masz na imię?
            ¿Cómo te llamas?

            En situaciones formales puedes utilizar:
            Jak ma Pan na imię? (a un hombre)
            Jak ma Pani na imię? (a una mujer)

            Pan y Pani son formas de tratamiento respetuosas.
          `,
          vocabulary: [
            {
              id: "a0-word-imie",
              word: "imię",
              meaning: "nombre",
              pronunciation: "Í-mye"
            },
            {
              id: "a0-word-jak",
              word: "jak",
              meaning: "cómo",
              pronunciation: "YAK"
            },
            {
              id: "a0-word-mam",
              word: "mam",
              meaning: "tengo",
              pronunciation: "MAM"
            },
            {
              id: "a0-word-nazywam",
              word: "nazywam się",
              meaning: "me llamo",
              pronunciation: "na-ZÍ-vam shye"
            }
          ],
          examples: [
            {
              polish: "Jak masz na imię?",
              translation: "¿Cómo te llamas?",
              pronunciation: "YAK mash na Í-mye"
            },
            {
              polish: "Mam na imię Anna.",
              translation: "Me llamo Anna.",
              pronunciation: "MAM na Í-mye AN-na"
            },
            {
              polish: "Nazywam się Carlos.",
              translation: "Me llamo Carlos.",
              pronunciation: "na-ZÍ-vam shye CAR-los"
            }
          ],
          questions: [
            {
              question: "¿Cómo preguntas el nombre de una persona informalmente?",
              options: ["Jak masz na imię?", "Ile masz lat?", "Gdzie jest?"],
              correct: 0,
              explanation: "Jak masz na imię? significa ¿Cómo te llamas?"
            },
            {
              question: "¿Qué significa Mam na imię Anna?",
              options: ["Tengo una hermana", "Me llamo Anna", "Anna está aquí"],
              correct: 1,
              explanation: "Mam na imię Anna significa Me llamo Anna."
            },
            {
              question: "¿Qué forma se utiliza para dirigirse respetuosamente a una mujer?",
              options: ["Pani", "Pan", "Ty"],
              correct: 0,
              explanation: "Pani es la forma de tratamiento respetuosa para una mujer."
            }
          ]
        },

        {
          id: "a0-u2-l3",
          title: "¿Cómo estás?",
          objective: "Preguntar y responder cómo se encuentra alguien.",
          explanation: `
            Una pregunta muy habitual es:

            Jak się masz?
            ¿Cómo estás?

            Puedes responder:

            Dobrze. Estoy bien.
            Bardzo dobrze. Muy bien.
            Tak sobie. Así así.
            Źle. Mal.

            Para preguntar de forma más formal:
            Jak się Pan ma? o Jak się Pani ma?

            Dziękuję significa gracias y puede acompañar la respuesta.
          `,
          vocabulary: [
            {
              id: "a0-word-dobrze",
              word: "dobrze",
              meaning: "bien",
              pronunciation: "DO-bzhe"
            },
            {
              id: "a0-word-bardzo",
              word: "bardzo",
              meaning: "muy",
              pronunciation: "BAR-dzo"
            },
            {
              id: "a0-word-zle",
              word: "źle",
              meaning: "mal",
              pronunciation: "ZHWE"
            },
            {
              id: "a0-word-tak-sobie",
              word: "tak sobie",
              meaning: "así así",
              pronunciation: "TAK SO-bye"
            }
          ],
          examples: [
            {
              polish: "Jak się masz?",
              translation: "¿Cómo estás?",
              pronunciation: "YAK shye MASH"
            },
            {
              polish: "Dobrze, dziękuję.",
              translation: "Bien, gracias.",
              pronunciation: "DO-bzhe, dyen-KÚ-ye"
            },
            {
              polish: "Bardzo dobrze!",
              translation: "¡Muy bien!",
              pronunciation: "BAR-dzo DO-bzhe"
            }
          ],
          questions: [
            {
              question: "¿Qué significa dobrze?",
              options: ["Mal", "Bien", "Adiós"],
              correct: 1,
              explanation: "Dobrze significa bien."
            },
            {
              question: "¿Cómo dices muy bien?",
              options: ["Bardzo dobrze", "Do widzenia", "Tak sobie"],
              correct: 0,
              explanation: "Bardzo significa muy y dobrze significa bien."
            },
            {
              question: "¿Qué significa Jak się masz?",
              options: ["¿Cómo te llamas?", "¿Dónde vives?", "¿Cómo estás?"],
              correct: 2,
              explanation: "Jak się masz? significa ¿Cómo estás?"
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Qué saludo es apropiado en una oficina?",
          options: ["Dzień dobry", "Cześć", "Dobranoc"],
          correct: 0,
          explanation: "Dzień dobry es educado y formal."
        },
        {
          question: "¿Qué significa Do widzenia?",
          options: ["Hola", "Adiós / Hasta luego", "Gracias"],
          correct: 1,
          explanation: "Do widzenia es una despedida formal."
        },
        {
          question: "¿Cómo preguntas el nombre de alguien?",
          options: ["Jak masz na imię?", "Jak się masz?", "Ile kosztuje?"],
          correct: 0,
          explanation: "Jak masz na imię? pregunta el nombre."
        },
        {
          question: "¿Qué significa dobrze?",
          options: ["Bien", "Mal", "Nombre"],
          correct: 0,
          explanation: "Dobrze significa bien."
        },
        {
          question: "¿Qué significa Dziękuję?",
          options: ["Por favor", "Gracias", "Buenos días"],
          correct: 1,
          explanation: "Dziękuję significa gracias."
        }
      ]
    },


    // =====================================================
    // UNIDAD 3
    // =====================================================

    {
      id: "a0-u3",
      number: "03",
      title: "Números y datos personales",
      description: "Aprende números, edad, nacionalidad e idiomas.",
      objective: "Compartir información personal sencilla.",
      lessons: [

        {
          id: "a0-u3-l1",
          title: "Los números del 0 al 20",
          objective: "Reconocer y utilizar los primeros números.",
          explanation: `
            Los números aparecen constantemente en la vida cotidiana:
            precios, teléfonos, direcciones y edades.

            Aprende primero del cero al veinte.
            Después podrás formar números mayores combinando decenas
            y unidades.

            Presta especial atención a los números que se parecen
            entre sí por su pronunciación.
          `,
          vocabulary: [
            { id: "a0-num-0", word: "zero", meaning: "cero", pronunciation: "ZE-ro" },
            { id: "a0-num-1", word: "jeden", meaning: "uno", pronunciation: "YE-den" },
            { id: "a0-num-2", word: "dwa", meaning: "dos", pronunciation: "DVA" },
            { id: "a0-num-3", word: "trzy", meaning: "tres", pronunciation: "TZHI" },
            { id: "a0-num-4", word: "cztery", meaning: "cuatro", pronunciation: "CHTE-ri" },
            { id: "a0-num-5", word: "pięć", meaning: "cinco", pronunciation: "PYENCH" },
            { id: "a0-num-6", word: "sześć", meaning: "seis", pronunciation: "SHESHCH" },
            { id: "a0-num-7", word: "siedem", meaning: "siete", pronunciation: "SHYE-dem" },
            { id: "a0-num-8", word: "osiem", meaning: "ocho", pronunciation: "O-shyem" },
            { id: "a0-num-9", word: "dziewięć", meaning: "nueve", pronunciation: "DZHYE-vyench" },
            { id: "a0-num-10", word: "dziesięć", meaning: "diez", pronunciation: "DZYE-shyench" }
          ],
          examples: [
            { polish: "jeden", translation: "uno", pronunciation: "YE-den" },
            { polish: "pięć", translation: "cinco", pronunciation: "PYENCH" },
            { polish: "dziesięć", translation: "diez", pronunciation: "DZYE-shyench" }
          ],
          questions: [
            {
              question: "¿Cómo se dice dos?",
              options: ["dwa", "trzy", "jeden"],
              correct: 0,
              explanation: "Dwa significa dos."
            },
            {
              question: "¿Qué significa pięć?",
              options: ["Cuatro", "Cinco", "Seis"],
              correct: 1,
              explanation: "Pięć significa cinco."
            },
            {
              question: "¿Cómo se dice diez?",
              options: ["siedem", "osiem", "dziesięć"],
              correct: 2,
              explanation: "Dziesięć significa diez."
            }
          ]
        },

        {
          id: "a0-u3-l2",
          title: "Decir tu edad",
          objective: "Preguntar y expresar la edad correctamente.",
          explanation: `
            En polaco, la edad se expresa con el verbo mieć (tener).

            Mam 20 lat.
            Tengo 20 años.

            Para preguntar:

            Ile masz lat?
            ¿Cuántos años tienes?

            Observa que en polaco se dice literalmente
            «tengo años», no «soy de años».

            La palabra que acompaña al número cambia según la cantidad:
            rok, lata o lat. Aprenderemos estas formas progresivamente.
          `,
          vocabulary: [
            { id: "a0-age-ile", word: "ile", meaning: "cuánto / cuántos", pronunciation: "Í-le" },
            { id: "a0-age-lat", word: "lat", meaning: "años", pronunciation: "LAT" },
            { id: "a0-age-mam", word: "mam", meaning: "tengo", pronunciation: "MAM" },
            { id: "a0-age-masz", word: "masz", meaning: "tienes", pronunciation: "MASH" }
          ],
          examples: [
            { polish: "Ile masz lat?", translation: "¿Cuántos años tienes?", pronunciation: "Í-le MASH LAT" },
            { polish: "Mam 30 lat.", translation: "Tengo 30 años.", pronunciation: "MAM TZHI-DZYESH-chi LAT" },
            { polish: "Mam 25 lat.", translation: "Tengo 25 años.", pronunciation: "MAM DVA-DZYESH-chi PYENCH LAT" }
          ],
          questions: [
            {
              question: "¿Cómo preguntas cuántos años tiene alguien?",
              options: ["Ile masz lat?", "Jak masz na imię?", "Gdzie jest?"],
              correct: 0,
              explanation: "Ile masz lat? significa ¿Cuántos años tienes?"
            },
            {
              question: "¿Qué significa Mam 20 lat?",
              options: ["Tengo 20 años", "Tengo 20 casas", "Soy de Polonia"],
              correct: 0,
              explanation: "Mam 20 lat significa Tengo 20 años."
            },
            {
              question: "¿Qué verbo se utiliza para expresar la edad?",
              options: ["być", "mieć", "iść"],
              correct: 1,
              explanation: "La edad se expresa con mieć, que significa tener."
            }
          ]
        },

        {
          id: "a0-u3-l3",
          title: "Países, nacionalidades e idiomas",
          objective: "Decir de dónde eres y qué idioma hablas.",
          explanation: `
            Para decir de dónde eres puedes utilizar:

            Jestem z Kolumbii.
            Soy de Colombia.

            Jestem z Ukrainy.
            Soy de Ucrania.

            Para preguntar:

            Skąd jesteś?
            ¿De dónde eres?

            Para expresar qué idioma hablas:

            Mówię po hiszpańsku.
            Hablo español.

            Mówię po polsku.
            Hablo polaco.

            Po polsku y po hiszpańsku son expresiones que indican
            el idioma utilizado.
          `,
          vocabulary: [
            { id: "a0-country-polska", word: "Polska", meaning: "Polonia", pronunciation: "POL-ska" },
            { id: "a0-country-kolumbia", word: "Kolumbia", meaning: "Colombia", pronunciation: "ko-LUM-bya" },
            { id: "a0-country-ukraina", word: "Ukraina", meaning: "Ucrania", pronunciation: "u-kra-Í-na" },
            { id: "a0-country-hiszpanski", word: "hiszpański", meaning: "español", pronunciation: "hish-PAN-ski" },
            { id: "a0-country-polski", word: "polski", meaning: "polaco", pronunciation: "POL-ski" }
          ],
          examples: [
            { polish: "Skąd jesteś?", translation: "¿De dónde eres?", pronunciation: "SKONT YES-tesh" },
            { polish: "Jestem z Kolumbii.", translation: "Soy de Colombia.", pronunciation: "YES-tem z ko-LUM-byi" },
            { polish: "Mówię po polsku.", translation: "Hablo polaco.", pronunciation: "MÚ-vye po POL-sku" }
          ],
          questions: [
            {
              question: "¿Qué significa Skąd jesteś?",
              options: ["¿Cómo estás?", "¿De dónde eres?", "¿Cuántos años tienes?"],
              correct: 1,
              explanation: "Skąd jesteś? pregunta de dónde eres."
            },
            {
              question: "¿Cómo dices Soy de Colombia?",
              options: ["Jestem z Kolumbii", "Mam Kolumbia", "Mówię Kolumbia"],
              correct: 0,
              explanation: "Jestem z Kolumbii significa Soy de Colombia."
            },
            {
              question: "¿Qué significa Mówię po hiszpańsku?",
              options: ["Soy español", "Hablo español", "Vivo en España"],
              correct: 1,
              explanation: "Mówię po hiszpańsku significa Hablo español."
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Qué significa trzy?",
          options: ["Dos", "Tres", "Cuatro"],
          correct: 1,
          explanation: "Trzy significa tres."
        },
        {
          question: "¿Cómo se dice cinco?",
          options: ["pięć", "sześć", "siedem"],
          correct: 0,
          explanation: "Pięć significa cinco."
        },
        {
          question: "¿Cómo preguntas la edad?",
          options: ["Ile masz lat?", "Jak się masz?", "Skąd jesteś?"],
          correct: 0,
          explanation: "Ile masz lat? significa ¿Cuántos años tienes?"
        },
        {
          question: "¿Qué significa Jestem z Kolumbii?",
          options: ["Hablo colombiano", "Soy de Colombia", "Vivo en Polonia"],
          correct: 1,
          explanation: "Jestem z Kolumbii significa Soy de Colombia."
        },
        {
          question: "¿Qué significa Mówię po polsku?",
          options: ["Hablo polaco", "Soy polaco", "Estudio en Polonia"],
          correct: 0,
          explanation: "Mówię po polsku significa Hablo polaco."
        }
      ]
    },


    // =====================================================
    // UNIDAD 4
    // =====================================================

    {
      id: "a0-u4",
      number: "04",
      title: "La vida cotidiana",
      description: "Conoce palabras para desenvolverte cada día.",
      objective: "Reconocer objetos, alimentos y expresiones habituales.",
      lessons: [

        {
          id: "a0-u4-l1",
          title: "Objetos y cosas de casa",
          objective: "Nombrar objetos habituales.",
          explanation: `
            En polaco, los sustantivos tienen género gramatical:
            masculino, femenino o neutro.

            Por ejemplo:

            dom es masculino.
            książka es femenino.
            okno es neutro.

            No siempre coincide con el género de la palabra en español.
            Por eso conviene aprender cada sustantivo junto con su artículo
            o una frase de ejemplo cuando sea posible.

            En polaco no existe un artículo equivalente directo a
            «el», «la», «un» o «una».
          `,
          vocabulary: [
            { id: "a0-home-dom", word: "dom", meaning: "casa", pronunciation: "DOM" },
            { id: "a0-home-stol", word: "stół", meaning: "mesa", pronunciation: "STUW" },
            { id: "a0-home-krzeslo", word: "krzesło", meaning: "silla", pronunciation: "KSHES-wo" },
            { id: "a0-home-okno", word: "okno", meaning: "ventana", pronunciation: "OK-no" },
            { id: "a0-home-ksiazka", word: "książka", meaning: "libro", pronunciation: "KSHONSH-ka" }
          ],
          examples: [
            { polish: "To jest dom.", translation: "Esto es una casa.", pronunciation: "TO YES DOM" },
            { polish: "To jest książka.", translation: "Esto es un libro.", pronunciation: "TO YES KSHONSH-ka" },
            { polish: "To jest okno.", translation: "Esto es una ventana.", pronunciation: "TO YES OK-no" }
          ],
          questions: [
            {
              question: "¿Qué significa okno?",
              options: ["Puerta", "Ventana", "Mesa"],
              correct: 1,
              explanation: "Okno significa ventana."
            },
            {
              question: "¿Qué significa książka?",
              options: ["Libro", "Casa", "Silla"],
              correct: 0,
              explanation: "Książka significa libro."
            },
            {
              question: "¿Qué significa To jest dom?",
              options: ["Tengo una casa", "Esto es una casa", "Voy a casa"],
              correct: 1,
              explanation: "To jest dom significa Esto es una casa."
            }
          ]
        },

        {
          id: "a0-u4-l2",
          title: "Comidas y bebidas",
          objective: "Reconocer alimentos y bebidas habituales.",
          explanation: `
            Aprende el nombre de alimentos y bebidas que encontrarás
            en supermercados, restaurantes y cafeterías.

            Algunas palabras útiles:

            woda: agua.
            chleb: pan.
            mleko: leche.
            kawa: café.
            herbata: té.

            Para pedir algo de manera sencilla puedes utilizar:
            Poproszę wodę. Una agua, por favor.

            Poproszę kawę. Un café, por favor.

            Observa que kawę y wodę tienen una terminación diferente
            a kawa y woda. Es un cambio de caso gramatical que aprenderemos
            progresivamente. Por ahora, memoriza las expresiones completas.
          `,
          vocabulary: [
            { id: "a0-food-woda", word: "woda", meaning: "agua", pronunciation: "VO-da" },
            { id: "a0-food-chleb", word: "chleb", meaning: "pan", pronunciation: "HLEP" },
            { id: "a0-food-mleko", word: "mleko", meaning: "leche", pronunciation: "MLE-ko" },
            { id: "a0-food-kawa", word: "kawa", meaning: "café", pronunciation: "KA-va" },
            { id: "a0-food-herbata", word: "herbata", meaning: "té", pronunciation: "her-BA-ta" }
          ],
          examples: [
            { polish: "Poproszę kawę.", translation: "Un café, por favor.", pronunciation: "po-PRO-she KA-ve" },
            { polish: "Poproszę wodę.", translation: "Agua, por favor.", pronunciation: "po-PRO-she VO-de" },
            { polish: "Lubię herbatę.", translation: "Me gusta el té.", pronunciation: "LÚ-bye her-BA-te" }
          ],
          questions: [
            {
              question: "¿Qué significa chleb?",
              options: ["Leche", "Pan", "Agua"],
              correct: 1,
              explanation: "Chleb significa pan."
            },
            {
              question: "¿Cómo pides un café?",
              options: ["Poproszę kawę", "Dzień kawę", "Mam kawę?"],
              correct: 0,
              explanation: "Poproszę kawę es una forma natural y educada de pedir café."
            },
            {
              question: "¿Qué significa woda?",
              options: ["Agua", "Té", "Café"],
              correct: 0,
              explanation: "Woda significa agua."
            }
          ]
        },

        {
          id: "a0-u4-l3",
          title: "Compras y expresiones útiles",
          objective: "Preguntar precios y realizar compras sencillas.",
          explanation: `
            En una tienda puedes utilizar estas expresiones:

            Ile to kosztuje?
            ¿Cuánto cuesta?

            Poproszę...
            Quisiera... / Por favor, deme...

            Dziękuję.
            Gracias.

            To wszystko.
            Eso es todo.

            Puedes señalar un producto y preguntar por su precio.
            No necesitas construir frases complejas para empezar a comprar.
          `,
          vocabulary: [
            { id: "a0-shop-ile", word: "ile", meaning: "cuánto", pronunciation: "Í-le" },
            { id: "a0-shop-kosztuje", word: "kosztuje", meaning: "cuesta", pronunciation: "kosh-TÚ-ye" },
            { id: "a0-shop-prosze", word: "proszę", meaning: "por favor / aquí tiene", pronunciation: "PRO-she" },
            { id: "a0-shop-wszystko", word: "wszystko", meaning: "todo", pronunciation: "FSHÍST-ko" }
          ],
          examples: [
            { polish: "Ile to kosztuje?", translation: "¿Cuánto cuesta?", pronunciation: "Í-le to kosh-TÚ-ye" },
            { polish: "Poproszę chleb.", translation: "Pan, por favor.", pronunciation: "po-PRO-she HLEP" },
            { polish: "To wszystko, dziękuję.", translation: "Eso es todo, gracias.", pronunciation: "TO FSHÍST-ko, dyen-KÚ-ye" }
          ],
          questions: [
            {
              question: "¿Cómo preguntas cuánto cuesta algo?",
              options: ["Ile to kosztuje?", "Jak się masz?", "Gdzie mieszkasz?"],
              correct: 0,
              explanation: "Ile to kosztuje? significa ¿Cuánto cuesta?"
            },
            {
              question: "¿Qué significa proszę?",
              options: ["Por favor", "Mañana", "Casa"],
              correct: 0,
              explanation: "Proszę puede significar por favor o aquí tiene, según el contexto."
            },
            {
              question: "¿Qué significa To wszystko?",
              options: ["Eso es todo", "Esto es caro", "Quiero agua"],
              correct: 0,
              explanation: "To wszystko significa Eso es todo."
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Qué significa stół?",
          options: ["Mesa", "Ventana", "Libro"],
          correct: 0,
          explanation: "Stół significa mesa."
        },
        {
          question: "¿Qué significa mleko?",
          options: ["Pan", "Leche", "Agua"],
          correct: 1,
          explanation: "Mleko significa leche."
        },
        {
          question: "¿Cómo pides agua?",
          options: ["Poproszę wodę", "Dzień wodę", "Mam wodę?"],
          correct: 0,
          explanation: "Poproszę wodę significa Agua, por favor."
        },
        {
          question: "¿Qué significa Ile to kosztuje?",
          options: ["¿Dónde está?", "¿Cuánto cuesta?", "¿Cómo te llamas?"],
          correct: 1,
          explanation: "Ile to kosztuje? pregunta el precio."
        },
        {
          question: "¿Qué significa To wszystko?",
          options: ["Eso es todo", "Muy caro", "Gracias"],
          correct: 0,
          explanation: "To wszystko significa Eso es todo."
        }
      ]
    },


    // =====================================================
    // UNIDAD 5
    // =====================================================

    {
      id: "a0-u5",
      number: "05",
      title: "Lugares y direcciones",
      description: "Aprende a orientarte en una ciudad polaca.",
      objective: "Preguntar por lugares y comprender indicaciones sencillas.",
      lessons: [

        {
          id: "a0-u5-l1",
          title: "Lugares de la ciudad",
          objective: "Reconocer lugares importantes de una ciudad.",
          explanation: `
            En Polonia encontrarás estas palabras en carteles,
            mapas y conversaciones.

            dworzec: estación.
            sklep: tienda.
            apteka: farmacia.
            szpital: hospital.
            restauracja: restaurante.

            Puedes utilizar To jest para identificar un lugar:
            To jest apteka. Esto es una farmacia.
          `,
          vocabulary: [
            { id: "a0-city-dworzec", word: "dworzec", meaning: "estación", pronunciation: "DVÓ-zhets" },
            { id: "a0-city-sklep", word: "sklep", meaning: "tienda", pronunciation: "SKLEP" },
            { id: "a0-city-apteka", word: "apteka", meaning: "farmacia", pronunciation: "ap-TE-ka" },
            { id: "a0-city-szpital", word: "szpital", meaning: "hospital", pronunciation: "SHPÍ-tal" },
            { id: "a0-city-restauracja", word: "restauracja", meaning: "restaurante", pronunciation: "res-tau-RA-tsya" }
          ],
          examples: [
            { polish: "To jest apteka.", translation: "Esto es una farmacia.", pronunciation: "TO YES ap-TE-ka" },
            { polish: "To jest sklep.", translation: "Esto es una tienda.", pronunciation: "TO YES SKLEP" },
            { polish: "Gdzie jest szpital?", translation: "¿Dónde está el hospital?", pronunciation: "GDYE YES SHPÍ-tal" }
          ],
          questions: [
            {
              question: "¿Qué significa apteka?",
              options: ["Farmacia", "Hospital", "Estación"],
              correct: 0,
              explanation: "Apteka significa farmacia."
            },
            {
              question: "¿Qué significa dworzec?",
              options: ["Restaurante", "Estación", "Tienda"],
              correct: 1,
              explanation: "Dworzec significa estación."
            },
            {
              question: "¿Cómo preguntas dónde está el hospital?",
              options: ["Gdzie jest szpital?", "Ile kosztuje szpital?", "Jak masz szpital?"],
              correct: 0,
              explanation: "Gdzie jest szpital? significa ¿Dónde está el hospital?"
            }
          ]
        },

        {
          id: "a0-u5-l2",
          title: "Preguntar dónde está algo",
          objective: "Preguntar por la ubicación de lugares y objetos.",
          explanation: `
            La palabra Gdzie significa dónde.

            Gdzie jest...? significa ¿Dónde está...?

            Ejemplos:

            Gdzie jest toaleta?
            ¿Dónde está el baño?

            Gdzie jest dworzec?
            ¿Dónde está la estación?

            Para responder puedes utilizar:
            Tutaj. Aquí.
            Tam. Allí.
            Blisko. Cerca.
            Daleko. Lejos.
          `,
          vocabulary: [
            { id: "a0-place-gdzie", word: "gdzie", meaning: "dónde", pronunciation: "GDYE" },
            { id: "a0-place-tutaj", word: "tutaj", meaning: "aquí", pronunciation: "TÚ-tay" },
            { id: "a0-place-tam", word: "tam", meaning: "allí", pronunciation: "TAM" },
            { id: "a0-place-blisko", word: "blisko", meaning: "cerca", pronunciation: "BLÍS-ko" },
            { id: "a0-place-daleko", word: "daleko", meaning: "lejos", pronunciation: "da-LE-ko" }
          ],
          examples: [
            { polish: "Gdzie jest toaleta?", translation: "¿Dónde está el baño?", pronunciation: "GDYE YES to-a-LE-ta" },
            { polish: "Tutaj.", translation: "Aquí.", pronunciation: "TÚ-tay" },
            { polish: "To jest blisko.", translation: "Esto está cerca.", pronunciation: "TO YES BLÍS-ko" }
          ],
          questions: [
            {
              question: "¿Qué significa gdzie?",
              options: ["Cuándo", "Dónde", "Cuánto"],
              correct: 1,
              explanation: "Gdzie significa dónde."
            },
            {
              question: "¿Qué significa tutaj?",
              options: ["Aquí", "Allí", "Lejos"],
              correct: 0,
              explanation: "Tutaj significa aquí."
            },
            {
              question: "¿Qué significa daleko?",
              options: ["Cerca", "Lejos", "Derecha"],
              correct: 1,
              explanation: "Daleko significa lejos."
            }
          ]
        },

        {
          id: "a0-u5-l3",
          title: "Direcciones y transporte",
          objective: "Comprender indicaciones básicas y palabras de transporte.",
          explanation: `
            Para orientarte necesitas reconocer algunas indicaciones:

            prosto: recto.
            w lewo: a la izquierda.
            w prawo: a la derecha.

            También conviene conocer:

            autobus: autobús.
            pociąg: tren.
            tramwaj: tranvía.
            przystanek: parada.

            En una situación real puedes preguntar:
            Gdzie jest przystanek?
            ¿Dónde está la parada?
          `,
          vocabulary: [
            { id: "a0-direction-prosto", word: "prosto", meaning: "recto", pronunciation: "PRO-sto" },
            { id: "a0-direction-lewo", word: "w lewo", meaning: "a la izquierda", pronunciation: "v LE-vo" },
            { id: "a0-direction-prawo", word: "w prawo", meaning: "a la derecha", pronunciation: "v PRA-vo" },
            { id: "a0-transport-autobus", word: "autobus", meaning: "autobús", pronunciation: "AU-to-bus" },
            { id: "a0-transport-pociag", word: "pociąg", meaning: "tren", pronunciation: "PO-chong" },
            { id: "a0-transport-tramwaj", word: "tramwaj", meaning: "tranvía", pronunciation: "TRAM-vay" }
          ],
          examples: [
            { polish: "Prosto.", translation: "Recto.", pronunciation: "PRO-sto" },
            { polish: "W lewo.", translation: "A la izquierda.", pronunciation: "v LE-vo" },
            { polish: "Gdzie jest przystanek?", translation: "¿Dónde está la parada?", pronunciation: "GDYE YES PSHÍ-sta-nek" }
          ],
          questions: [
            {
              question: "¿Qué significa w prawo?",
              options: ["A la izquierda", "A la derecha", "Recto"],
              correct: 1,
              explanation: "W prawo significa a la derecha."
            },
            {
              question: "¿Qué significa pociąg?",
              options: ["Autobús", "Tren", "Tranvía"],
              correct: 1,
              explanation: "Pociąg significa tren."
            },
            {
              question: "¿Qué significa przystanek?",
              options: ["Parada", "Estación de policía", "Restaurante"],
              correct: 0,
              explanation: "Przystanek significa parada."
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Qué significa sklep?",
          options: ["Tienda", "Hospital", "Farmacia"],
          correct: 0,
          explanation: "Sklep significa tienda."
        },
        {
          question: "¿Qué significa gdzie?",
          options: ["Dónde", "Cuánto", "Quién"],
          correct: 0,
          explanation: "Gdzie significa dónde."
        },
        {
          question: "¿Qué significa blisko?",
          options: ["Lejos", "Cerca", "Recto"],
          correct: 1,
          explanation: "Blisko significa cerca."
        },
        {
          question: "¿Qué significa w lewo?",
          options: ["A la derecha", "A la izquierda", "Recto"],
          correct: 1,
          explanation: "W lewo significa a la izquierda."
        },
        {
          question: "¿Qué significa pociąg?",
          options: ["Tren", "Autobús", "Tranvía"],
          correct: 0,
          explanation: "Pociąg significa tren."
        }
      ]
    },


    // =====================================================
    // UNIDAD 6
    // =====================================================

    {
      id: "a0-u6",
      number: "06",
      title: "Tus primeras frases",
      description: "Combina las palabras y construye frases sencillas.",
      objective: "Utilizar estructuras básicas para comunicar ideas.",
      lessons: [

        {
          id: "a0-u6-l1",
          title: "Pronombres y el verbo ser o estar",
          objective: "Reconocer los pronombres y las formas de być.",
          explanation: `
            El verbo być significa ser o estar.

            Sus formas básicas en presente son:

            ja jestem: yo soy / estoy.
            ty jesteś: tú eres / estás.
            on jest: él es / está.
            ona jest: ella es / está.
            ono jest: ello es / está.
            my jesteśmy: nosotros somos / estamos.
            wy jesteście: vosotros sois / estáis.
            oni / one są: ellos / ellas son / están.

            En polaco es frecuente omitir el pronombre porque
            la forma verbal ya indica quién realiza la acción.

            Por ejemplo:
            Jestem z Kolumbii.
            Soy de Colombia.
          `,
          vocabulary: [
            { id: "a0-pron-ja", word: "ja", meaning: "yo", pronunciation: "YA" },
            { id: "a0-pron-ty", word: "ty", meaning: "tú", pronunciation: "TI" },
            { id: "a0-pron-on", word: "on", meaning: "él", pronunciation: "ON" },
            { id: "a0-pron-ona", word: "ona", meaning: "ella", pronunciation: "O-na" },
            { id: "a0-pron-my", word: "my", meaning: "nosotros", pronunciation: "MI" },
            { id: "a0-pron-wy", word: "wy", meaning: "vosotros / ustedes", pronunciation: "VI" }
          ],
          examples: [
            { polish: "Ja jestem Hever.", translation: "Yo soy Hever.", pronunciation: "YA YES-tem HE-ver" },
            { polish: "Jesteś w domu.", translation: "Estás en casa.", pronunciation: "YES-tesh v DO-mu" },
            { polish: "Ona jest tutaj.", translation: "Ella está aquí.", pronunciation: "O-na YES TÚ-tay" }
          ],
          questions: [
            {
              question: "¿Qué significa ja?",
              options: ["Yo", "Tú", "Él"],
              correct: 0,
              explanation: "Ja significa yo."
            },
            {
              question: "¿Qué significa jestem?",
              options: ["Tengo", "Soy / estoy", "Voy"],
              correct: 1,
              explanation: "Jestem es la forma de primera persona del verbo być."
            },
            {
              question: "¿Qué significa ona?",
              options: ["Él", "Ella", "Nosotros"],
              correct: 1,
              explanation: "Ona significa ella."
            }
          ]
        },

        {
          id: "a0-u6-l2",
          title: "El verbo tener y la negación",
          objective: "Expresar posesión y negar una afirmación.",
          explanation: `
            El verbo mieć significa tener.

            Sus formas iniciales más importantes son:

            ja mam: yo tengo.
            ty masz: tú tienes.
            on / ona ma: él / ella tiene.

            Para negar una frase se utiliza nie antes del verbo:

            Mam czas. Tengo tiempo.
            Nie mam czasu. No tengo tiempo.

            Mam kawę. Tengo café.
            Nie mam kawy. No tengo café.

            Observa que algunas palabras también cambian de terminación
            después de la negación. No memorices una regla aislada:
            aprende cada ejemplo y estudiaremos el caso genitivo más adelante.
          `,
          vocabulary: [
            { id: "a0-have-miec", word: "mieć", meaning: "tener", pronunciation: "MYECH" },
            { id: "a0-have-mam", word: "mam", meaning: "tengo", pronunciation: "MAM" },
            { id: "a0-have-masz", word: "masz", meaning: "tienes", pronunciation: "MASH" },
            { id: "a0-have-nie", word: "nie", meaning: "no", pronunciation: "NYE" },
            { id: "a0-have-czas", word: "czas", meaning: "tiempo", pronunciation: "CHAS" }
          ],
          examples: [
            { polish: "Mam czas.", translation: "Tengo tiempo.", pronunciation: "MAM CHAS" },
            { polish: "Nie mam czasu.", translation: "No tengo tiempo.", pronunciation: "NYE MAM CHA-su" },
            { polish: "Nie mam kawy.", translation: "No tengo café.", pronunciation: "NYE MAM KA-vi" }
          ],
          questions: [
            {
              question: "¿Qué significa mam?",
              options: ["Tengo", "Eres", "Voy"],
              correct: 0,
              explanation: "Mam significa tengo."
            },
            {
              question: "¿Qué palabra se utiliza para negar?",
              options: ["tak", "nie", "jest"],
              correct: 1,
              explanation: "Nie significa no."
            },
            {
              question: "¿Qué significa Nie mam czasu?",
              options: ["Tengo tiempo", "No tengo tiempo", "¿Tienes tiempo?"],
              correct: 1,
              explanation: "Nie mam czasu significa No tengo tiempo."
            }
          ]
        },

        {
          id: "a0-u6-l3",
          title: "Construir frases y hacer preguntas",
          objective: "Combinar estructuras sencillas en conversaciones.",
          explanation: `
            Ya conoces palabras suficientes para construir frases básicas.

            En una oración sencilla, el orden habitual puede ser:
            sujeto + verbo + complemento.

            Ja mieszkam w Polsce.
            Yo vivo en Polonia.

            Mam samochód.
            Tengo un coche.

            Lubię kawę.
            Me gusta el café.

            Para formular preguntas puedes utilizar palabras como:

            Co? ¿Qué?
            Gdzie? ¿Dónde?
            Kto? ¿Quién?
            Jak? ¿Cómo?
            Ile? ¿Cuánto?

            El orden de las palabras puede cambiar en polaco.
            Por ahora practicaremos estructuras frecuentes y claras.
          `,
          vocabulary: [
            { id: "a0-sentence-mieszkac", word: "mieszkać", meaning: "vivir / residir", pronunciation: "MYESH-kach" },
            { id: "a0-sentence-lubic", word: "lubić", meaning: "gustar", pronunciation: "LÚ-bich" },
            { id: "a0-sentence-co", word: "co", meaning: "qué", pronunciation: "TSO" },
            { id: "a0-sentence-kto", word: "kto", meaning: "quién", pronunciation: "KTO" },
            { id: "a0-sentence-polska", word: "w Polsce", meaning: "en Polonia", pronunciation: "v POL-she" }
          ],
          examples: [
            { polish: "Mieszkam w Polsce.", translation: "Vivo en Polonia.", pronunciation: "MYESH-kam v POL-she" },
            { polish: "Lubię kawę.", translation: "Me gusta el café.", pronunciation: "LÚ-bye KA-ve" },
            { polish: "Co to jest?", translation: "¿Qué es esto?", pronunciation: "TSO TO YES" },
            { polish: "Gdzie mieszkasz?", translation: "¿Dónde vives?", pronunciation: "GDYE MYESH-kash" }
          ],
          questions: [
            {
              question: "¿Qué significa Mieszkam w Polsce?",
              options: ["Trabajo en Polonia", "Vivo en Polonia", "Voy a Polonia"],
              correct: 1,
              explanation: "Mieszkam w Polsce significa Vivo en Polonia."
            },
            {
              question: "¿Qué significa Co to jest?",
              options: ["¿Qué es esto?", "¿Dónde está?", "¿Quién eres?"],
              correct: 0,
              explanation: "Co to jest? significa ¿Qué es esto?"
            },
            {
              question: "¿Qué significa lubię?",
              options: ["Tengo", "Me gusta", "Vivo"],
              correct: 1,
              explanation: "Lubię significa me gusta."
            }
          ]
        }
      ],
      evaluation: [
        {
          question: "¿Qué significa ja jestem?",
          options: ["Yo soy / estoy", "Yo tengo", "Yo voy"],
          correct: 0,
          explanation: "Ja jestem significa yo soy o estoy."
        },
        {
          question: "¿Qué significa ona?",
          options: ["Él", "Ella", "Nosotros"],
          correct: 1,
          explanation: "Ona significa ella."
        },
        {
          question: "¿Qué significa mam?",
          options: ["Tengo", "Soy", "Vivo"],
          correct: 0,
          explanation: "Mam significa tengo."
        },
        {
          question: "¿Qué significa nie?",
          options: ["Sí", "No", "Gracias"],
          correct: 1,
          explanation: "Nie significa no."
        },
        {
          question: "¿Qué significa Gdzie mieszkasz?",
          options: ["¿Dónde vives?", "¿Cómo te llamas?", "¿Cuánto cuesta?"],
          correct: 0,
          explanation: "Gdzie mieszkasz? significa ¿Dónde vives?"
        }
      ]
    }
  ];

// -------------------------------------------------------
// 3. ELEMENTOS Y FUNCIONES GENERALES
// -------------------------------------------------------

const a0Container = document.getElementById("a0-course-lessons");

if (!a0Container) {
  console.error("No se encontró #a0-course-lessons. A0 no puede iniciarse.");
  return;
}

const a0Introduction = document.getElementById("course-a0-content");

if (a0Introduction) {
  a0Introduction.hidden = true;
}

let a0Session = null;
let a0PendingSession = null;

function escapeA0(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function findUnit(unitId) {
  return A0_UNITS.find(unit => unit.id === unitId) || null;
}

function findLesson(lessonId) {
  for (const unit of A0_UNITS) {
    const lesson = unit.lessons.find(item => item.id === lessonId);

    if (lesson) {
      return { unit, lesson };
    }
  }

  return null;
}

function getCentralProgress() {
  const api = window.CzeAmigoProgress;

  if (!api || typeof api.getSnapshot !== "function") {
    return null;
  }

  try {
    return api.getSnapshot();
  } catch (error) {
    console.error("No se pudo consultar el progreso central:", error);
    return null;
  }
}

function getLearnedWordIds() {
  const snapshot = getCentralProgress();

  if (!snapshot || !Array.isArray(snapshot.learnedWords)) {
    return [];
  }

  return snapshot.learnedWords
    .filter(item => item && typeof item.id === "string")
    .map(item => item.id);
}

function isLessonCompleted(lessonId) {
  return a0State.completedLessons.includes(lessonId);
}

function isEvaluationCompleted(evaluationId) {
  return a0State.completedEvaluations.includes(evaluationId);
}

function getUnitCompletedCount(unit) {
  return unit.lessons.filter(
    lesson => isLessonCompleted(lesson.id)
  ).length;
}

function isUnitCompleted(unit) {
  return getUnitCompletedCount(unit) === unit.lessons.length;
}

function getTotalA0Lessons() {
  return A0_UNITS.reduce(
    (total, unit) => total + unit.lessons.length,
    0
  );
}

function getCompletedA0Lessons() {
  return A0_UNITS.reduce(
    (total, unit) => total + getUnitCompletedCount(unit),
    0
  );
}

function saveA0State() {
  try {
    localStorage.setItem(
      A0_STORAGE_KEY,
      JSON.stringify(a0State)
    );

    return true;
  } catch (error) {
    console.error("No se pudo guardar el progreso académico A0:", error);
    return false;
  }
}

function renderA0Header(title, subtitle = "") {
  return `
    <div class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="dashboard"
      >
        ← Volver al curso A0
      </button>

      <span class="eyebrow">CZEŚĆ AMIGO · NIVEL A0</span>
      <h2>${escapeA0(title)}</h2>

      ${subtitle
        ? `<p>${escapeA0(subtitle)}</p>`
        : ""
      }
    </div>
  `;
}

// -------------------------------------------------------
// 4. PANEL PRINCIPAL A0
// -------------------------------------------------------

function renderA0Dashboard() {
  const total = getTotalA0Lessons();
  const completed = getCompletedA0Lessons();

  const percentage = total > 0
    ? Math.round((completed / total) * 100)
    : 0;

  const completedEvaluations = A0_UNITS.filter(unit =>
    isEvaluationCompleted(`${unit.id}-evaluation`)
  ).length;

  let html = `
    <section class="section-block">
      <span class="eyebrow">TU PROGRESO ACADÉMICO</span>
      <h2>Tu recorrido A0</h2>

      <div class="progress">
        <div class="progress-info">
          <strong>${completed} de ${total} lecciones</strong>
          <strong>${percentage}%</strong>
        </div>

        <div
          class="progress-bar"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percentage}"
          aria-label="Progreso del curso A0"
        >
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>

        <p>
          ${completed === total
            ? "Has completado todas las lecciones de A0."
            : "Avanza a tu ritmo. Puedes repetir las lecciones para practicar."
          }
        </p>

        <p>
          Evaluaciones superadas:
          ${completedEvaluations} de ${A0_UNITS.length}
        </p>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Unidades del curso</h2>
        <p>
          Completa las lecciones y después supera la evaluación
          de cada unidad.
        </p>
      </div>

      <div class="course-units">
  `;

  A0_UNITS.forEach(unit => {
    const completedCount = getUnitCompletedCount(unit);
    const totalLessons = unit.lessons.length;
    const complete = completedCount === totalLessons;
    const evaluationDone = isEvaluationCompleted(
      `${unit.id}-evaluation`
    );

    const unitPercentage = Math.round(
      (completedCount / totalLessons) * 100
    );

    html += `
      <article class="unit-card">
        <div class="unit-number">${unit.number}</div>

        <div class="unit-content">
          <span class="level-label">UNIDAD ${unit.number}</span>
          <h3>${escapeA0(unit.title)}</h3>
          <p>${escapeA0(unit.description)}</p>

          <div class="progress-info">
            <span>${completedCount}/${totalLessons} lecciones</span>
            <span>${unitPercentage}%</span>
          </div>

          <div class="progress-bar">
            <div
              class="progress-fill"
              style="width:${unitPercentage}%"
            ></div>
          </div>

          <span class="unit-status">
            ${evaluationDone
              ? "✓ Evaluación superada"
              : complete
                ? "Evaluación disponible"
                : completedCount > 0
                  ? "En progreso"
                  : "Disponible"
            }
          </span>

          <button
            type="button"
            class="primary-button"
            data-a0-action="open-unit"
            data-unit="${escapeA0(unit.id)}"
          >
            ${complete ? "Revisar unidad →" : "Entrar en la unidad →"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block">
      <div class="course-information">
        <h3>Cómo funciona tu progreso</h3>
        <p>Primera finalización de una lección: 20 XP.</p>
        <p>Primera evaluación superada: 25 XP.</p>
        <p>
          Los errores no restan puntos. Repetir una actividad
          permite practicar sin duplicar recompensas.
        </p>
      </div>
    </section>
  `;

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 5. VISTA DE UNIDAD
// -------------------------------------------------------

function renderA0Unit(unitId) {
  const unit = findUnit(unitId);

  if (!unit) {
    renderA0Dashboard();
    return;
  }

  a0State.currentUnit = unitId;
  saveA0State();

  const completedCount = getUnitCompletedCount(unit);
  const evaluationId = `${unit.id}-evaluation`;
  const evaluationDone = isEvaluationCompleted(evaluationId);

  const percentage = Math.round(
    (completedCount / unit.lessons.length) * 100
  );

  let html = renderA0Header(
    `Unidad ${unit.number}: ${unit.title}`,
    unit.objective
  );

  html += `
    <section class="section-block">
      <div class="progress">
        <strong>
          ${completedCount} de ${unit.lessons.length}
          lecciones completadas
        </strong>

        <div class="progress-bar">
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Lecciones</h2>
      </div>

      <div class="course-lessons">
  `;

  unit.lessons.forEach((lesson, index) => {
    const completed = isLessonCompleted(lesson.id);

    html += `
      <article class="lesson-card">
        <div class="unit-number">
          ${String(index + 1).padStart(2, "0")}
        </div>

        <div class="unit-content">
          <h3>${escapeA0(lesson.title)}</h3>
          <p>${escapeA0(lesson.objective)}</p>

          <span class="unit-status">
            ${completed ? "✓ Completada" : "Pendiente"}
          </span>

          <button
            type="button"
            class="primary-button"
            data-a0-action="open-lesson"
            data-lesson="${escapeA0(lesson.id)}"
          >
            ${completed ? "Repasar lección →" : "Comenzar lección →"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>
  `;

  if (isUnitCompleted(unit)) {
    html += `
      <section class="section-block">
        <div class="feature-card">
          <div class="feature-icon">🏅</div>

          <div class="feature-content">
            <h3>Evaluación de la unidad</h3>

            <p>
              Has completado las lecciones.
              Ahora comprueba cuánto has aprendido.
            </p>

            <span class="unit-status">
              ${evaluationDone
                ? "Evaluación superada"
                : "5 preguntas · Necesitas 4 respuestas correctas"
              }
            </span>

            <button
              type="button"
              class="primary-button"
              data-a0-action="start-evaluation"
              data-unit="${escapeA0(unit.id)}"
            >
              ${evaluationDone
                ? "Repetir evaluación →"
                : "Comenzar evaluación →"
              }
            </button>
          </div>
        </div>
      </section>
    `;
  } else {
    html += `
      <section class="section-block">
        <div class="course-information">
          <p>
            Completa las ${unit.lessons.length} lecciones
            para desbloquear la evaluación.
          </p>
        </div>
      </section>
    `;
  }

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 6. VISTA DE LECCIÓN
// -------------------------------------------------------

function renderA0Lesson(lessonId) {
  const result = findLesson(lessonId);

  if (!result) {
    renderA0Dashboard();
    return;
  }

  const { unit, lesson } = result;
  const learnedIds = getLearnedWordIds();
  const completed = isLessonCompleted(lesson.id);

  let html = renderA0Header(
    lesson.title,
    lesson.objective
  );

  html += `
    <section class="section-block">
      <div class="course-information">
        <span class="level-label">UNIDAD ${unit.number}</span>
        <h3>Explicación</h3>
        <p>${escapeA0(lesson.explanation).replace(/\n/g, "<br>")}</p>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Vocabulario</h2>
        <p>
          Estudia cada palabra y su pronunciación aproximada.
        </p>
      </div>

      <div class="course-lessons">
  `;

  lesson.vocabulary.forEach(word => {
    const learned = learnedIds.includes(word.id);

    html += `
      <article class="lesson-card">
        <div class="unit-content">
          <h3>${escapeA0(word.word)}</h3>
          <p>${escapeA0(word.meaning)}</p>

          <p class="pronunciation">
            Pronunciación: ${escapeA0(word.pronunciation)}
          </p>

          <button
            type="button"
            class="text-button"
            data-a0-action="register-word"
            data-word-id="${escapeA0(word.id)}"
            data-word="${escapeA0(word.word)}"
            ${learned ? "disabled" : ""}
          >
            ${learned ? "✓ Aprendida" : "Marcar como aprendida"}
          </button>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>Ejemplos</h2>
      </div>

      <div class="course-lessons">
  `;

  lesson.examples.forEach(example => {
    html += `
      <article class="feature-card">
        <div class="feature-content">
          <h3>${escapeA0(example.polish)}</h3>
          <p>${escapeA0(example.translation)}</p>

          <p class="pronunciation">
            Pronunciación: ${escapeA0(example.pronunciation)}
          </p>
        </div>
      </article>
    `;
  });

  html += `
      </div>
    </section>

    <section class="section-block">
      <div class="course-information">
        <h3>Comprueba lo aprendido</h3>

        <p>
          Responde tres preguntas. Necesitas acertar al menos
          dos en el primer intento para completar la lección.
        </p>

        <p>
          ${completed
            ? "Esta lección ya está completada. Puedes repetirla para practicar."
            : "Recompensa por primera finalización: 20 XP."
          }
        </p>

        <button
          type="button"
          class="primary-button"
          data-a0-action="start-lesson"
          data-lesson="${escapeA0(lesson.id)}"
        >
          ${completed ? "Repetir ejercicios →" : "Comenzar ejercicios →"}
        </button>
      </div>
    </section>

    <section class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="open-unit"
        data-unit="${escapeA0(unit.id)}"
      >
        ← Volver a la unidad
      </button>
    </section>
  `;

  a0Container.innerHTML = html;
}

// -------------------------------------------------------
// 7. MOTOR DE EJERCICIOS Y EVALUACIONES
// -------------------------------------------------------

function startA0Lesson(lessonId) {
  const result = findLesson(lessonId);

  if (!result) return;

  a0Session = {
    type: "lesson",
    targetId: lessonId,
    unitId: result.unit.id,
    title: result.lesson.title,
    questions: result.lesson.questions,
    index: 0,
    firstTryCorrect: 0,
    answered: false
  };

  renderA0Question();
}

function startA0Evaluation(unitId) {
  const unit = findUnit(unitId);

  if (!unit || !isUnitCompleted(unit)) return;

  a0Session = {
    type: "evaluation",
    targetId: `${unit.id}-evaluation`,
    unitId: unit.id,
    title: `Evaluación: ${unit.title}`,
    questions: unit.evaluation,
    index: 0,
    firstTryCorrect: 0,
    answered: false
  };

  renderA0Question();
}

function renderA0Question() {
  if (!a0Session) return;

  const question = a0Session.questions[a0Session.index];

  if (!question) {
    finishA0Session();
    return;
  }

  const total = a0Session.questions.length;
  const current = a0Session.index + 1;
  const percentage = Math.round(((current - 1) / total) * 100);

  let html = renderA0Header(
    a0Session.title,
    a0Session.type === "lesson"
      ? "Ejercicios de la lección"
      : "Evaluación de unidad"
  );

  html += `
    <section class="section-block">
      <div class="progress">
        <div class="progress-info">
          <strong>Pregunta ${current} de ${total}</strong>
          <span>${percentage}%</span>
        </div>

        <div class="progress-bar">
          <div
            class="progress-fill"
            style="width:${percentage}%"
          ></div>
        </div>
      </div>

      <div class="feature-card">
        <div class="feature-content">
          <span class="level-label">
            ${a0Session.type === "lesson" ? "PRACTICAR" : "EVALUACIÓN"}
          </span>

          <h2>${escapeA0(question.question)}</h2>

          <div id="a0-question-options">
            ${question.options.map((option, index) => `
              <button
                type="button"
                class="feature-card"
                style="width:100%;margin-top:10px;text-align:left"
                data-a0-action="answer"
                data-answer="${index}"
              >
                ${escapeA0(option)}
              </button>
            `).join("")}
          </div>

          <div
            id="a0-question-feedback"
            aria-live="polite"
          ></div>

          <button
            type="button"
            class="primary-button"
            id="a0-question-next"
            data-a0-action="next-question"
            hidden
          >
            Continuar →
          </button>
        </div>
      </div>
    </section>

    <section class="section-block">
      <button
        type="button"
        class="back-button"
        data-a0-action="cancel-session"
      >
        Salir de los ejercicios
      </button>
    </section>
  `;

  a0Container.innerHTML = html;
  a0Session.answered = false;
}

function answerA0Question(selectedIndex) {
  if (!a0Session || a0Session.answered) return;

  const question = a0Session.questions[a0Session.index];

  if (
    !question ||
    !Number.isInteger(selectedIndex) ||
    selectedIndex < 0 ||
    selectedIndex >= question.options.length
  ) {
    return;
  }

  a0Session.answered = true;

  const correct = selectedIndex === question.correct;

  if (correct) {
    a0Session.firstTryCorrect++;
  }

  const buttons = a0Container.querySelectorAll(
    '[data-a0-action="answer"]'
  );

  buttons.forEach(button => {
    button.disabled = true;

    if (Number(button.dataset.answer) === question.correct) {
      button.classList.add("selected");
    }
  });

  const feedback = document.getElementById(
    "a0-question-feedback"
  );

  const nextButton = document.getElementById(
    "a0-question-next"
  );

  if (feedback) {
    feedback.innerHTML = correct
      ? `
        <div class="progress">
          <h3>¡Correcto! ✓</h3>
          <p>${escapeA0(question.explanation)}</p>
        </div>
      `
      : `
        <div class="content-sections">
          <h3>Vamos a corregirlo</h3>
          <p>La respuesta correcta es:</p>
          <h3>${escapeA0(question.options[question.correct])}</h3>
          <p>${escapeA0(question.explanation)}</p>
        </div>
      `;
  }

  if (nextButton) {
    nextButton.hidden = false;
  }
}

function nextA0Question() {
  if (!a0Session || !a0Session.answered) return;

  a0Session.index++;

  if (a0Session.index >= a0Session.questions.length) {
    finishA0Session();
  } else {
    renderA0Question();
  }
}

// FIN DE LA PARTE 1
 // -------------------------------------------------------
// 8. FINALIZACIÓN DE ACTIVIDADES
// -------------------------------------------------------

function finishA0Session() {
  if (!a0Session) return;

  const session = a0Session;
  a0Session = null;

  const total = session.questions.length;

  const minimum = session.type === "lesson" ? 2 : 4;
  const passed = session.firstTryCorrect >= minimum;

  if (!passed) {
    renderA0Result({
      passed: false,
      session,
      total,
      minimum
    });

    return;
  }

  if (session.type === "lesson") {
    finishA0Lesson(session);
  } else {
    finishA0Evaluation(session);
  }
}

// -------------------------------------------------------
// 9. COMPLETAR UNA LECCIÓN
// -------------------------------------------------------

function finishA0Lesson(session) {
  const alreadyCompleted = isLessonCompleted(session.targetId);

  let rewardResult = {
    saved: true,
    awarded: false,
    amount: 0
  };

  if (!alreadyCompleted) {
    const api = window.CzeAmigoProgress;

    if (!api || typeof api.completeLesson !== "function") {
      renderA0SaveError(session);
      return;
    }

    try {
      rewardResult = api.completeLesson(
        session.targetId,
        session.title,
        A0_XP.lesson
      );

      if (!rewardResult || rewardResult.saved !== true) {
        renderA0SaveError(session);
        return;
      }

      if (!a0State.completedLessons.includes(session.targetId)) {
        a0State.completedLessons.push(session.targetId);
      }

      if (!saveA0State()) {
        renderA0SaveError(session);
        return;
      }
    } catch (error) {
      console.error("Error al completar la lección A0:", error);
      renderA0SaveError(session);
      return;
    }
  }

  refreshA0Progress();

  renderA0Result({
    passed: true,
    session,
    total: session.questions.length,
    score: session.firstTryCorrect,
    reward: rewardResult.awarded ? rewardResult.amount : 0,
    alreadyCompleted
  });
}

// -------------------------------------------------------
// 10. COMPLETAR UNA EVALUACIÓN
// -------------------------------------------------------

function finishA0Evaluation(session) {
  const alreadyCompleted = isEvaluationCompleted(session.targetId);

  let rewardResult = {
    saved: true,
    awarded: false,
    amount: 0
  };

  if (!alreadyCompleted) {
    const api = window.CzeAmigoProgress;

    if (
      !api ||
      typeof api.completeSpecialEvaluation !== "function"
    ) {
      renderA0SaveError(session);
      return;
    }

    try {
      rewardResult = api.completeSpecialEvaluation(
        session.targetId,
        session.title,
        A0_XP.evaluation
      );

      if (!rewardResult || rewardResult.saved !== true) {
        renderA0SaveError(session);
        return;
      }

      if (!a0State.completedEvaluations.includes(session.targetId)) {
        a0State.completedEvaluations.push(session.targetId);
      }

      if (!saveA0State()) {
        renderA0SaveError(session);
        return;
      }
    } catch (error) {
      console.error("Error al completar la evaluación A0:", error);
      renderA0SaveError(session);
      return;
    }
  }

  // El desbloqueo se comprueba también al repetir una evaluación.
  // Así se recupera la insignia si falló en un intento anterior.
  if (session.unitId === "a0-u1") {
    const api = window.CzeAmigoProgress;

    if (api && typeof api.unlockBadge === "function") {
      try {
        api.unlockBadge("alphabet-friend");
      } catch (error) {
        console.error("No se pudo desbloquear la insignia:", error);
      }
    }
  }

  refreshA0Progress();

  renderA0Result({
    passed: true,
    session,
    total: session.questions.length,
    score: session.firstTryCorrect,
    reward: rewardResult.awarded ? rewardResult.amount : 0,
    alreadyCompleted
  });
}

// -------------------------------------------------------
// 11. ACTUALIZACIÓN DEL PROGRESO CENTRAL
// -------------------------------------------------------

function refreshA0Progress() {
  // El motor central conserva la autoridad sobre XP,
  // rangos, insignias, estadísticas e historial.
  // A0 únicamente actualiza su progreso académico.

  if (typeof window.renderProgress === "function") {
    try {
      window.renderProgress();
    } catch (error) {
      console.warn("No se pudo actualizar la interfaz central:", error);
    }
  }
}

// -------------------------------------------------------
// 12. PANTALLA DE RESULTADOS
// -------------------------------------------------------

function renderA0Result(data) {
  const session = data.session;

  if (!data.passed) {
    a0Container.innerHTML = `
      ${renderA0Header(
        "Sigue practicando",
        "Cada intento te ayuda a aprender."
      )}

      <section class="section-block">
        <div class="feature-card">
          <div class="feature-icon">📚</div>

          <div class="feature-content">
            <h2>¡Puedes conseguirlo!</h2>

            <p>
              Has acertado ${session.firstTryCorrect}
              de ${data.total} preguntas en el primer intento.
            </p>

            <p>
              Necesitas al menos ${data.minimum}
              respuestas correctas para superar esta actividad.
            </p>

            <p>
              No has perdido XP. Repasa el contenido
              y vuelve a intentarlo.
            </p>

            <button
              type="button"
              class="primary-button"
              data-a0-action="retry-session"
              data-type="${escapeA0(session.type)}"
              data-target="${escapeA0(session.targetId)}"
              data-unit="${escapeA0(session.unitId || "")}"
            >
              Volver a intentarlo →
            </button>

            <button
              type="button"
              class="back-button"
              data-a0-action="dashboard"
            >
              Volver al curso
            </button>
          </div>
        </div>
      </section>
    `;

    return;
  }

  const rewardText = data.reward > 0
    ? `<h2>🏅 +${data.reward} XP</h2>`
    : data.alreadyCompleted
      ? `<p>La recompensa de esta actividad ya estaba conseguida.</p>`
      : `<p>Actividad completada.</p>`;

  let nextAction = "";

  if (session.type === "lesson") {
    const result = findLesson(session.targetId);

    if (result) {
      nextAction = `
        <button
          type="button"
          class="primary-button"
          data-a0-action="open-unit"
          data-unit="${escapeA0(result.unit.id)}"
        >
          Volver a la unidad →
        </button>
      `;
    }
  } else {
    nextAction = `
      <button
        type="button"
        class="primary-button"
        data-a0-action="open-unit"
        data-unit="${escapeA0(session.unitId)}"
      >
        Continuar con la unidad →
      </button>
    `;
  }

  a0Container.innerHTML = `
    ${renderA0Header(
      "¡Actividad superada!",
      "Has demostrado lo que has aprendido."
    )}

    <section class="section-block">
      <div class="welcome">
        <div class="mascot">
          <span>🦅</span>
        </div>

        <h2>¡Gratulacje!</h2>

        <p>
          Has acertado ${data.score} de ${data.total} preguntas.
        </p>

        ${rewardText}

        <p>
          ${session.type === "lesson"
            ? "La lección forma parte de tu progreso académico A0."
            : "Has superado la evaluación de esta unidad."
          }
        </p>

        ${nextAction}

        <button
          type="button"
          class="text-button"
          data-a0-action="dashboard"
        >
          Volver al recorrido A0
        </button>
      </div>
    </section>
  `;
}

// -------------------------------------------------------
// 13. RECUPERACIÓN DE ERRORES DE GUARDADO
// -------------------------------------------------------

function renderA0SaveError(session) {
  a0PendingSession = session;

  a0Container.innerHTML = `
    ${renderA0Header("No se pudo guardar el progreso")}

    <section class="section-block">
      <div class="course-information">
        <h3>Tu resultado está listo, pero falta guardarlo.</h3>

        <p>
          No mostraremos la actividad como completada
          hasta confirmar que el progreso se ha guardado.
        </p>

        <p>
          Puedes volver a intentarlo. El identificador único
          de la actividad evita duplicar las recompensas.
        </p>

        <button
          type="button"
          class="primary-button"
          data-a0-action="retry-save"
        >
          Intentar guardar de nuevo
        </button>

        <button
          type="button"
          class="back-button"
          data-a0-action="dashboard"
        >
          Volver al curso
        </button>
      </div>
    </section>
  `;
}

function retryA0Save() {
  const session = a0PendingSession;

  if (!session) {
    renderA0Dashboard();
    return;
  }

  a0PendingSession = null;

  if (session.type === "lesson") {
    finishA0Lesson(session);
  } else {
    finishA0Evaluation(session);
  }
}

// -------------------------------------------------------
// 14. REGISTRO DE VOCABULARIO
// -------------------------------------------------------

function registerA0Word(button) {
  const wordId = button.dataset.wordId;
  const word = button.dataset.word;

  if (!wordId || !word) return;

  const api = window.CzeAmigoProgress;

  if (!api || typeof api.registerWord !== "function") {
    console.error("No está disponible el registro central de vocabulario.");
    return;
  }

  try {
    const registered = api.registerWord(wordId, word);
    const snapshot = getCentralProgress();

    const exists = Boolean(
      snapshot &&
      Array.isArray(snapshot.learnedWords) &&
      snapshot.learnedWords.some(item => item && item.id === wordId)
    );

    if (registered || exists) {
      button.textContent = "✓ Aprendida";
      button.disabled = true;
    }
  } catch (error) {
    console.error("No se pudo registrar la palabra:", error);
  }
}

// -------------------------------------------------------
// 15. NAVEGACIÓN INTERNA DEL CURSO
// -------------------------------------------------------

a0Container.addEventListener("click", event => {
  const target = event.target;

  if (!(target instanceof Element)) return;

  const button = target.closest("[data-a0-action]");

  if (!button || !a0Container.contains(button)) return;

  const action = button.dataset.a0Action;

  switch (action) {

    case "dashboard":
      a0Session = null;
      a0PendingSession = null;
      renderA0Dashboard();
      break;

    case "open-unit":
      a0Session = null;
      a0PendingSession = null;
      renderA0Unit(button.dataset.unit);
      break;

    case "open-lesson":
      a0Session = null;
      a0PendingSession = null;
      renderA0Lesson(button.dataset.lesson);
      break;

    case "start-lesson":
      a0PendingSession = null;
      startA0Lesson(button.dataset.lesson);
      break;

    case "start-evaluation":
      a0PendingSession = null;
      startA0Evaluation(button.dataset.unit);
      break;

    case "answer":
      answerA0Question(Number(button.dataset.answer));
      break;

    case "next-question":
      nextA0Question();
      break;

    case "cancel-session":
      a0Session = null;

      if (a0State.currentUnit) {
        renderA0Unit(a0State.currentUnit);
      } else {
        renderA0Dashboard();
      }
      break;

    case "retry-session":
      a0PendingSession = null;

      if (button.dataset.type === "lesson") {
        startA0Lesson(button.dataset.target);
      } else if (button.dataset.type === "evaluation") {
        startA0Evaluation(button.dataset.unit);
      }
      break;

    case "retry-save":
      retryA0Save();
      break;

    case "register-word":
      registerA0Word(button);
      break;
  }
});

// -------------------------------------------------------
// 16. SINCRONIZACIÓN CON EL MOTOR CENTRAL
// -------------------------------------------------------

function synchronizeA0Progress() {
  const snapshot = getCentralProgress();

  if (
    !snapshot ||
    !Array.isArray(snapshot.completedLessons)
  ) {
    return;
  }

  let changed = false;

  snapshot.completedLessons.forEach(id => {
    // Solo importar identificadores que pertenecen
    // realmente a una de las lecciones de A0.
    if (
      typeof id === "string" &&
      findLesson(id) &&
      !a0State.completedLessons.includes(id)
    ) {
      a0State.completedLessons.push(id);
      changed = true;
    }
  });

  if (changed) {
    saveA0State();
  }
}

// -------------------------------------------------------
// 17. INICIALIZACIÓN
// -------------------------------------------------------

synchronizeA0Progress();

renderA0Dashboard();

console.log(
  "Cześć Amigo A0 iniciado:",
  getTotalA0Lessons(),
  "lecciones disponibles."
);

})();
