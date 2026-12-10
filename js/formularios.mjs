import { crearEnlaceWhatsApp } from "./utilidades.mjs";

export function configurarFormularioNovedades() {
  const form = document.getElementById("newsletter-form");
  const feedback = document.getElementById("newsletter-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = document.getElementById("newsletter-email");
    if (!emailInput.checkValidity()) {
      feedback.textContent = "Por favor ingresá un correo electrónico válido.";
      feedback.classList.add("form-feedback-error");
      return;
    }
    feedback.textContent = "¡Gracias por sumarte! Vas a recibir novedades muy pronto.";
    feedback.classList.remove("form-feedback-error");
    form.reset();
  });
}

export function configurarFormularioContacto() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      feedback.textContent = "Por favor completá todos los campos.";
      feedback.classList.add("form-feedback-error");
      return;
    }

    window.open(crearEnlaceWhatsApp(`Hola! Soy ${name} (${email}).\n${message}`), "_blank", "noopener");
    feedback.textContent = "¡Gracias! Te redirigimos a WhatsApp para continuar la conversación.";
    feedback.classList.remove("form-feedback-error");
    form.reset();
  });
}
