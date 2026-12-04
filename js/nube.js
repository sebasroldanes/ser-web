/* ==========================================================
   SER — Conexión con la nube (Firebase)
   Inicio de sesión (Google o correo) y guardado del tablero.
   Si FIREBASE_CONFIG está vacío en js/config.js, la página
   funciona como antes: todo se guarda solo en el dispositivo.
   ========================================================== */

window.SERNube = (function () {
  if (typeof FIREBASE_CONFIG === 'undefined' || !FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) return null;

  const VERSION = '10.12.2';
  const base = `https://www.gstatic.com/firebasejs/${VERSION}/`;

  const listo = Promise.all([
    import(`${base}firebase-app.js`),
    import(`${base}firebase-auth.js`),
    import(`${base}firebase-firestore.js`),
  ]).then(([app, A, F]) => {
    const aplicacion = app.initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(aplicacion);
    auth.languageCode = 'es';
    return { auth, A, db: F.getFirestore(aplicacion), F };
  });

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
    async todosLosTableros() {
      const { db, F } = await listo;
      const s = await F.getDocs(F.collection(db, 'tableros'));
      return s.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
  };
})();
