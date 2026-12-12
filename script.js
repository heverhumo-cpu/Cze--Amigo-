
const levelCards = document.querySelectorAll(".level-card");
const startButton = document.querySelector(".primary-button");

let selectedLevel = "A0";

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    selectedLevel = card.textContent.trim();

    levelCards.forEach((item) => {
      item.classList.remove("selected");
    });

    card.classList.add("selected");

    startButton.textContent = `Comenzar nivel ${selectedLevel}`;
  });
});

startButton.addEventListener("click", () => {
  alert(`¡Bienvenido a Cześć Amigo! Tu nivel seleccionado es ${selectedLevel}.`);
});
