
// =====================================
// CZEŚĆ AMIGO - SISTEMA DE NAVEGACIÓN
// =====================================

const screens = document.querySelectorAll("[data-screen]");
const navigationLinks = document.querySelectorAll("[data-view]");

// Mostrar un módulo
function showScreen(screenName) {

  const targetScreen = document.querySelector(
    `[data-screen="${screenName}"]`
  );

  if (!targetScreen) {
    return;
  }

  // Ocultar todos los módulos
  screens.forEach((screen) => {
    screen.hidden = true;
  });

  // Mostrar el módulo seleccionado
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

  // Actualizar dirección sin recargar
  history.replaceState(null, "", `#${screenName}`);

  // Volver al inicio de la pantalla
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// Eventos de navegación
navigationLinks.forEach((link) => {

  link.addEventListener("click", (event) => {

    event.preventDefault();

    const screenName = link.dataset.view;

    showScreen(screenName);

  });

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
  showScreen("inicio");
}
