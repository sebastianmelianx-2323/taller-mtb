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

// ===== 5. Conexión con la API de reservas (proyecto reservas-api) =====
// La URL se define en el atributo data-api del formulario. Si está vacío, el sitio
// funciona en modo demostración. En local también se puede probar con ?api=http://localhost:8000
const parametroApi = new URLSearchParams(location.search).get("api");
const esLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
const API_URL = ((esLocal && parametroApi) || form.dataset.api || "").replace(/\/$/, "");

// El plan gratuito de Render "duerme" el servidor tras 15 minutos sin uso y tarda
// cerca de un minuto en despertar. Se le avisa apenas alguien abre la página.
if (API_URL) fetch(`${API_URL}/health`).catch(() => {});

const CODIGOS_PLAN = { "Básica": "basica", "Completa": "completa", "Pro Enduro": "pro-enduro" };
const mensajeError = form.querySelector(".mensaje-error");
const textoCupos = form.querySelector(".cupos");
const botonEnviar = form.querySelector('button[type="submit"]');

// Muestra los cupos libres del día elegido
inputFecha.addEventListener("change", async () => {
  textoCupos.textContent = "";
  textoCupos.classList.remove("sin-cupos");
  if (!API_URL || !inputFecha.value) return;
  try {
    const resp = await fetch(`${API_URL}/api/disponibilidad?desde=${inputFecha.value}&dias=1`);
    const [dia] = await resp.json();
    if (!dia.abierto) textoCupos.textContent = "Ese día el taller está cerrado.";
    else if (dia.cupos_libres === 0) textoCupos.textContent = "No quedan cupos ese día.";
    else textoCupos.textContent = `Quedan ${dia.cupos_libres} cupo(s) ese día.`;
    textoCupos.classList.toggle("sin-cupos", !dia.abierto || dia.cupos_libres === 0);
  } catch {
    // Si la API no responde, simplemente no se muestran los cupos
  }
});

async function enviarAApi(datos) {
  const resp = await fetch(`${API_URL}/api/reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: datos.get("nombre"),
      correo: datos.get("correo"),
      plan: CODIGOS_PLAN[datos.get("plan")],
      fecha: datos.get("fecha"),
      detalle: datos.get("detalle") || null,
    }),
  });
  const cuerpo = await resp.json();
  if (!resp.ok) {
    // FastAPI devuelve un texto (reglas de negocio) o una lista (validación de campos)
    const detalle = Array.isArray(cuerpo.detail) ? "Revisa los datos del formulario." : cuerpo.detail;
    throw new Error(detalle || "No pudimos registrar la reserva.");
  }
  return cuerpo;
}

const fechaLegible = (iso) => new Date(iso + "T12:00").toLocaleDateString("es-CL");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeExito.hidden = true;
  mensajeError.hidden = true;

  const campos = [...form.querySelectorAll("[required]")];
  const todoBien = campos.map(mostrarError).every(Boolean);

  if (!todoBien) {
    form.querySelector(".invalido input, .invalido select")?.focus();
    return;
  }

  const datos = new FormData(form);

  if (!API_URL) {
    // Modo demostración: no se envía nada a ningún servidor.
    mensajeExito.textContent =
      `¡Gracias, ${datos.get("nombre")}! Reservamos el plan ${datos.get("plan")} ` +
      `para el ${fechaLegible(datos.get("fecha"))}. ` +
      `(Sitio de demostración: no se envió ningún dato.)`;
    mensajeExito.hidden = false;
    form.reset();
    return;
  }

  botonEnviar.disabled = true;
  botonEnviar.textContent = "Enviando…";
  // Si tarda, probablemente el servidor gratuito está despertando
  const avisoLento = setTimeout(() => {
    botonEnviar.textContent = "Despertando el servidor… (puede tardar hasta 1 minuto)";
  }, 4000);
  try {
    const reserva = await enviarAApi(datos);
    mensajeExito.textContent =
      `¡Listo, ${reserva.nombre}! Tu reserva ${reserva.codigo} (plan ${reserva.plan}) ` +
      `para el ${fechaLegible(reserva.fecha)} quedó registrada. Guarda el código para consultar su estado.`;
    mensajeExito.hidden = false;
    form.reset();
    textoCupos.textContent = "";
  } catch (error) {
    mensajeError.textContent =
      error instanceof TypeError
        ? "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos."
        : error.message;
    mensajeError.hidden = false;
  } finally {
    clearTimeout(avisoLento);
    botonEnviar.disabled = false;
    botonEnviar.textContent = "Enviar reserva";
  }
});
