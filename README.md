# SER — Puedes ser lo que sueñas ser

Página web de las asesorías fitness online de **Sebastián Roldán Espinosa**: profesional en Deporte y competidor de fisiculturismo.

## Estructura

```
index.html        → contenido de la página
css/styles.css    → colores, letras y diseño (los colores de marca están arriba, en :root)
coach.html        → panel privado del coach (progreso de todos los clientes)
tablero.html      → Mi tablero SER: racha, puntos, niveles, insignias y premios
css/tablero.css   → estilos del tablero
js/reglas.js      → reglas del juego compartidas: puntos, niveles, insignias y premios
js/nube.js        → cuentas en la nube con Firebase (inicio de sesión y guardado)
js/coach.js       → lógica del panel del coach
firestore.rules   → reglas de seguridad para pegar en Firebase
js/config.js      → número de WhatsApp (se cambia aquí)
js/main.js        → WhatsApp, calculadora de macros y comparador antes/después
js/valoracion.js  → formulario de valoración gratuita (reglas del plan sugerido arriba del archivo)
js/tablero.js     → reglas del juego: puntos, niveles, insignias y premios (arriba del archivo)
img/              → fotos y favicon
```

## Cambios rápidos

- **Número de WhatsApp:** abre `js/config.js` y cambia `const WHATSAPP = 'TU-NUMERO';` por tu número con código de país, sin `+` ni espacios. Ejemplo: `'573001234567'`. Todos los botones de WhatsApp se actualizan solos.
- **Precios:** busca `plan__precio` en `index.html`.
- **Logo o texto SER:** en `js/config.js`, `SER_COMO_LOGO = true` muestra el logo en lugar de la palabra SER; `false` vuelve al texto.
- **Reglas del tablero:** puntos, niveles, insignias y premios están al inicio de `js/tablero.js`.
- **Colores:** cambia las variables `--rojo` y `--negro` al inicio de `css/styles.css`.

## Ver la página en tu computador

Abre `index.html` con doble clic en cualquier navegador. No necesita instalar nada.

## Publicación

Se publica gratis con **GitHub Pages**: Settings → Pages → Branch `main` / carpeta `/ (root)` → Save.

## Cuentas en la nube (Firebase)

1. En console.firebase.google.com crea un proyecto y registra una app web.
2. Authentication → Método de acceso: activa **Google** y **Correo/contraseña**.
3. Authentication → Configuración → Dominios autorizados: agrega `sebasroldanes.github.io`.
4. Firestore Database → Crear base de datos (modo producción).
5. Firestore → Reglas: pega `firestore.rules` con el correo del coach y publica.
6. Pega el `firebaseConfig` en `FIREBASE_CONFIG` (js/config.js). El correo del coach va solo en las reglas de Firestore.

## Escáner de platos (IA)

En **Mi tablero**, el panel «Escanear mi plato» estima calorías y macros a partir de una foto usando Firebase AI Logic (Gemini Developer API, plan gratuito). La foto no se guarda; solo se guarda la comida confirmada dentro del día (`dias[fecha].comidas`).

Para activarlo: Firebase Console → AI Logic → Gemini Developer API. Opcional: App Check con reCAPTCHA Enterprise y su clave en `RECAPTCHA_SITE_KEY` (js/config.js).
