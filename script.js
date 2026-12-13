
// =====================================
// CZEŚĆ AMIGO - SISTEMA DE NAVEGACIÓN
// =====================================

const screens = document.querySelectorAll("[data-screen]");
const navigationLinks = document.querySelectorAll("[data-view]");

// Mostrar un módulo
function showScreen(screenName, updateHistory = true) {

  const targetScreen = document.querySelector(
    `[data-screen="${screenName}"]`
  );

  if (!targetScreen) return;

  // Ocultar todas las pantallas
  screens.forEach((screen) => {
    screen.hidden = true;
  });

  // Mostrar la pantalla seleccionada
  targetScreen.hidden = false;

  // Actualizar enlaces activos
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

  // Guardar navegación en el historial
  if (updateHistory) {
    if (window.location.hash !== `#${screenName}`) {
      history.pushState(
        { screen: screenName },
        "",
        `#${screenName}`
      );
    }
  }

  // Volver arriba
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}

// =====================================
// CLICS DE NAVEGACIÓN
// =====================================

navigationLinks.forEach((link) => {

  link.addEventListener("click", (event) => {

    event.preventDefault();

    showScreen(link.dataset.view);

  });

});

// =====================================
// GESTO Y BOTÓN DE RETROCESO
// =====================================

window.addEventListener("popstate", () => {

  const previousScreen = window.location.hash.replace("#", "");

  if (document.querySelector(`[data-screen="${previousScreen}"]`)) {
    showScreen(previousScreen, false);
  } else {
    showScreen("inicio", false);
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
  showScreen(initialScreen, false);
} else {
  showScreen("inicio", false);
  history.replaceState(
    { screen: "inicio" },
    "",
    "#inicio"
  );
}
