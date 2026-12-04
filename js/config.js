/* ==========================================================
   SER — Configuración compartida por todas las páginas
   ========================================================== */

/* Tu número de WhatsApp: código de país + número, sin + ni espacios.
   Ejemplo para Colombia: '573001234567' */
const WHATSAPP = 'TU-NUMERO';

/* Mensaje por defecto al abrir el chat */
const MENSAJE_WHATSAPP = 'Hola, Sebas. Quiero información sobre la asesoría SER.';

/* Arma el enlace de WhatsApp con un mensaje */
function enlaceWhatsApp(mensaje) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje || MENSAJE_WHATSAPP)}`;
}

/* Mostrar el logo en lugar de la palabra SER en toda la página.
   true = logo · false = la palabra en texto (letra Montserrat) */
const SER_COMO_LOGO = true;
if (SER_COMO_LOGO) document.documentElement.classList.add('ser-logo');
