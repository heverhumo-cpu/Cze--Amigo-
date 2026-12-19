/* Cześć Amigo · Declaración de edad mínima */
(() => {
  "use strict";
  const KEY = "ca-age-16-v1";
  const gate = document.getElementById("age-gate");
  if (!gate) return;
  const yes = document.getElementById("age-gate-yes");
  const no = document.getElementById("age-gate-no");
  const message = document.getElementById("age-gate-message");
  let accepted = false;
  try { accepted = localStorage.getItem(KEY) === "accepted"; } catch (_) {}
  if (accepted) {
    document.documentElement.classList.remove("age-gate-pending");
    gate.hidden = true;
    return;
  }
  gate.hidden = false;
  document.body.classList.add("age-gate-open");
  yes?.addEventListener("click", () => {
    try { localStorage.setItem(KEY, "accepted"); } catch (_) { /* La aceptación vale solo durante esta sesión. */ }
    gate.hidden = true;
    window.dispatchEvent(new CustomEvent("ca:age-confirmed"));
    document.body.classList.remove("age-gate-open");
    document.documentElement.classList.remove("age-gate-pending");
  });
  no?.addEventListener("click", () => {
    if (message) message.textContent = "Lo sentimos. No puedes utilizar Cześć Amigo si tienes menos de 16 años. Puedes cerrar esta página.";
    yes.disabled = true;
    no.disabled = true;
    gate.classList.add("age-gate-denied");
  });
})();
