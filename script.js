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
