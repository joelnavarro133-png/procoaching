// nativo.js · Ajustes que solo se activan dentro de la app Android (Capacitor).
// En el navegador no hace nada.
(function () {
  const Cap = window.Capacitor;
  if (!Cap || typeof Cap.isNativePlatform !== 'function' || !Cap.isNativePlatform()) return;
  const P = Cap.Plugins || {};
  document.documentElement.classList.add('app-android');

  // --- Enlaces externos (WhatsApp, correo, teléfono): se abren en la app que corresponde ---
  const abrirOriginal = window.open;
  window.open = function (url) {
    const u = String(url || '');
    if (/^(https?:|whatsapp:|mailto:|tel:)/i.test(u) && u.indexOf(location.origin) !== 0) {
      window.location.href = u;   // Capacitor lo envía al sistema (WhatsApp, navegador, etc.)
      return null;
    }
    return abrirOriginal.apply(window, arguments);
  };

  // --- Reporte PDF: guardar en el teléfono y abrir el menú «Compartir» de Android ---
  function blobABase64(blob) {
    return new Promise((ok, mal) => {
      const lector = new FileReader();
      lector.onload = () => ok(String(lector.result).split(',')[1] || '');
      lector.onerror = () => mal(lector.error);
      lector.readAsDataURL(blob);
    });
  }

  async function compartirReporte(idAlumno, texto) {
    const r = (typeof reportesGenerados !== 'undefined') ? reportesGenerados[idAlumno] : null;
    if (!r) return;
    if (!P.Filesystem || !P.Share) { avisar('Esta versión de la app no puede compartir archivos. Actualiza la app.', 'atencion'); return; }
    try {
      const datos = await blobABase64(r.blob);
      const archivo = await P.Filesystem.writeFile({ path: r.nombre, data: datos, directory: 'CACHE' });
      await P.Share.share({ title: r.nombre, text: texto || '', files: [archivo.uri], dialogTitle: 'Enviar reporte PDF' });
    } catch (e) {
      const msg = String((e && e.message) || e || '');
      if (/cancel/i.test(msg)) return;   // el usuario cerró el menú
      avisar('No se pudo compartir el PDF: ' + msg, 'error');
    }
  }

  // Reemplaza las versiones web (descarga del navegador) por las nativas
  window.descargarReporte = function (idAlumno) { compartirReporte(idAlumno, ''); };
  window.enviarReportePorWhatsApp = function (idAlumno, paraCoach) {
    const a = (typeof alumnoPorId === 'function' ? alumnoPorId(idAlumno) : null) || {};
    const yo = (typeof estadoGlobal !== 'undefined' && estadoGlobal.user) || {};
    const coach = (typeof estadoGlobal !== 'undefined' && estadoGlobal.coachInfo) || {};
    const texto = paraCoach
      ? 'Hola ' + (typeof primerNombreDe === 'function' ? primerNombreDe(a.nombre) : '') + ', te comparto tu reporte de progreso de PRO COACHING.'
      : 'Hola ' + (coach.nombre || 'coach') + ', soy ' + (yo.nombre || '') + '. Te envío mi reporte de progreso.';
    compartirReporte(idAlumno, texto);
  };

  // --- Cronómetro: notificación con sonido y vibración a la hora exacta (aun con pantalla bloqueada) ---
  const LN = P.LocalNotifications, HP = P.Haptics;
  const ID_DESCANSO = 7001;
  let permisoNotif = null;          // null = aún no preguntado
  let alarmaExacta = true;

  async function prepararNotificaciones() {
    if (!LN) return false;
    if (permisoNotif !== null) return permisoNotif;
    try {
      let s = await LN.checkPermissions();
      if (s.display !== 'granted') s = await LN.requestPermissions();   // Android 13+: se pregunta una sola vez
      permisoNotif = s.display === 'granted';
    } catch (e) { permisoNotif = false; }
    if (permisoNotif) {
      try {
        await LN.createChannel({ id: 'descanso', name: 'Fin del descanso', description: 'Aviso cuando termina el cronómetro',
          importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#10B981' });
      } catch (e) {}
      // Sin permiso de alarma exacta, el plugin abriría Ajustes cada vez: se usa una notificación normal
      try { if (LN.checkExactNotificationSetting) alarmaExacta = (await LN.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch (e) {}
    }
    return permisoNotif;
  }
  function cancelarNotificacionDescanso() {
    if (LN) LN.cancel({ notifications: [{ id: ID_DESCANSO }] }).catch(() => {});
  }
  // v21: con la app a la vista y la voz diciendo «¡A trabajar!», la notificación sobra (sonarían las dos)
  window.cancelarAvisoDescansoNativo = function () {
    cancelarNotificacionDescanso();
    if (typeof estadoGlobal !== 'undefined') estadoGlobal.notificacionDescanso = false;
  };

  // --- v21 · Voz del teléfono para el modo guiado (plugin @capacitor-community/text-to-speech) ---
  // v25: el motor de voz de Android tarda en arrancar (en los Samsung, más). Antes se revisaba una sola vez al
  // abrir y, si el motor aún no estaba listo, la voz quedaba apagada. Ahora se reintenta y se puede volver a
  // revisar (al abrir el modo guiado o Mi perfil). Si el teléfono no tiene español, se ofrece instalarlo y,
  // mientras tanto, habla la voz incorporada de PRO COACHING.
  const TTS = P.TextToSpeech;
  if (TTS) {
    const IDIOMAS = ['es-US', 'es-MX', 'es-419', 'es-ES', 'es'];
    const dormir = ms => new Promise(r => setTimeout(r, ms));
    async function detectarEspanol() {
      for (const l of IDIOMAS) {
        try { if ((await TTS.isLanguageSupported({ lang: l })).supported) return l; } catch (e) {}
      }
      try {   // algunos motores solo responden bien a la lista completa
        const langs = ((await TTS.getSupportedLanguages()).languages || []).map(String);
        const es = langs.find(x => /^es[-_]?(US|MX|419)/i.test(x)) || langs.find(x => /^es([-_]|$)/i.test(x));
        if (es) return es.replace('_', '-');
      } catch (e) {}
      return null;
    }
    let buscando = null;
    window.VozNativaEstado = 'buscando';
    window.instalarVozNativa = () => TTS.openInstall().catch(() => {});
    window.reintentarVozNativa = () => {
      if (window.VozNativa || buscando) return buscando || Promise.resolve(true);
      buscando = (async () => {
        let idioma = null;
        // la primera vez, hasta ~9 s (el motor puede estar arrancando); después basta una revisión rápida
        const esperas = window.VozNativaEstado === 'buscando' ? [0, 700, 1500, 2500, 4000] : [0];
        for (const espera of esperas) {
          if (espera) await dormir(espera);
          idioma = await detectarEspanol();
          if (idioma) break;
        }
        buscando = null;
        if (!idioma) { window.VozNativaEstado = 'sin-espanol'; return false; }
        await registrarVozNativa(idioma);
        window.VozNativaEstado = 'lista';
        return true;
      })();
      return buscando;
    };
    window.reintentarVozNativa();
  }
  async function registrarVozNativa(idioma) {
    {
      // v23: voces en español del teléfono. El índice que pide el plugin es la posición en SU lista completa
      // (ordenada por nombre), así que se guarda el nombre (voiceURI) y se busca el índice cada vez.
      let lista = [];
      const cargarLista = async () => { try { lista = (await TTS.getSupportedVoices()).voices || []; } catch (e) { lista = []; } return lista; };
      await cargarLista();
      const indiceDe = id => { if (!id) return -1; const i = lista.findIndex(v => v.voiceURI === id); return i; };
      let indice = indiceDe(localStorage.getItem('pc_voz_id') || '');
      const pais = l => ({ US: 'EE. UU.', MX: 'México', ES: 'España', PE: 'Perú', CO: 'Colombia', AR: 'Argentina', CL: 'Chile', '419': 'Latinoamérica' })[String(l).split('-')[1]] || l;
      window.VozNativa = {
        hablar: (texto, tasa) => TTS.speak({ text: texto, lang: idioma, rate: tasa || 0.95, pitch: 1.0, volume: 1.0, queueStrategy: 0,
          voice: indice >= 0 ? indice : undefined }).catch(() => {}),
        detener: () => TTS.stop().catch(() => {}),
        elegir: id => { indice = indiceDe(id); },
        voces: async () => {
          await cargarLista();
          let n = 0;
          return lista.filter(v => /^es(-|$)/i.test(v.lang || '')).map(v => {
            n++;
            const red = v.localService === false;
            return { id: v.voiceURI, nombre: 'Voz ' + n + ' · ' + pais(v.lang), detalle: red ? 'Mejor calidad · necesita internet' : 'Funciona sin internet', sugerida: false };
          });
        }
      };
      // Si el saludo del día estaba esperando a que hubiera voz, se intenta ahora
      try { if (typeof saludoDiario === 'function' && estadoGlobal.user) saludoDiario(estadoGlobal.user); } catch (e) {}
    }
  }

  // --- v19 · Recordatorio al ALUMNO: al tercer día sin entrenar (6 p. m.) le llega una notificación ---
  // Se reprograma cada vez que marca una serie; si vuelve a entrenar antes, la anterior se cancela.
  const ID_RECORDATORIO = 7003;
  window.programarRecordatorioEntreno = async function (ultimoISO, sinPedirPermiso) {
    try {
      const u = estadoGlobal.user;
      if (!LN || !u || u.rol !== 'ALUMNO' || !(estadoGlobal.rutinaActual || []).length) return;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ultimoISO || ''));
      if (!m) return;
      const cuando = new Date(+m[1], +m[2] - 1, +m[3] + 3, 18, 0, 0);
      if (sinPedirPermiso) { const s = await LN.checkPermissions(); if (s.display !== 'granted') return; }
      if (!(await prepararNotificaciones())) return;
      await LN.cancel({ notifications: [{ id: ID_RECORDATORIO }] }).catch(() => {});
      if (cuando.getTime() < Date.now() + 60000) return;   // ya pasó: se programa de nuevo cuando vuelva a entrenar
      try { await LN.createChannel({ id: 'recordatorios', name: 'Recordatorios de entrenamiento', description: 'Aviso cuando llevas días sin entrenar', importance: 4, visibility: 1, vibration: true }); } catch (e) {}
      const nombre = String(u.nombre || '').trim().split(/\s+/)[0] || '';
      await LN.schedule({ notifications: [{
        id: ID_RECORDATORIO, channelId: 'recordatorios',
        title: '💪 ¡Tu rutina te espera!',
        body: (nombre ? nombre.charAt(0) + nombre.slice(1).toLowerCase() + ', llevas' : 'Llevas') + ' 3 días sin entrenar. Hoy es un buen día para volver.',
        smallIcon: 'ic_stat_procoaching', iconColor: '#10B981',
        schedule: { at: cuando, allowWhileIdle: true }
      }] });
    } catch (e) {}
  };
  window.cancelarRecordatorioEntreno = function () {
    if (LN) LN.cancel({ notifications: [{ id: ID_RECORDATORIO }] }).catch(() => {});
  };

  if (typeof iniciarCronometro === 'function' && LN) {
    const iniciarWeb = iniciarCronometro, detenerWeb = detenerCronometro, avisarWeb = avisarFinDescanso;

    window.iniciarCronometro = function (segundos) {
      iniciarWeb(segundos);                       // también cancela la notificación anterior (vía detenerCronometro)
      if (!segundos || segundos <= 0 || !cronometroFin) return;
      const fin = cronometroFin;
      prepararNotificaciones().then(ok => {
        estadoGlobal.notificacionDescanso = !!ok;
        if (!ok || cronometroFin !== fin) return;   // sin permiso, o el cronómetro ya cambió
        LN.schedule({ notifications: [{
          id: ID_DESCANSO, channelId: 'descanso',
          title: '⏱️ ¡Descanso terminado!', body: 'A la siguiente serie. 💪',
          smallIcon: 'ic_stat_procoaching', iconColor: '#10B981',
          schedule: { at: new Date(fin), allowWhileIdle: true },
          isExactNotification: alarmaExacta
        }] }).catch(() => { estadoGlobal.notificacionDescanso = false; });
      });
    };

    window.detenerCronometro = function (terminado) {
      detenerWeb(terminado);
      if (!terminado) cancelarNotificacionDescanso();   // el usuario lo detuvo: no debe sonar
    };

    // Al terminar con la app abierta: si la notificación está programada, ella suena y vibra
    // (evita escuchar dos alarmas). Si no hay permiso, suena el aviso de la app + vibración.
    window.avisarFinDescanso = function () {
      if (estadoGlobal.notificacionDescanso) {
        mostrarToast('⏱️ ¡Descanso terminado! A la siguiente serie.');
        estadoGlobal.notificacionDescanso = false;
        return;
      }
      avisarWeb();
      if (HP) HP.vibrate({ duration: 700 }).catch(() => {});
    };
  }

  // --- Botón «Atrás» de Android: cierra la ventana abierta; si no hay ninguna, minimiza la app ---
  const CIERRES = { modalEjercicio: 'cerrarModalEjercicio', hojaDuplicar: 'cerrarDuplicar', modalGuiado: 'cerrarModoGuiado',
    modalLegal: 'atrasLegal', modalLectorLegal: 'cerrarLectorLegal' };   // v26
  if (P.App && P.App.addListener) {
    // v23: al pasar a segundo plano avisa al servidor (deja de figurar «en línea»); al volver, se reconecta
    P.App.addListener('pause', () => { if (typeof window.avisarDesconexionApp === 'function') window.avisarDesconexionApp(); });
    P.App.addListener('resume', () => { if (typeof window.reanudarSenalApp === 'function') setTimeout(window.reanudarSenalApp, 300); });
    P.App.addListener('backButton', () => {
      const abiertos = Array.from(document.querySelectorAll('[id^="modal"], #hojaDuplicar'))
        .filter(el => !el.classList.contains('hidden') && getComputedStyle(el).display !== 'none');
      const ultimo = abiertos[abiertos.length - 1];
      if (ultimo) {
        const fn = CIERRES[ultimo.id];
        if (fn && typeof window[fn] === 'function') window[fn]();
        else ultimo.classList.add('hidden');
        return;
      }
      if (P.App.minimizeApp) P.App.minimizeApp();
    });
  }
})();
