/* ==========================================================
   SER — Puedes ser lo que sueñas ser
   Interactividad de la página
   ========================================================== */

/* El número de WhatsApp se cambia en js/config.js */

/* ---------- 1. Enlaces de WhatsApp ----------
   Todo enlace con el atributo data-whatsapp abre el chat.
   Si el enlace trae data-plan, el mensaje incluye el plan elegido. */
function configurarWhatsApp() {
  document.querySelectorAll('[data-whatsapp]').forEach((enlace) => {
    const plan = enlace.dataset.plan;
    const mensaje = plan ? `Hola, Sebas. Quiero el plan ${plan}.` : MENSAJE_WHATSAPP;
    enlace.href = enlaceWhatsApp(mensaje);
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
    pintarIMC(datos.peso, datos.estatura, datos.edad);
  }

  /* IMC con la clasificación de la OMS para adultos */
  function pintarIMC(peso, estatura, edad) {
    const m = estatura / 100;
    const imc = peso / (m * m);
    const fmt = (n) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const minimo = Math.round(18.5 * m * m);
    const maximo = Math.round(24.9 * m * m);
    let categoria, clase;
    if (imc < 18.5) { categoria = 'Bajo peso'; clase = 'bajo'; }
    else if (imc < 25) { categoria = 'Peso saludable'; clase = 'normal'; }
    else if (imc < 30) { categoria = 'Sobrepeso'; clase = 'sobre'; }
    else if (imc < 35) { categoria = 'Obesidad grado I'; clase = 'obes'; }
    else if (imc < 40) { categoria = 'Obesidad grado II'; clase = 'obes'; }
    else { categoria = 'Obesidad grado III'; clase = 'obes'; }

    escribir('imc-valor', fmt(imc));
    const etiqueta = document.getElementById('imc-categoria');
    const texto = document.getElementById('imc-texto');
    if (edad < 18) {
      etiqueta.textContent = 'Menor de 18 años';
      etiqueta.className = 'imc__categoria';
      texto.textContent = 'En menores de 18 años la OMS evalúa el IMC con tablas por edad y sexo, así que esta clasificación de adultos no aplica.';
    } else {
      etiqueta.textContent = categoria;
      etiqueta.className = 'imc__categoria imc__categoria--' + clase;
      texto.textContent = `Para tu estatura, el rango de peso saludable según la OMS va de ${minimo} a ${maximo} kg.`;
    }
    /* Escala visual de 15 a 40 */
    const pos = Math.min(Math.max((imc - 15) / 25, 0), 1) * 100;
    document.getElementById('imc-marca').style.left = pos + '%';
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
