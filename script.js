// ===== 1. Menú móvil =====
const menuBtn = document.querySelector(".menu-btn");
const menu = document.querySelector(".menu");

menuBtn.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  menuBtn.setAttribute("aria-expanded", abierto);
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => menu.classList.remove("abierto"))
);

// ===== 2. Los botones "Elegir" de los planes preseleccionan el plan en el formulario =====
const selectPlan = document.getElementById("plan");
document.querySelectorAll("[data-plan]").forEach((boton) => {
  boton.addEventListener("click", () => {
    selectPlan.value = boton.dataset.plan;
  });
});

// ===== 3. La fecha mínima de reserva es mañana =====
const inputFecha = document.getElementById("fecha");
const manana = new Date();
manana.setDate(manana.getDate() + 1);
inputFecha.min = manana.toISOString().split("T")[0];

// ===== 4. Validación del formulario =====
const form = document.getElementById("form-reserva");
const mensajeExito = form.querySelector(".mensaje-exito");

// Devuelve el mensaje de error de un campo, o "" si está bien
function validarCampo(campo) {
  if (campo.validity.valueMissing) return "Este campo es obligatorio.";
  if (campo.validity.typeMismatch) return "Revisa el formato del correo.";
  if (campo.validity.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (campo.validity.rangeUnderflow) return "Elige una fecha a partir de mañana.";
  return "";
}

function mostrarError(campo) {
  const contenedor = campo.closest(".campo");
  const mensaje = validarCampo(campo);
  contenedor.classList.toggle("invalido", mensaje !== "");
  contenedor.querySelector(".error").textContent = mensaje;
  return mensaje === "";
}

// Valida cada campo mientras la persona escribe
form.querySelectorAll("[required]").forEach((campo) => {
  campo.addEventListener("blur", () => mostrarError(campo));
  campo.addEventListener("input", () => {
    if (campo.closest(".campo").classList.contains("invalido")) mostrarError(campo);
  });
});

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const campos = [...form.querySelectorAll("[required]")];
  const todoBien = campos.map(mostrarError).every(Boolean);

  if (!todoBien) {
    form.querySelector(".invalido input, .invalido select")?.focus();
    return;
  }

  // Es un sitio de demostración: no se envía nada a ningún servidor.
  const datos = new FormData(form);
  mensajeExito.textContent =
    `¡Gracias, ${datos.get("nombre")}! Reservamos el plan ${datos.get("plan")} ` +
    `para el ${new Date(datos.get("fecha") + "T12:00").toLocaleDateString("es-CL")}. ` +
    `(Sitio de demostración: no se envió ningún dato.)`;
  mensajeExito.hidden = false;
  form.reset();
});
