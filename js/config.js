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

/* ---------- Cuentas en la nube (Firebase) ----------
   Pega aquí la configuración de tu proyecto de Firebase
   (Configuración del proyecto → Tus apps → Web → firebaseConfig).
   Estos datos son públicos por diseño: la seguridad la dan las
   reglas de Firestore (archivo firestore.rules).
   Mientras esté en null, el tablero guarda todo solo en el dispositivo. */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAg0dGqzVpLr2C4Fi_1kMBEqc_gG-y5YCA',
  authDomain: 'ser-web-6aa37.firebaseapp.com',
  projectId: 'ser-web-6aa37',
  storageBucket: 'ser-web-6aa37.firebasestorage.app',
  messagingSenderId: '313972680879',
  appId: '1:313972680879:web:0c1af2bcb785d222880c5a',
};

/* Modelo de inteligencia artificial para analizar fotos de comida */
const MODELO_IA = 'gemini-3.8-flash';

/* Clave de reCAPTCHA Enterprise para App Check (protege la cuota de la IA).
   Se llena cuando se active App Check en Firebase. */
const RECAPTCHA_SITE_KEY = '';
/* 'enterprise' (reCAPTCHA Enterprise) o 'v3' (reCAPTCHA v3), según lo que se registró en App Check. */
const RECAPTCHA_TIPO = 'enterprise';

/* El correo del coach NO va aquí: está solo en las reglas de Firestore (privadas). */
