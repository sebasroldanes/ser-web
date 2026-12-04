# SER — Puedes ser lo que sueñas ser

Página web de las asesorías fitness online de **Sebastián Roldán Espinosa**: profesional en Deporte y competidor de fisiculturismo.

## Estructura

```
index.html        → contenido de la página
css/styles.css    → colores, letras y diseño (los colores de marca están arriba, en :root)
tablero.html      → Mi tablero SER: racha, puntos, niveles, insignias y premios
css/tablero.css   → estilos del tablero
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
