/* ==========================================================
   SER — Conexión con la nube (Firebase)
   Inicio de sesión (Google o correo), guardado del tablero y
   análisis de fotos de comida con inteligencia artificial.
   Si FIREBASE_CONFIG está vacío en js/config.js, la página
   funciona como antes: todo se guarda solo en el dispositivo.
   ========================================================== */

window.SERNube = (function () {
  if (typeof FIREBASE_CONFIG === 'undefined' || !FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) return null;

  const VERSION = '13.4.0';
  const base = `https://www.gstatic.com/firebasejs/${VERSION}/`;

  const listo = Promise.all([
    import(`${base}firebase-app.js`),
    import(`${base}firebase-auth.js`),
    import(`${base}firebase-firestore.js`),
  ]).then(([app, A, F]) => {
    const aplicacion = app.initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(aplicacion);
    auth.languageCode = 'es';
    return { aplicacion, auth, A, db: F.getFirestore(aplicacion), F };
  });

  /* Inteligencia artificial (se carga solo cuando alguien escanea un plato) */
  let ia = null;
  function cargarIA() {
    if (ia) return ia;
    ia = listo.then(async ({ aplicacion }) => {
      if (typeof RECAPTCHA_SITE_KEY !== 'undefined' && RECAPTCHA_SITE_KEY) {
        const AC = await import(`${base}firebase-app-check.js`);
        AC.initializeAppCheck(aplicacion, {
          provider: (typeof RECAPTCHA_TIPO !== 'undefined' && RECAPTCHA_TIPO === 'v3')
            ? new AC.ReCaptchaV3Provider(RECAPTCHA_SITE_KEY)
            : new AC.ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY),
          isTokenAutoRefreshEnabled: true,
        });
      }
      const AI = await import(`${base}firebase-ai.js`);
      const motor = AI.getAI(aplicacion, { backend: new AI.GoogleAIBackend() });
      return AI.getGenerativeModel(motor, {
        model: (typeof MODELO_IA !== 'undefined' && MODELO_IA) || 'gemini-3.8-flash',
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      });
    });
    ia.catch(() => { ia = null; });
    return ia;
  }

  const INSTRUCCIONES_PLATO = `Eres el asistente de nutrición de SER, una asesoría fitness en Colombia.
Analiza la foto de una comida. Identifica cada alimento visible y estima su porción en gramos,
usando como referencia el tamaño del plato, los cubiertos y las manos si aparecen.
Ten en cuenta comidas típicas de Colombia (arepa, arroz, fríjoles, plátano, papa, yuca, huevo, carne, pollo, aguacate, etc.)
y los aceites o salsas que se ven, porque suelen olvidarse.
Para cada alimento calcula calorías (kcal), proteína, carbohidratos y grasas en gramos.
Responde SOLO con JSON con esta forma exacta:
{"es_comida": true, "descripcion": "frase corta en español", "confianza": "alta" | "media" | "baja",
 "alimentos": [{"nombre": "en español", "gramos": 0, "kcal": 0, "proteina": 0, "carbohidratos": 0, "grasas": 0}],
 "consejo": "una frase corta, positiva y práctica en español"}
Si la foto no muestra comida, responde {"es_comida": false, "alimentos": []}.
Usa números enteros. No inventes alimentos que no se ven.`;

  /* Mensajes de error en español */
  const ERRORES = {
    'auth/invalid-email': 'El correo no es válido.',
    'auth/missing-password': 'Escribe tu contraseña.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Toca «Entrar».',
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
    'auth/user-not-found': 'No hay una cuenta con ese correo.',
    'auth/wrong-password': 'La contraseña no es correcta.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.',
    'auth/network-request-failed': 'No hay conexión a internet. Inténtalo de nuevo.',
    'auth/unauthorized-domain': 'Este sitio todavía no está autorizado en Firebase.',
    'permission-denied': 'No tienes permiso para ver esta información.',
  };
  const traducir = (e) => ERRORES[e && e.code] || 'Algo salió mal. Inténtalo de nuevo.';

  return {
    listo,
    traducir,
    alCambiarUsuario(cb) { listo.then(({ auth, A }) => A.onAuthStateChanged(auth, cb)); },
    async entrarConGoogle() { const { auth, A } = await listo; return A.signInWithPopup(auth, new A.GoogleAuthProvider()); },
    async entrarConCorreo(correo, clave) { const { auth, A } = await listo; return A.signInWithEmailAndPassword(auth, correo, clave); },
    async crearCuenta(correo, clave) { const { auth, A } = await listo; return A.createUserWithEmailAndPassword(auth, correo, clave); },
    async recuperarClave(correo) { const { auth, A } = await listo; return A.sendPasswordResetEmail(auth, correo); },
    async salir() { const { auth, A } = await listo; return A.signOut(auth); },

    async leerTablero(uid) {
      const { db, F } = await listo;
      const s = await F.getDoc(F.doc(db, 'tableros', uid));
      return s.exists() ? s.data() : null;
    },
    async guardarTablero(usuario, datos) {
      const { db, F } = await listo;
      const limpio = JSON.parse(JSON.stringify(datos)); // Firestore no acepta valores indefinidos
      return F.setDoc(F.doc(db, 'tableros', usuario.uid), {
        ...limpio,
        email: usuario.email || '',
        actualizado: F.serverTimestamp(),
      });
    },
    /* Analiza la foto de un plato. imagen = { data: base64, mimeType }. nota = texto opcional del cliente. */
    async analizarPlato(imagen, nota) {
      const modelo = await cargarIA();
      const partes = [INSTRUCCIONES_PLATO];
      if (nota) partes.push(`Nota del cliente sobre el plato: ${nota}`);
      partes.push({ inlineData: { data: imagen.data, mimeType: imagen.mimeType } });
      const r = await modelo.generateContent(partes);
      const texto = r.response.text().replace(/^```(?:json)?|```$/g, '').trim();
      return JSON.parse(texto);
    },
    async todosLosTableros() {
      const { db, F } = await listo;
      const s = await F.getDocs(F.collection(db, 'tableros'));
      return s.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
  };
})();
