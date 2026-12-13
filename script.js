
// =====================================
// CZEŚĆ AMIGO - NAVEGACIÓN
// =====================================

const screens = document.querySelectorAll("[data-screen]");
const navigationLinks = document.querySelectorAll("[data-view]");

// Mostrar módulo
function showScreen(screenName) {

  const targetScreen = document.querySelector(
    `[data-screen="${screenName}"]`
  );

  if (!targetScreen) return;

  // Ocultar todos los módulos
  screens.forEach((screen) => {
    screen.hidden = true;
  });

  // Mostrar módulo seleccionado
  targetScreen.hidden = false;

  // Actualizar navegación activa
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

  // Volver arriba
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
// INICIAR APLICACIÓN
// =====================================

const initialScreen = window.location.hash.replace("#", "");

if (document.querySelector(`[data-screen="${initialScreen}"]`)) {
  showScreen(initialScreen);
} else {
  history.replaceState(null, "", "#inicio");
  showScreen("inicio");
}
