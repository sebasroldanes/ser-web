/* ==========================================================
   SER — Puedes ser lo que sueñas ser
   Interactividad de la página
   ========================================================== */

/* ---------- CONFIGURACIÓN ----------
   Cambia aquí tu número de WhatsApp (código de país + número, sin + ni espacios).
   Ejemplo para Colombia: '573001234567' */
const WHATSAPP = 'TU-NUMERO';
const MENSAJE_WHATSAPP = 'Hola Sebas, quiero información sobre la asesoría SER';

/* ---------- 1. Enlaces de WhatsApp ----------
   Todo enlace con el atributo data-whatsapp abre el chat.
   Si el enlace trae data-plan, el mensaje incluye el plan elegido. */
function configurarWhatsApp() {
  document.querySelectorAll('[data-whatsapp]').forEach((enlace) => {
    const plan = enlace.dataset.plan;
    const mensaje = plan ? `Hola Sebas, quiero el plan ${plan}` : MENSAJE_WHATSAPP;
    enlace.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
  });
}

/* ---------- 2. Comparador antes / después ---------- */
function configurarComparador() {
  const rango = document.getElementById('comparador-rango');
  const antes = document.getElementById('comparador-antes');
  const linea = document.getElementById('comparador-linea');
  if (!rango || !antes || !linea) return;

  const actualizar = () => {
    const valor = Number(rango.value);
    antes.style.clipPath = `inset(0 ${100 - valor}% 0 0)`;
    linea.style.left = `${valor}%`;
  };
  rango.addEventListener('input', actualizar);
  actualizar();
}

/* ---------- 3. Calculadora de calorías y macros ----------
   Fórmula Mifflin-St Jeor:
   hombre: 10 × peso + 6,25 × estatura − 5 × edad + 5
   mujer:  10 × peso + 6,25 × estatura − 5 × edad − 161 */
const OBJETIVOS = {
  perder:   { factor: 0.8, proteinaPorKg: 2.2 },
  mantener: { factor: 1.0, proteinaPorKg: 2.0 },
  ganar:    { factor: 1.1, proteinaPorKg: 2.0 },
};
const GRASA_POR_KG = 0.9;

function calcularMacros({ sexo, peso, estatura, edad, actividad, objetivo }) {
  const basal = 10 * peso + 6.25 * estatura - 5 * edad + (sexo === 'hombre' ? 5 : -161);
  const { factor, proteinaPorKg } = OBJETIVOS[objetivo];
  const calorias = Math.round((basal * actividad * factor) / 10) * 10;
  const proteina = Math.round(peso * proteinaPorKg);
  const grasas = Math.round(peso * GRASA_POR_KG);
  const carbohidratos = Math.max(0, Math.round((calorias - proteina * 4 - grasas * 9) / 4));
  return { calorias, proteina, carbohidratos, grasas };
}

function configurarCalculadora() {
  const formulario = document.getElementById('calculadora');
  if (!formulario) return;

  const eleccion = { sexo: 'hombre', objetivo: 'perder' };

  // Botones de opción (sexo y objetivo)
  formulario.querySelectorAll('.opcion').forEach((boton) => {
    boton.addEventListener('click', () => {
      const grupo = boton.dataset.grupo;
      eleccion[grupo] = boton.dataset.valor;
      formulario.querySelectorAll(`.opcion[data-grupo="${grupo}"]`).forEach((b) => {
        b.setAttribute('aria-pressed', String(b === boton));
      });
      actualizar();
    });
  });

  const leer = (id) => parseFloat(document.getElementById(id).value);
  const escribir = (id, valor) => { document.getElementById(id).textContent = valor; };

  function actualizar() {
    const datos = {
      ...eleccion,
      peso: leer('calc-peso'),
      estatura: leer('calc-estatura'),
      edad: leer('calc-edad'),
      actividad: leer('calc-actividad'),
    };
    const valido =
      datos.peso > 30 && datos.peso < 300 &&
      datos.estatura > 120 && datos.estatura < 230 &&
      datos.edad > 13 && datos.edad < 90;

    document.getElementById('calc-resultado').hidden = !valido;
    document.getElementById('calc-aviso').hidden = valido;
    if (!valido) return;

    const r = calcularMacros(datos);
    escribir('res-calorias', r.calorias.toLocaleString('es-CO'));
    escribir('res-proteina', r.proteina);
    escribir('res-carbohidratos', r.carbohidratos);
    escribir('res-grasas', r.grasas);
  }

  formulario.addEventListener('input', actualizar);
  formulario.addEventListener('submit', (e) => e.preventDefault());
}

/* ---------- 4. Año automático en el pie de página ---------- */
function ponerAnio() {
  const anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', () => {
  configurarWhatsApp();
  configurarComparador();
  configurarCalculadora();
  ponerAnio();
});
