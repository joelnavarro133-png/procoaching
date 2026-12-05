    // vistas.js · Vista del alumno, resumen de rutina del coach, tarjetas de rutina, cronómetro, gráficos,
    // historial, perfil, métricas y diccionario gym.
    // ==================== INICIALIZACIÓN VISTA ALUMNO ====================
    // opciones.refresco = true: llegan datos nuevos del servidor con la app ya abierta;
    // se redibuja todo SIN cambiar de pantalla ni de día seleccionado.
    function inicializarPanelAlumno(user, progreso, rutina, coach, opciones) {
      const refresco = !!(opciones && opciones.refresco);
      const vistaVisible = document.querySelector('.vista-alumno-sec:not(.hidden)');
      const vistaActual = vistaVisible ? vistaVisible.id.replace('vista-alumno-', '') : 'INICIO';
      document.getElementById('alumnoView').classList.remove('hidden');
      if (!refresco || !senalIntervalo) iniciarSenalActividad();
      if (!refresco) {
        precargarMediosRutina(rutina); precargarRecords();
        // v19: recordatorio de «3 días sin entrenar» (solo app Android; no vuelve a pedir permiso al abrir)
        const ultEnt = LS.get('proc_ultimo_entreno_' + estadoGlobal.user.id) || fechaLocalISO();
        if (typeof window.programarRecordatorioEntreno === 'function') window.programarRecordatorioEntreno(ultEnt, true);
      }
      
      const nombreLimpio = (user.nombre || '').toUpperCase();
      const primerNombre = (user.nombre || '').trim().split(/\s+/)[0] || '';
      document.getElementById('saludoAlumno').textContent = 'Hola, ' + primerNombre.charAt(0).toUpperCase() + primerNombre.slice(1).toLowerCase();
      estadoGlobal.coachInfo = coach;
      if (!refresco) {
        estadoGlobal.checkins = estadoGlobal.checkins && estadoGlobal.checkins.length ? estadoGlobal.checkins : [];
        setTimeout(cargarCheckinsAlumno, 300);
      }
      document.getElementById('badgeNivelAlumno').innerText = user.nivel || 'NIVEL ASIGNADO';
      document.getElementById('infoCoachAlumno').innerText = `— Tu coach: ${coach.nombre}`;
      
      actualizarAvataresUI();

      // v21: la frase del día ya no se muestra; se escucha una vez al día al abrir la app (con «Voz completa»)
      if (!refresco) saludoDiario(user);

      const ultimaEval = progreso.length > 0 ? progreso[progreso.length - 1] : null;
      const diaHoy = obtenerDiaActualSemana();
      const ejerciciosHoy = rutina.filter(r => normalizarDia(r.dia) === normalizarDia(diaHoy)).length;

      const contenedorCards = document.getElementById('resumenInicioCards');
    contenedorCards.className = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3";

    const imcData = ultimaEval ? evaluarIMC(ultimaEval.imc, ultimaEval.sexo) : {val: '-', class: '-', desc: '-'};
    const vTaperRatio = ultimaEval && ultimaEval.cintura > 0 ? (ultimaEval.hombros / ultimaEval.cintura).toFixed(2) : '-';
    const vTaperData = ultimaEval ? evaluarVTaper(ultimaEval.hombros, ultimaEval.cintura, ultimaEval.sexo) : {val: '-', class: '-', desc: '-'};
      const imcNum = ultimaEval ? parseFloat(ultimaEval.imc) : NaN;
      const imcPct = isNaN(imcNum) ? 0 : Math.max(4, Math.min(100, Math.round(((imcNum - 15) / 25) * 100)));   // escala visual IMC 15–40
    const grasaData = ultimaEval ? evaluarGrasa(ultimaEval.grasaCorporal, ultimaEval.sexo, ultimaEval.edad) : {val: '-', class: '-', desc: '-'};
    
    const listadoFechas = progreso.map(p => 
      `<li class="text-xs border-b border-slate-700 py-1.5 last:border-0 flex justify-between">
        <span class="text-emerald-400 font-bold">${p.fecha}</span> 
        <span class="text-slate-400">${p.peso}kg</span>
      </li>`
    ).reverse().join('');

    contenedorCards.innerHTML = `
  ${tarjetasCuerpo(progreso)}

  <!-- Tarjeta Día Actual (Tech Estándar) -->
  <div class="bg-panel p-4 rounded-2xl border border-slate-700/50 flex flex-col justify-center shadow-lg relative overflow-hidden">
    <span class="text-[11px] uppercase text-slate-400 font-bold tracking-widest block mb-1">Día Actual (${diaHoy})</span>
    <span class="text-3xl font-black text-white leading-none">${ejerciciosHoy} <span class="text-[11px] text-slate-400 tracking-wider">EJERC.</span></span>
  </div>

  <!-- Tarjeta Controles (Emerald HUD) -->
  <div onclick="document.getElementById('modalFechasControles').classList.toggle('hidden')" class="bg-panel p-4 rounded-2xl border border-emerald-500/30 flex flex-col justify-center cursor-pointer transition-all relative group">
    <div class="flex justify-between items-center mb-1">
      <span class="text-[11px] uppercase text-emerald-500/80 font-bold tracking-widest block">Controles</span>
      <span class="text-[11px] bg-[#020617] border border-emerald-500/50 px-1.5 py-0.5 rounded text-emerald-400">VER ▾</span>
    </div>
    <span class="text-3xl font-black text-emerald-400">${progreso.length}</span>
    
    <div id="modalFechasControles" class="hidden absolute top-[105%] right-0 w-48 bg-[#0f172a]/95 backdrop-blur-md border border-emerald-500/30 rounded-xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 max-h-48 overflow-y-auto cursor-default">
      <p class="text-[11px] text-emerald-400 font-black mb-2 uppercase tracking-widest border-b border-emerald-500/30 pb-1.5">Historial Médico</p>
      <ul class="text-slate-300">
        ${listadoFechas || '<li class="text-[11px] text-slate-400 py-2 uppercase tracking-wider font-bold">Sin registros de red</li>'}
      </ul>
    </div>
  </div>
`;

      inicializarProgresoLocal();
      if (!refresco || !estadoGlobal.diaSeleccionado) estadoGlobal.diaSeleccionado = diaHoy;
      document.getElementById('contenedorRutinaAlumno').innerHTML = construirBloqueRutinaHTML(rutina);
      document.getElementById('contenedorHistorialAlumno').innerHTML = construirBloqueHistorialHTML(progreso);

      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
      inicializarSelectoresFotos();
      renderComparadorSemanas();
      navegarAlumno(refresco ? vistaActual : 'INICIO');
    }

    // ==================== RESUMEN DE RUTINA (EXPEDIENTE DEL COACH) ====================
    // Vista compacta: una fila por ejercicio con miniatura, datos clave, último peso y estado de la semana.
    const DIAS_ABREV_RESUMEN = { LUNES: 'LUN', MARTES: 'MAR', MIERCOLES: 'MIÉ', JUEVES: 'JUE', VIERNES: 'VIE', SABADO: 'SÁB', DOMINGO: 'DOM' };
    const ETIQUETA_TIPO = { BISERIE: 'Bi-serie', TRISERIE: 'Tri-serie', DROPSET: 'Drop set', ASCENDING: 'Ascendente', PIRAMIDE: 'Pirámide' };
    const fmtKg = n => (Math.round(n * 10) / 10).toString();

    /** Peso más alto que registró el alumno en ese ejercicio dentro de una semana (o null). */
    function pesoMaxSemana(semana, diaNorm, base) {
      let max = null;
      ((semana && semana.registros) || []).forEach(r => {
        if (normalizarDia(r.dia) !== diaNorm) return;
        const c = txtClave(r.clave), i = c.indexOf('::');
        if (i < 0 || c.slice(0, i) !== base) return;
        const campo = c.slice(i + 2);
        if (!(campo === 'carga' || /^carga_d\d+$/.test(campo) || /^s\d+_peso$/.test(campo))) return;
        const n = parseFloat(String(r.valor).replace(',', '.'));
        if (!isNaN(n) && (max === null || n > max)) max = n;
      });
      return max;
    }

    /** Último peso registrado y el anterior (para la flecha ▲▼). */
    function historialPesoEjercicio(diaNorm, base) {
      const sems = estadoGlobal.semanas || [];
      let ultimo = null, previo = null;
      for (let i = sems.length - 1; i >= 0; i--) {
        const kg = pesoMaxSemana(sems[i], diaNorm, base);
        if (kg === null) continue;
        if (!ultimo) ultimo = { kg, numero: sems[i].numero };
        else { previo = { kg, numero: sems[i].numero }; break; }
      }
      return { ultimo, previo };
    }

    /** Series marcadas por el alumno en la semana actual. */
    function estadoEjercicioSemana(diaNorm, base, r) {
      const k = campo => diaNorm + '|' + base + '::' + campo;
      const total = cuantasSeries(r);
      if (leerProg(k('ok')) === 'true') return { hechas: total, total, completo: true };
      let hechas = 0;
      for (let n = 1; n <= total; n++) if (leerProg(k('s' + n + '_ok')) === 'true') hechas++;
      return { hechas, total, completo: hechas >= total };
    }

    /** Agrupa bi-series (de 2) y tri-series (de 3) igual que la vista del alumno. */
    function agruparEjerciciosResumen(ejs) {
      const bloques = [];
      let i = 0;
      while (i < ejs.length) {
        const t = clasificarTipoSerie(ejs[i].tipoEjercicio);
        if (t === 'BISERIE' || t === 'TRISERIE') {
          const max = t === 'BISERIE' ? 2 : 3, idxs = [i];
          while (idxs.length < max && i + idxs.length < ejs.length && clasificarTipoSerie(ejs[i + idxs.length].tipoEjercicio) === t) idxs.push(i + idxs.length);
          bloques.push({ tipo: t, idxs });
          i += idxs.length;
        } else {
          bloques.push({ tipo: t, idxs: [i] });
          i++;
        }
      }
      return bloques;
    }

    function resumenDia(dia) {
      const diaNorm = normalizarDia(dia);
      const ejs = (estadoGlobal.rutinaActual || []).filter(r => normalizarDia(r.dia) === diaNorm);
      const bases = basesEjerciciosDia(ejs);
      const hechos = ejs.filter((r, i) => estadoEjercicioSemana(diaNorm, bases[i], r).completo).length;
      return { ejs, bases, hechos, diaNorm };
    }

    function construirHistorialRutinas(historial) {
      if (!historial || !historial.length) return '';
      const filas = historial.map(h => `
        <div class="flex items-center gap-3 py-2.5 border-b border-slate-800 last:border-0">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold ${h.activa ? 'text-white' : 'text-slate-300'} truncate">${escHtml(h.nombreRutina)}</p>
            <p class="text-[11px] text-slate-400">${h.total} ejercicio${h.total === 1 ? '' : 's'}</p>
          </div>
          ${h.activa
            ? '<span class="shrink-0 text-[11px] font-black uppercase text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 px-2 py-1 rounded-full">● Activa</span>'
            : `<button onclick="activarRutinaHistorial('${escHtml(h.idRutina)}')" class="shrink-0 text-xs font-bold text-sky-300 bg-sky-500/10 border border-sky-500/40 px-3 py-1.5 rounded-lg active:scale-95 transition">Activar</button>`}
        </div>`).join('');
      return `
        <details class="mt-4 bg-slate-950 border border-slate-800 rounded-xl">
          <summary class="cursor-pointer select-none flex items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-slate-300">
            <span>${ico('folder-open', 'w-4 h-4')} Historial de rutinas <span class="text-slate-400 font-semibold">(${historial.length})</span></span>
            <span class="text-[11px] text-slate-400 font-semibold">Toca para ver</span>
          </summary>
          <div class="px-4 pb-2">${filas}</div>
        </details>`;
    }

    function construirResumenRutinaCoach(rutina, historial) {
      rutina = Array.isArray(rutina) ? rutina : [];
      const nombre = rutina.length ? (rutina[0].nombreRutina || 'Rutina') : '';
      const chips = DIAS_SEMANA.map(dia => {
        const r = resumenDia(dia), n = r.ejs.length;
        const completo = n > 0 && r.hechos >= n;
        return `
          <button type="button" onclick="seleccionarDiaResumen('${dia}')" data-dia="${r.diaNorm}" data-n="${n}"
            class="chip-dia-resumen rounded-xl border py-2 text-center transition active:scale-95">
            <span class="block text-[11px] font-black tracking-wider">${DIAS_ABREV_RESUMEN[r.diaNorm] || dia.slice(0, 3)}</span>
            <span class="block text-xs font-bold mt-0.5">${n ? (completo ? '✓ ' : '') + n : '—'}</span>
          </button>`;
      }).join('');
      const cuerpo = rutina.length ? `
          ${accionesRutinaCoach(rutina)}
          <div class="grid grid-cols-7 gap-1.5 mb-3">${chips}</div>
          <div id="barraSemanal" class="mb-3"></div>
          <div id="detalleResumenDia"></div>`
        : `
          <div class="py-8 text-center bg-slate-950 rounded-xl border border-dashed border-slate-700">
            <p class="text-3xl mb-2">${ico('inbox', 'w-8 h-8')}</p>
            <p class="text-sm font-bold text-slate-200">Este alumno no tiene una rutina activa</p>
            <p class="text-xs text-slate-400 mt-1 px-4">Asígnale una desde «Crear rutina» o activa una del historial.</p>
          </div>`;
      return `
        <div id="bloqueRutinaCoach" class="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-lg">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div class="min-w-0">
              <p class="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-400">Rutina asignada</p>
              <h3 class="text-base sm:text-lg font-extrabold text-white leading-tight">${escHtml(nombre || 'Sin rutina activa')}</h3>
              ${rutina.length ? `<p class="text-xs text-slate-400 mt-0.5">${rutina.length} ejercicios · ${DIAS_SEMANA.filter(d => resumenDia(d).ejs.length).length} días de entrenamiento</p>` : ''}
            </div>
            ${rutina.length ? '<span class="shrink-0 text-[11px] font-black uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 px-2 py-1 rounded-full">● Activa</span>' : ''}
          </div>
          ${cuerpo}
          ${construirHistorialRutinas(historial)}
        </div>`;
    }

    function filaResumenEjercicio(r, numero, diaNorm, base, enGrupo) {
      const est = estadoEjercicioSemana(diaNorm, base, r);
      const tipo = clasificarTipoSerie(r.tipoEjercicio);
      const tempo = `${r.excentrica || 0}-${r.pausaExcentrica || 0}-${r.concentrica || 0}-${r.pausaConcentrica || 0}`;
      const hp = historialPesoEjercicio(diaNorm, base);
      let peso = '<span class="text-slate-400">Sin pesos registrados aún</span>';
      if (hp.ultimo) {
        const d = hp.previo ? Math.round((hp.ultimo.kg - hp.previo.kg) * 10) / 10 : null;
        const tendencia = d === null ? ''
          : d > 0 ? `<span class="text-emerald-400 font-bold">▲ +${fmtKg(d)}</span>`
          : d < 0 ? `<span class="text-rose-400 font-bold">▼ ${fmtKg(d)}</span>`
          : '<span class="text-slate-400 font-bold">= igual</span>';
        peso = `<span class="text-slate-400">Sem. ${hp.ultimo.numero}:</span> <span class="font-extrabold text-white">${fmtKg(hp.ultimo.kg)} kg</span> ${tendencia}`;
      }
      const chip = (t, cls) => `<span class="text-[11px] font-bold px-1.5 py-0.5 rounded-md border ${cls}">${t}</span>`;
      const chips = [
        r.musculo ? chip(escHtml(String(r.musculo).toUpperCase()), 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30') : '',
        chip(`${escHtml(r.serie || '—')} × ${escHtml(r.repeticiones || '—')}`, 'bg-slate-800 text-white border-slate-700'),
        chip('' + ico('timer', 'w-4 h-4') + ' ' + escHtml(tempo), 'bg-amber-500/10 text-amber-300 border-amber-500/30 font-mono'),
        chip('' + ico('pause', 'w-4 h-4') + ' ' + escHtml(r.descanso || 0) + 's', 'bg-slate-800 text-slate-300 border-slate-700'),
        (!enGrupo && ETIQUETA_TIPO[tipo]) ? chip(ETIQUETA_TIPO[tipo], 'bg-sky-500/10 text-sky-300 border-sky-500/30') : ''
      ].join('');
      const datos = `data-id="${escHtml(r.idEjercicio)}" data-nombre="${escHtml(r.ejercicio)}" data-media="${escHtml(r.media)}"
        onclick="abrirModalEjercicio(this.dataset.id, this.dataset.nombre, this.dataset.media)"`;
      const mini = r.media
        ? `<button type="button" ${datos} title="Ver GIF y técnica" class="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-slate-700 overflow-hidden p-0.5 active:scale-95 transition">
             <img src="${urlMini(r.media)}" alt="" loading="lazy" decoding="async" class="w-full h-full object-contain"></button>`
        : '<span class="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl">' + ico('dumbbell', 'w-7 h-7') + '</span>';
      const estado = est.completo
        ? '<span class="shrink-0 w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-sm" title="Completado esta semana">✓</span>'
        : est.hechas > 0
          ? `<span class="shrink-0 w-8 h-8 rounded-full border-2 border-amber-500/60 text-amber-300 flex items-center justify-center font-black text-[11px]" title="Series hechas esta semana">${est.hechas}/${est.total}</span>`
          : '<span class="shrink-0 w-8 h-8 rounded-full border-2 border-slate-700" title="Pendiente esta semana"></span>';
      return `
        <div class="flex items-center gap-3 ${enGrupo ? 'bg-slate-950/80 rounded-xl p-2.5' : ''}">
          ${mini}
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-extrabold text-white uppercase leading-tight line-clamp-2"><span class="text-slate-400">${numero}.</span> ${escHtml(r.ejercicio || 'Ejercicio')}</p>
            <div class="flex flex-wrap gap-1 mt-1.5">${chips}</div>
            <p class="text-xs mt-1.5">${peso}</p>
          </div>
          ${estado}
        </div>`;
    }

    function seleccionarDiaResumen(dia) {
      estadoGlobal.diaSeleccionado = dia;
      const diaNorm = normalizarDia(dia);
      document.querySelectorAll('.chip-dia-resumen').forEach(b => {
        const activo = b.dataset.dia === diaNorm, tiene = b.dataset.n !== '0';
        b.className = 'chip-dia-resumen rounded-xl border py-2 text-center transition active:scale-95 ' +
          (activo ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : tiene ? 'bg-slate-950 text-slate-200 border-slate-700 hover:border-slate-500'
                          : 'bg-slate-950/40 text-slate-400 border-slate-800');
      });
      actualizarEstadoSubida();
      const cont = document.getElementById('detalleResumenDia');
      if (!cont) return;
      const { ejs, bases, hechos } = resumenDia(dia);
      if (!ejs.length) {
        cont.innerHTML = `
          <div class="py-6 text-center bg-slate-950 rounded-xl border border-slate-800">
            <p class="text-sm font-bold text-emerald-400">${ico('bed', 'w-4 h-4')} ${escHtml(nombreDia(dia))}: descanso</p>
            <p class="text-xs text-slate-400 mt-1">No hay ejercicios programados este día.</p>
          </div>`;
        return;
      }
      const musculos = [...new Set(ejs.map(r => String(r.musculo || '').trim().toUpperCase()).filter(Boolean))];
      const series = ejs.reduce((a, r) => a + cuantasSeries(r), 0);
      const pct = Math.round(hechos / ejs.length * 100);
      const bloques = agruparEjerciciosResumen(ejs).map(b => {
        if (b.idxs.length > 1 || b.tipo === 'BISERIE' || b.tipo === 'TRISERIE') {
          const filas = b.idxs.map(i => filaResumenEjercicio(ejs[i], i + 1, diaNorm, bases[i], true)).join('');
          return `
            <div class="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-2 space-y-2">
              <p class="text-[11px] font-black text-sky-300 uppercase tracking-wider px-1 pt-0.5">${ico('zap', 'w-4 h-4')} ${ETIQUETA_TIPO[b.tipo] || 'Grupo'} · sin descanso entre ejercicios</p>
              ${filas}
            </div>`;
        }
        const i = b.idxs[0];
        return `<div class="rounded-2xl border border-slate-800 bg-slate-950 p-3">${filaResumenEjercicio(ejs[i], i + 1, diaNorm, bases[i], false)}</div>`;
      }).join('');
      cont.innerHTML = `
        <div class="flex items-end justify-between gap-3 mb-2">
          <div class="min-w-0">
            <p class="text-sm font-extrabold text-white">${escHtml(nombreDia(dia))} <span class="text-slate-400 font-semibold">· ${ejs.length} ejercicios · ${series} series</span></p>
            <p class="text-xs text-emerald-300/90 font-semibold mt-0.5 truncate">${escHtml(musculos.join(' · '))}</p>
          </div>
          <div class="text-right shrink-0">
            <p class="text-lg font-black leading-none ${pct === 100 ? 'text-emerald-400' : 'text-white'}">${hechos}/${ejs.length}</p>
            <p class="text-[11px] text-slate-400 uppercase font-bold mt-1">esta semana</p>
          </div>
        </div>
        <div class="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-4"><div class="h-full bg-emerald-500 rounded-full transition-all" style="width:${pct}%"></div></div>
        <div class="space-y-2">${bloques}</div>
        <p class="text-[11px] text-slate-400 mt-3 text-center">Toca la miniatura para ver el GIF y la técnica · ✓ completado · n/n series hechas esta semana</p>`;
    }

    function pintarResumenRutinaCoach() {
      const b = document.getElementById('bloqueRutinaCoach');
      if (b) b.outerHTML = construirResumenRutinaCoach(estadoGlobal.rutinaActual, estadoGlobal.historialRutinas);
      seleccionarDiaResumen(estadoGlobal.diaSeleccionado);
    }

    /** Reactiva una rutina anterior del historial (el alumno pasa a verla). */
    function activarRutinaHistorial(idRutina) {
      const idAlumno = (estadoGlobal.checkinsCoach || {}).idAlumno;
      if (!idAlumno || !idRutina) return;
      const h = (estadoGlobal.historialRutinas || []).find(x => x.idRutina === idRutina);
      confirmar(`¿Activar «${h ? h.nombreRutina : 'esta rutina'}»?\n\nEl alumno dejará de ver su rutina actual y verá esta. Su progreso no se borra.`,
        { titulo: 'Activar rutina', textoSi: 'Activar' }).then(ok => { if (ok) activarRutinaHistorialConfirmado(idRutina, idAlumno); });
    }
    function activarRutinaHistorialConfirmado(idRutina, idAlumno) {
      GS().withSuccessHandler(res => {
        if (!res || !res.success) return avisar((res && res.error) || 'No se pudo activar la rutina.', 'error');
        estadoGlobal.rutinaActual = res.rutina || [];
        estadoGlobal.historialRutinas = res.historialRutinas || [];
        pintarResumenRutinaCoach();
        mostrarToast('✅ ' + res.mensaje);
      }).activarRutina(idRutina, idAlumno);
    }

    // ==================== CONSTRUCTORES HTML DE RUTINA E HISTORIAL ====================
    function construirBloqueRutinaHTML(rutina) {
      rutina = Array.isArray(rutina) ? rutina : [];
      const botonesDiasHTML = DIAS_SEMANA.map(dia => {
        const tieneEjercicios = rutina.some(r => normalizarDia(r.dia) === normalizarDia(dia));
        const indicador = tieneEjercicios ? `<span class="w-2 h-2 rounded-full bg-emerald-400 inline-block ml-1.5 shrink-0"></span>` : `<span class="w-2 h-2 rounded-full bg-slate-700 inline-block ml-1.5 shrink-0"></span>`;
        return `<button onclick="seleccionarDiaRutina('${dia}')" id="btn-dia-${normalizarDia(dia)}" class="btn-dia-semana shrink-0 flex items-center justify-center px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider border transition-all">${dia} ${indicador}</button>`;
      }).join('');

      return `
        <div class="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-lg">
          <div class="flex flex-wrap justify-between items-center mb-4 gap-2">
            <div>
              <h3 class="text-base sm:text-lg font-extrabold text-emerald-400 uppercase tracking-wider">Rutina de Entrenamiento Asignada</h3>
              <p class="text-xs text-slate-400">Selecciona el día, toca tu descanso para activar el cronómetro y registra tus cargas</p>
            </div>
            <div id="contadorProgresoRutina" class="text-xs font-bold bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-emerald-400"></div>
          </div>
          ${accionesRutinaCoach(rutina)}

          <div class="flex md:grid md:grid-cols-7 gap-2 mb-5 overflow-x-auto no-scrollbar pb-1">
            ${botonesDiasHTML}
          </div>

          <div id="barraSemanal" class="mb-3"></div>
          <div id="detalleRutinaDia" class="bg-slate-950 rounded-xl border border-slate-800 p-3 sm:p-4"></div>
        </div>
      `;
    }

    function generarTarjetasDelta(progreso) {
      if (progreso.length < 2) {
        return '<div class="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs">Se requieren al menos 2 controles para calcular tus variaciones (Delta).</div>';
      }
      
      const inicial = progreso[0];
      const actual = progreso[progreso.length - 1];
      
      const calcDelta = (key, label, unidad, invertido = false) => {
        const valIni = parseFloat(inicial[key]) || 0;
        const valAct = parseFloat(actual[key]) || 0;
        if (!valIni || !valAct) return '';
        
        const diff = (valAct - valIni).toFixed(1);
        const diffNum = parseFloat(diff);
        if (diffNum === 0) return ''; 
        
        let colorClase = 'text-slate-400';
        let icono = '' + ico('minus', 'w-4 h-4') + '';
        let bgClase = 'bg-slate-950 border-slate-800';
        
        if (diffNum > 0) {
          colorClase = invertido ? 'text-rose-400' : 'text-emerald-400';
          icono = invertido ? '' + ico('trending-up', 'w-4 h-4') + '' : '' + ico('flame', 'w-4 h-4') + '';
          bgClase = invertido ? 'bg-rose-950/20 border-rose-500/20' : 'bg-emerald-950/20 border-emerald-500/20';
        } else if (diffNum < 0) {
          colorClase = invertido ? 'text-emerald-400' : 'text-rose-400';
          icono = invertido ? '' + ico('flame', 'w-4 h-4') + '' : '' + ico('trending-down', 'w-4 h-4') + '';
          bgClase = invertido ? 'bg-emerald-950/20 border-emerald-500/20' : 'bg-rose-950/20 border-rose-500/20';
        }
        
        return `
          <div onclick="abrirGraficoDelta('${key}', '${label}', '${unidad}')" class="p-4 rounded-xl border flex flex-col justify-between shadow-lg transition-all cursor-pointer hover:scale-[1.03] ${bgClase}">
            <span class="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-2 block">${label}</span>
            <div class="flex items-end justify-between">
              <div>
                <span class="text-2xl font-black text-white leading-none block">${valAct}<span class="text-xs text-slate-400">${unidad}</span></span>
                <span class="text-[11px] text-slate-400 line-through mt-1 block">Antes: ${valIni}${unidad}</span>
              </div>
              <div class="flex flex-col items-end">
                <span class="text-xl mb-0.5">${icono}</span>
                <span class="text-sm font-black ${colorClase}">${diffNum > 0 ? '+' : ''}${diff}${unidad}</span>
              </div>
            </div>
          </div>
        `;
      };

      const tarjetas = [
        calcDelta('peso', 'Peso Total', 'kg', true),
        calcDelta('grasaCorporal', '% Grasa', '%', true),
        calcDelta('cintura', 'Cintura', 'cm', true), 
        calcDelta('pecho', 'Pecho', 'cm', false),
        calcDelta('hombros', 'Hombros', 'cm', false),
        calcDelta('brazoFlexionado', 'Brazo (Flex)', 'cm', false),
        calcDelta('gluteos', 'Glúteos', 'cm', false),
        calcDelta('muslo', 'Muslos', 'cm', false)
      ].filter(t => t !== '').join('');

      return tarjetas 
        ? `<div class="grid grid-cols-2 md:grid-cols-4 gap-3">${tarjetas}</div>` 
        : '<p class="text-slate-400 text-xs">Sin variaciones registradas aún.</p>';
    }
    
    function construirBloqueHistorialHTML(progreso) {
      progreso = Array.isArray(progreso) ? progreso : [];
      const tienePliegues = progreso.some(p => parseFloat(p.tricipital) > 0 || parseFloat(p.subescapular) > 0);
      
      const opcionesFecha = progreso.map((p, idx) => `<option value="${idx}">${p.fecha} (Peso: ${p.peso || '-'} kg | Grasa: ${p.grasaCorporal || '-'}%)</option>`).join('');
      
      const htmlComparador = progreso.length > 0 ? `
        <div class="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800">
          <div class="flex flex-wrap justify-between items-center mb-4 gap-3">
            <h4 class="text-sm sm:text-base font-bold text-emerald-400 uppercase tracking-wider">Comparativa Visual (Antes vs. Después)</h4>
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <label class="text-xs text-slate-400 shrink-0">Ángulo:</label>
              <select id="selAnguloFoto" onchange="actualizarComparacionFotos()" class="w-full sm:w-auto p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-emerald-400">
                <option value="urlFrente">Frente</option><option value="urlPerfil">Perfil</option><option value="urlEspalda">Espalda</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label class="block text-xs text-slate-400 mb-1">Inicial (Antes)</label><select id="selFotoAntes" onchange="actualizarComparacionFotos()" class="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl mb-3 text-sm">${opcionesFecha}</select><div id="cardFotoAntes" class="bg-slate-950 p-3 sm:p-4 rounded-xl text-center min-h-[280px] flex flex-col items-center justify-center border border-slate-800 cursor-pointer" onclick="abrirModalFotoCompleta(this)"></div></div>
            <div><label class="block text-xs text-slate-400 mb-1">Reciente (Después)</label><select id="selFotoDespues" onchange="actualizarComparacionFotos()" class="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl mb-3 text-sm">${opcionesFecha}</select><div id="cardFotoDespues" class="bg-slate-950 p-3 sm:p-4 rounded-xl text-center min-h-[280px] flex flex-col items-center justify-center border border-slate-800 cursor-pointer" onclick="abrirModalFotoCompleta(this)"></div></div>
          </div>
        </div>
      ` : '<div class="p-6 bg-slate-900 rounded-xl border border-slate-800 text-slate-400 text-sm">Sin fotos registradas.</div>';

      const filasPerimetros = progreso.map(p => `
        <tr class="border-b border-slate-800/80 hover:bg-slate-800/40 whitespace-nowrap">
          <td class="p-3 font-bold text-emerald-400">${p.fecha}</td><td class="p-3 font-semibold">${p.peso} kg</td><td class="p-3">${p.imc}</td><td class="p-3 font-semibold text-amber-400">${p.grasaCorporal}%</td><td class="p-3">${p.pecho}</td><td class="p-3">${p.hombros}</td><td class="p-3">${p.brazoRelajado} / ${p.brazoFlexionado}</td><td class="p-3 font-semibold text-emerald-300">${p.cintura}</td><td class="p-3">${p.cadera}</td><td class="p-3">${p.gluteos}</td><td class="p-3">${p.muslo}</td><td class="p-3">${p.pantorrilla}</td>
        </tr>
      `).join('');
      const tarjetasPerimetros = progreso.slice().reverse().map(p => {
        const m = (et, v, u) => `<div class="bg-slate-950 rounded-lg px-2 py-1.5"><p class="text-[11px] text-slate-400 font-bold uppercase">${et}</p><p class="text-sm font-extrabold text-white">${(v === '' || v === undefined || v === null) ? '—' : v}<span class="text-[11px] text-slate-400 font-semibold"> ${u}</span></p></div>`;
        return `<div class="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div class="flex items-center justify-between mb-2"><span class="text-xs font-extrabold text-emerald-400">${p.fecha}</span><span class="text-xs font-bold text-amber-400">${p.grasaCorporal}% grasa</span></div>
          <div class="grid grid-cols-3 gap-1.5">${m('Peso', p.peso, 'kg')}${m('IMC', p.imc, '')}${m('Pecho', p.pecho, 'cm')}${m('Hombros', p.hombros, 'cm')}${m('Brazo', (p.brazoRelajado || '') + ' / ' + (p.brazoFlexionado || ''), 'cm')}${m('Cintura', p.cintura, 'cm')}${m('Cadera', p.cadera, 'cm')}${m('Glúteos', p.gluteos, 'cm')}${m('Muslo', p.muslo, 'cm')}${m('Pantorrilla', p.pantorrilla, 'cm')}</div>
        </div>`;
      }).join('');
      return `
      <div class="bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800">
          <h3 class="text-base sm:text-lg font-extrabold text-emerald-400 uppercase tracking-wider mb-1">Análisis de Progreso y Evolución</h3>
          <p class="text-xs text-slate-400 mb-4">Selecciona el módulo que deseas inspeccionar en detalle:</p>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-2.5 sm:gap-3 mb-6">
            <button onclick="cambiarSeccionProgreso('secPerimetros')" id="btn-secPerimetros" class="btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-lg">
              <div class="text-xs sm:text-sm">${ico('ruler', 'w-4 h-4')} Progreso General y Medidas</div>
            </button>
            
            ${tienePliegues ? `
              <button onclick="cambiarSeccionProgreso('secPliegues')" id="btn-secPliegues" class="btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800 font-semibold">
                <div class="text-xs sm:text-sm">${ico('ruler', 'w-4 h-4')} Pliegues Cutáneos (mm)</div>
              </button>
            ` : ''}
            
            <button onclick="cambiarSeccionProgreso('secComparativa')" id="btn-secComparativa" class="btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800 font-semibold">
              <div class="text-xs sm:text-sm">${ico('images', 'w-4 h-4')} Comparativa Visual (Antes vs. Después)</div>
            </button>
            
            <button onclick="cambiarSeccionProgreso('secSemanal')" id="btn-secSemanal" class="btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800 font-semibold">
              <span class="block text-xs uppercase tracking-wider">${ico('calendar', 'w-4 h-4')} Progreso Semanal</span><span class="block text-xs font-normal text-slate-400 mt-0.5">Cargas en el Gym</span>
            </button>
          </div>

          <div id="secPerimetros" class="seccion-progreso-detalle space-y-6">
            <!-- B2: gráficos de línea del historial (antes los canvas no existían y nunca se dibujaban) -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div class="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-emerald-400 mb-3">${ico('trending-up', 'w-4 h-4')} Evolución del Peso Corporal</h4>
                <div class="relative h-60 sm:h-64"><canvas id="chartPeso"></canvas></div>
              </div>
              <div class="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-sky-400 mb-3">${ico('chart-column', 'w-4 h-4')} Composición Corporal (grasa, IMC y masa)</h4>
                <div class="relative h-60 sm:h-64"><canvas id="chartComposicion"></canvas></div>
              </div>
            </div>
            <div class="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-lg">
              <div class="mb-4">
                <h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">${ico('flame', 'w-4 h-4')} Tarjetas Delta de Progreso</h4>
                <p class="text-xs text-slate-400">Toca cualquier tarjeta para visualizar su gráfico de evolución.</p>
              </div>
              ${generarTarjetasDelta(progreso)}
            </div>
            
            <div class="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 mt-6">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">Historial Detallado de Perímetros</h4>
              <div class="md:hidden space-y-3">${tarjetasPerimetros}</div>
              <div class="hidden md:block overflow-x-auto"><table class="w-full text-left text-xs"><thead><tr class="border-b border-slate-800 text-slate-300 bg-slate-950"><th class="p-3">Fecha</th><th class="p-3">Peso</th><th class="p-3">IMC</th><th class="p-3">% Grasa</th><th class="p-3">Pecho</th><th class="p-3">Hombros</th><th class="p-3">Brazo</th><th class="p-3">Cintura</th><th class="p-3">Cadera</th><th class="p-3">Glúteos</th><th class="p-3">Muslo</th><th class="p-3">Pantorrilla</th></tr></thead><tbody>${filasPerimetros}</tbody></table></div>
            </div>
          </div>

          <div id="secPliegues" class="seccion-progreso-detalle hidden space-y-6">
             <div class="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg">
               <h4 class="text-xs font-extrabold uppercase tracking-wider text-purple-400 mb-1">${ico('ruler', 'w-4 h-4')} Evolución de Pliegues Cutáneos</h4>
               <p class="text-xs text-slate-400 mb-3">Mediciones con plicómetro (mm) por fecha de evaluación.</p>
               <div class="relative h-64 sm:h-72"><canvas id="chartPliegues"></canvas></div>
             </div>
          </div>

          <div id="secSemanal" class="seccion-progreso-detalle hidden"><div id="contSemanal"></div></div>

          <div id="secComparativa" class="seccion-progreso-detalle hidden">
            ${htmlComparador}
          </div>
        </div>
      `;
    }

    // ==================== CRONÓMETRO (5s a 120s) Y 1RM ====================
    let cronometroSegundos = 0;
    let cronometroFin = 0;            // hora exacta (ms) en que termina: no se atrasa aunque el teléfono pause la página
    function iniciarCronometro(segundos) {
      if (!segundos || segundos <= 0) return;
      detenerCronometro();
      prepararAudio();                // se hace con el toque del usuario para que luego pueda sonar
      estadoGlobal.avisoDescansoPendiente = false;
      cronometroFin = Date.now() + segundos * 1000;
      cronometroSegundos = segundos;
      actualizarDisplayCronometro();
      cerrarHojaCronometro();
      estadoGlobal.timerInterval = setInterval(tickCronometro, 250);
    }
    function tickCronometro() {
      if (!cronometroFin) return;
      const resta = Math.max(0, Math.ceil((cronometroFin - Date.now()) / 1000));
      if (resta !== cronometroSegundos) { cronometroSegundos = resta; actualizarDisplayCronometro(); }
      if (resta <= 0) {
        detenerCronometro(true);
        // Con la app en segundo plano el aviso se da al volver (en Android, además, suena la notificación)
        if (document.hidden) estadoGlobal.avisoDescansoPendiente = true;
        else avisarFinDescanso();
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (cronometroFin) tickCronometro();   // al volver, ponerse al día con la hora real
      if (estadoGlobal.avisoDescansoPendiente) { estadoGlobal.avisoDescansoPendiente = false; avisarFinDescanso(); }
    });
    function abrirHojaCronometro() { document.getElementById('hojaCronometro').classList.remove('hidden'); }
    function cerrarHojaCronometro() { document.getElementById('hojaCronometro').classList.add('hidden'); }
    function detenerCronometro(terminado) {
      if (estadoGlobal.timerInterval) clearInterval(estadoGlobal.timerInterval);
      estadoGlobal.timerInterval = null;
      cronometroFin = 0;
      cronometroSegundos = 0;
      actualizarDisplayCronometro();
      const sel = document.getElementById('selectSegundosTimer');
      if (sel) sel.value = "0";
    }
    function actualizarDisplayCronometro() {
      const min = String(Math.floor(cronometroSegundos / 60)).padStart(2, '0');
      const sec = String(cronometroSegundos % 60).padStart(2, '0');
      const el = document.getElementById('cronometroDisplay');
      if (el) el.innerText = `${min}:${sec}`;
      const fab = document.getElementById('cronometroFab');
      if (fab) { fab.textContent = `${min}:${sec}`; fab.classList.toggle('hidden', cronometroSegundos <= 0); }
    }

    function abrirModal1RM() { document.getElementById('modal1RM').classList.remove('hidden'); }
    function cerrarModal1RM() { document.getElementById('modal1RM').classList.add('hidden'); document.getElementById('rmResultadoCont').classList.add('hidden'); }
    function calcular1RM() {
      const p = parseFloat(document.getElementById('rmPeso').value);
      const r = parseFloat(document.getElementById('rmReps').value);
      if (!p || !r || p <= 0 || r <= 0) return avisar('Ingresa valores válidos.', 'atencion');
      const rm = p * (1 + r / 30);
      document.getElementById('rmValorFinal').innerText = `${rm.toFixed(1)} kg`;
      document.getElementById('rmResultadoCont').classList.remove('hidden');
    }

    // ==================== GRÁFICOS SEPARADOS CON EJES Y AJUSTADOS ====================
    function inicializarGraficosSeparados() {
      const progreso = estadoGlobal.progresoActual;
      if (!progreso || progreso.length === 0) return;
      const labels = progreso.map(p => p.fecha);

      Object.values(estadoGlobal.charts).forEach(c => { if (c) c.destroy(); });

      const crearCtx = (id, datasetConfig, unidadLabel, opcionesEjeY = {}) => {
        const ctx = document.getElementById(id);
        if (!ctx) return null;
        return new Chart(ctx, {
          type: 'line',
          data: { labels, datasets: datasetConfig },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                display: datasetConfig.length > 1,
                position: 'bottom',
                labels: { color: '#cbd5e1', font: { size: 11, weight: 'bold' }, boxWidth: 12, padding: 14 }
              },
              tooltip: {
                backgroundColor: '#0f172a',
                titleColor: '#10b981',
                bodyColor: '#f1f5f9',
                borderColor: '#334155',
                borderWidth: 1,
                padding: 10
              }
            },
            scales: {
              x: {
                grid: { color: '#1e293b' },
                ticks: { color: '#cbd5e1', font: { size: 10 } }
              },
              y: {
                beginAtZero: false,
                grace: '8%',
                grid: { color: '#1e293b' },
                ticks: { color: '#94a3b8', font: { size: 10 } },
                title: { display: true, text: unidadLabel, color: '#64748b', font: { size: 10 } },
                ...opcionesEjeY
              }
            }
          }
        });
      };

      const mapearSeries = (indicadores, grosor = 2.5, rellenar = false) => indicadores.map(ind => ({
        label: ind.label,
        data: progreso.map(p => {
          const v = parseFloat(p[ind.key]);
          return isNaN(v) || v === 0 ? null : v;
        }),
        borderColor: ind.color,
        backgroundColor: ind.color + '20',
        borderWidth: grosor,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: rellenar,
        tension: 0.3,
        spanGaps: true
      }));

      // Gráfico de Peso y Composición
      estadoGlobal.charts.peso = crearCtx('chartPeso', mapearSeries(INDICADORES_PESO, 3, true), 'Kilogramos (kg)');
      estadoGlobal.charts.composicion = crearCtx('chartComposicion', mapearSeries(INDICADORES_COMPOSICION, 2.5), 'Porcentaje (%) / Unidades');

      // Gráfico de Pliegues (Se renderiza solo si el elemento existe en el DOM)
      if (document.getElementById('chartPliegues')) {
        estadoGlobal.charts.pliegues = crearCtx('chartPliegues', mapearSeries(INDICADORES_PLIEGUES, 2.5), 'Milímetros (mm)');
      }
    }

    // ==================== v22 · TARJETAS DEL CUERPO (Inicio del alumno) ====================
    // Barra de rango con las mismas zonas que la tabla de cada métrica + tendencia; al tocar, hoja con explicación sencilla.
    const ZONA_COLOR = { purple: 'bg-purple-400', emerald: 'bg-emerald-400', amber: 'bg-amber-400', rose: 'bg-rose-400', orange: 'bg-orange-400' };
    const ZONA_TXT = { purple: 'text-purple-300', emerald: 'text-emerald-300', amber: 'text-amber-300', rose: 'text-rose-300', orange: 'text-orange-300' };
    const numEval = v => { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace('%', '').replace(',', '.')); return isFinite(n) && n > 0 ? n : null; };
    const fmtNum = (n, d) => n === null ? '—' : (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d });
    /** Definición de cada métrica: valor de una evaluación, tabla de zonas, escala visual y textos sencillos. */
    function metricasCuerpo(e) {
      const sx = String((e && e.sexo) || '').toUpperCase(), edad = e && e.edad;
      return {
        PESO: { titulo: 'Masa total', unidad: 'kg', dec: 1, mejor: 0, valor: x => numEval(x.peso),
          que: 'Es tu peso en la balanza. Por sí solo no dice si es grasa o músculo: míralo junto a tu porcentaje de grasa.' },
        GRASA: { titulo: 'Grasa corporal', unidad: '%', dec: 1, mejor: -1, valor: x => numEval(x.grasaCorporal),
          tabla: () => evaluarGrasa(1, sx, edad).tabla, escala: t => [Math.max(3, t[0].limite - 8), t[2].limite + 12],
          que: 'Es qué parte de tu peso es grasa. Tu coach la calcula con los pliegues de la piel. Comparada con personas de tu edad y sexo.' },
        IMC: { titulo: 'IMC', unidad: '', dec: 1, mejor: -1, valor: x => numEval(x.imc),
          tabla: () => evaluarIMC(1, sx).tabla, escala: () => [15, 40],
          que: 'Compara tu peso con tu estatura. Es solo una referencia: no distingue músculo de grasa, por eso en personas musculosas suele salir alto.' },
        VTAPER: { titulo: 'V-Taper', unidad: '', dec: 2, mejor: 1, valor: x => { const h = numEval(x.hombros), c = numEval(x.cintura); return h && c ? h / c : null; },
          tabla: () => clasificarVTaper(1, sx).tabla, escala: () => sx === 'M' ? [1.1, 1.8] : [1.0, 1.6],
          que: 'Divide el ancho de tus hombros entre el de tu cintura. Mientras más alto, más se nota la forma en V de la espalda.' }
      };
    }
    function zonaDe(tabla, v) { for (const t of tabla) if (v <= t.limite) return t; return tabla[tabla.length - 1]; }
    function barraZonas(tabla, escala, v) {
      const [a, b] = escala, pos = x => Math.max(0, Math.min(100, (x - a) / (b - a) * 100));
      let prev = 0;
      const segs = tabla.map(t => { const fin = pos(t.limite); const w = Math.max(0, fin - prev); prev = Math.max(prev, fin); return `<div class="${ZONA_COLOR[t.color] || 'bg-slate-500'} opacity-70" style="width:${w}%"></div>`; }).join('');
      return `<div class="relative h-2 rounded-full overflow-hidden flex bg-slate-800">${segs}</div>
        <div class="relative h-0"><span class="absolute -top-3.5 w-1.5 h-5 rounded-full bg-white ring-2 ring-slate-950" style="left:calc(${pos(v)}% - 3px)"></span></div>`;
    }
    function tendenciaCuerpo(def, lista) {
      const vals = lista.map(def.valor).filter(x => x !== null);
      if (vals.length < 2) return '';
      const d = vals[vals.length - 1] - vals[vals.length - 2];
      if (Math.abs(d) < Math.pow(10, -def.dec) / 2) return `<span class="text-slate-400">= igual que la anterior</span>`;
      const bien = def.mejor === 0 ? null : (d * def.mejor > 0);
      const col = bien === null ? 'text-slate-300' : bien ? 'text-emerald-300' : 'text-rose-300';
      return `<span class="${col} inline-flex items-center gap-0.5">${ico(d < 0 ? 'trending-down' : 'trending-up', 'w-3.5 h-3.5')}${d > 0 ? '+' : '−'}${fmtNum(Math.abs(d), def.dec)}${def.unidad === '%' ? ' %' : def.unidad ? ' ' + def.unidad : ''} desde la anterior</span>`;
    }
    function tarjetasCuerpo(progreso) {
      const lista = progreso || [], e = lista.length ? lista[lista.length - 1] : null;
      const M = metricasCuerpo(e);
      return ['PESO', 'GRASA', 'IMC', 'VTAPER'].map(k => {
        const def = M[k], v = e ? def.valor(e) : null;
        let barra = '', estado = '';
        if (v !== null && def.tabla) {
          const t = def.tabla(), z = zonaDe(t, v);
          barra = barraZonas(t, def.escala(t), v);
          estado = `<span class="${ZONA_TXT[z.color] || 'text-slate-300'} font-black">${escHtml(z.nombre.split(' / ')[0])}</span>`;
        } else if (v !== null && k === 'PESO') {
          const g = numEval(e.grasaCorporal);
          barra = g ? `<div class="h-2 rounded-full overflow-hidden flex bg-slate-800"><div class="bg-orange-400 opacity-80" style="width:${Math.min(100, g)}%"></div><div class="bg-cyan-400 opacity-70 flex-1"></div></div>` : '';
          estado = g ? `<span class="text-slate-300 font-bold"><span class="text-orange-300">${fmtNum(v * g / 100, 1)} kg grasa</span> · <span class="text-cyan-300">${fmtNum(v * (1 - g / 100), 1)} kg magra</span></span>` : '';
        }
        const und = def.unidad === '%' ? '%' : def.unidad;
        return `<button type="button" onclick="abrirDetalleCuerpo('${k}')" aria-label="${def.titulo}: ${v === null ? 'sin datos' : fmtNum(v, def.dec) + ' ' + und}. Toca para ver qué significa"
          class="bg-panel text-left p-4 rounded-2xl border border-slate-700/60 hover:border-emerald-500/50 active:scale-[0.98] transition flex flex-col gap-2">
          <span class="text-[11px] uppercase text-slate-400 font-bold tracking-widest">${def.titulo}</span>
          <span class="text-3xl font-black text-white leading-none">${v === null ? '—' : fmtNum(v, def.dec)}<span class="text-sm text-slate-400 font-bold ml-0.5">${v === null ? '' : und}</span></span>
          ${barra}
          <span class="text-xs leading-tight">${estado}</span>
          <span class="text-[11px] leading-tight">${tendenciaCuerpo(def, lista)}</span>
          <span class="mt-auto text-[11px] font-bold text-emerald-400 inline-flex items-center gap-0.5">Ver qué significa ${ico('chevron-right', 'w-3.5 h-3.5')}</span>
        </button>`;
      }).join('');
    }
    function consejoCuerpo(k, z) {
      const c = z ? z.color : '';
      if (k === 'GRASA') return c === 'rose' ? 'Bajar alrededor de 1 % al mes es un ritmo sano. La constancia en el entrenamiento y en la comida es lo que más ayuda; tu coach ajusta la rutina con este dato.'
        : c === 'amber' ? 'Estás en un rango saludable. Si quieres verte más definido, conversa con tu coach para ajustar la rutina.' : 'Excelente nivel. Mantén la constancia para conservarlo.';
      if (k === 'IMC') return c === 'emerald' ? 'Tu peso está en el rango saludable para tu estatura.' : 'Úsalo solo como referencia: tu porcentaje de grasa dice mejor si ese peso es músculo o grasa.';
      if (k === 'VTAPER') return c === 'rose' || c === 'amber' ? 'Sube trabajando hombros y espalda, y bajando la cintura con constancia.' : 'Muy buena proporción. Mantén el trabajo de hombros y espalda.';
      return 'Lo importante es cómo cambia junto a tu grasa: si el peso baja y la grasa también, vas bien.';
    }
    function graficoMini(puntos, dec) {
      if (puntos.length < 2) return '<p class="text-xs text-slate-500">Con tu próxima evaluación verás aquí cómo cambia.</p>';
      const W = 300, H = 90, vs = puntos.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), r = (mx - mn) || 1;
      const xy = puntos.map((p, i) => [12 + i * (W - 24) / (puntos.length - 1), 12 + (1 - (p.v - mn) / r) * (H - 34)]);
      return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-24" role="img" aria-label="Evolución en ${puntos.length} evaluaciones">
        <polyline points="${xy.map(c => c.join(',')).join(' ')}" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linejoin="round"/>
        ${xy.map((c, i) => `<circle cx="${c[0]}" cy="${c[1]}" r="3.5" fill="#34d399"/><text x="${c[0]}" y="${H - 4}" text-anchor="middle" font-size="9" fill="#94a3b8">${escHtml(String(puntos[i].f).slice(5).split('-').reverse().join('/'))}</text><text x="${c[0]}" y="${c[1] - 6}" text-anchor="middle" font-size="9" fill="#e2e8f0">${fmtNum(puntos[i].v, dec)}</text>`).join('')}
      </svg>`;
    }
    function abrirDetalleCuerpo(k) {
      const lista = (estadoGlobal.progresoActual || []).slice(), e = lista.length ? lista[lista.length - 1] : null;
      const def = metricasCuerpo(e)[k], v = e ? def.valor(e) : null;
      if (v === null) return mostrarToast('Aún no hay un valor registrado. Aparecerá tras tu próxima evaluación.');
      let zona = null, escalaHtml = '', extra = '';
      if (def.tabla) {
        const t = def.tabla(); zona = zonaDe(t, v);
        escalaHtml = `<div class="mt-1">${barraZonas(t, def.escala(t), v)}</div>
          <div class="flex flex-wrap gap-x-3 gap-y-1 mt-4">${t.map(z => `<span class="text-[11px] text-slate-300 inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full ${ZONA_COLOR[z.color]}"></span>${escHtml(z.nombre.split(' / ')[0])} <span class="text-slate-500">${escHtml(z.rangoTxt)}</span></span>`).join('')}</div>`;
      } else {
        const g = numEval(e.grasaCorporal);
        if (g) extra = `<p class="text-sm text-slate-300 mt-2">De tus ${fmtNum(v, 1)} kg, <b class="text-orange-300">${fmtNum(v * g / 100, 1)} kg son grasa</b> y <b class="text-cyan-300">${fmtNum(v * (1 - g / 100), 1)} kg son masa magra</b> (músculo, huesos, agua).</p>`;
      }
      const puntos = lista.map(x => ({ v: def.valor(x), f: x.fecha })).filter(p => p.v !== null).slice(-6);
      const und = def.unidad === '%' ? '%' : def.unidad;
      let hoja = document.getElementById('hojaCuerpo');
      if (!hoja) {
        hoja = document.createElement('div'); hoja.id = 'hojaCuerpo';
        hoja.className = 'fixed inset-0 z-[70] bg-black/70 flex items-end sm:items-center justify-center';
        hoja.addEventListener('click', ev => { if (ev.target === hoja) cerrarDetalleCuerpo(); });
        document.body.appendChild(hoja);
      }
      hoja.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="hcTitulo" class="w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl p-5">
        <div class="flex items-start justify-between gap-3">
          <div><p id="hcTitulo" class="text-[11px] uppercase font-black tracking-widest text-slate-400">${def.titulo}</p>
            <p class="text-4xl font-black text-white leading-tight">${fmtNum(v, def.dec)}<span class="text-lg text-slate-400 ml-1">${und}</span></p>
            ${zona ? `<span class="inline-block mt-1 text-xs font-black px-2 py-0.5 rounded-md bg-slate-800 ${ZONA_TXT[zona.color]}">${escHtml(zona.nombre)}</span>` : ''}</div>
          <button type="button" onclick="cerrarDetalleCuerpo()" aria-label="Cerrar" class="w-11 h-11 shrink-0 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center">${ico('x', 'w-5 h-5')}</button>
        </div>
        <h4 class="mt-4 text-sm font-black text-white">¿Qué es?</h4>
        <p class="text-sm text-slate-300 leading-relaxed">${def.que}</p>${extra}
        ${escalaHtml ? `<h4 class="mt-4 mb-3 text-sm font-black text-white">¿Dónde estás?</h4>${escalaHtml}` : ''}
        <h4 class="mt-5 text-sm font-black text-white">Tu evolución</h4>
        ${graficoMini(puntos, def.dec)}
        <h4 class="mt-3 text-sm font-black text-white">¿Qué hago?</h4>
        <p class="text-sm text-slate-300 leading-relaxed">${consejoCuerpo(k, zona)}</p>
      </div>`;
      hoja.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      setTimeout(() => { const b = hoja.querySelector('button[aria-label="Cerrar"]'); if (b) b.focus(); }, 50);
    }
    function cerrarDetalleCuerpo() {
      const h = document.getElementById('hojaCuerpo'); if (h) h.classList.add('hidden');
      document.body.style.overflow = '';
    }
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { const h = document.getElementById('hojaCuerpo'); if (h && !h.classList.contains('hidden')) cerrarDetalleCuerpo(); } });

    // ==================== TARJETAS DE RUTINA (AGRUPACIÓN DE BI-SERIE, TRI-SERIE Y DROP SET) ====================
    function clasificarTipoSerie(tipoRaw) {
      const t = normalizarDia(tipoRaw || 'NORMAL');
      if (t.includes('TRI')) return 'TRISERIE';
      if (t.includes('BI') || t.includes('SUPER')) return 'BISERIE';
      if (t.includes('DROP') || t.includes('DROT')) return 'DROPSET';
      if (t.includes('ASCENDING')) return 'ASCENDING';
      if (t.includes('PIRAMIDE')) return 'PIRAMIDE';
      return 'NORMAL';
    }

    /** Agrupa los ejercicios del día: bi-series de 2, tri-series de 3 y fichas especiales (drop set, ascendente, pirámide). */
    function agruparBloquesDia(ejerciciosDia) {
      const bloques = [];
      let i = 0;
      while (i < ejerciciosDia.length) {
        const actual = ejerciciosDia[i];
        const tipoClasificado = clasificarTipoSerie(actual.tipoEjercicio);

        if (tipoClasificado === 'BISERIE') {
          const itemsGrupo = [{ data: actual, idx: i }];
          if (i + 1 < ejerciciosDia.length && clasificarTipoSerie(ejerciciosDia[i + 1].tipoEjercicio) === 'BISERIE') {
            itemsGrupo.push({ data: ejerciciosDia[i + 1], idx: i + 1 });
            i += 2;
          } else {
            i += 1;
          }
          bloques.push({ tipo: 'GRUPO', subtipo: 'BISERIE', items: itemsGrupo });
        } else if (tipoClasificado === 'TRISERIE') {
          const itemsGrupo = [{ data: actual, idx: i }];
          let k = 1;
          while (k < 3 && (i + k) < ejerciciosDia.length && clasificarTipoSerie(ejerciciosDia[i + k].tipoEjercicio) === 'TRISERIE') {
            itemsGrupo.push({ data: ejerciciosDia[i + k], idx: i + k });
            k++;
          }
          i += k;
          bloques.push({ tipo: 'GRUPO', subtipo: 'TRISERIE', items: itemsGrupo });
        } else if (tipoClasificado === 'DROPSET' || tipoClasificado === 'ASCENDING' || tipoClasificado === 'PIRAMIDE') {
          bloques.push({ tipo: tipoClasificado, item: { data: actual, idx: i } });
          i++;
        } else {
          bloques.push({ tipo: 'NORMAL', item: { data: actual, idx: i } });
          i++;
        }
      }
      return bloques;
    }

    function seleccionarDiaRutina(dia) {
      // v27: fundido cruzado al cambiar de día (no al volver a pintar el mismo día)
      const antes = estadoGlobal.diaSeleccionado, cont = document.getElementById('detalleRutinaDia');
      if (antes && dia && normalizarDia(antes) !== normalizarDia(dia) && cont) fundido(cont, () => seleccionarDiaRutinaBase(dia));
      else seleccionarDiaRutinaBase(dia);
    }
    function seleccionarDiaRutinaBase(dia) {
      estadoGlobal.diaSeleccionado = dia;
      const diaNorm = normalizarDia(dia);

      document.querySelectorAll('.btn-dia-semana').forEach(btn => {
        btn.className = 'btn-dia-semana shrink-0 flex items-center justify-center px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider border transition-all bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800';
      });
      const btnActivo = document.getElementById(`btn-dia-${diaNorm}`);
      if (btnActivo) {
        btnActivo.className = 'btn-dia-semana shrink-0 flex items-center justify-center px-4 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider border transition-all bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20';
      }

      const ejerciciosDia = estadoGlobal.rutinaActual.filter(r => normalizarDia(r.dia) === diaNorm);
      actualizarEstadoSubida();
      const contenedor = document.getElementById('detalleRutinaDia');
      const contador = document.getElementById('contadorProgresoRutina');
      if (!contenedor || !contador) return;

      if (ejerciciosDia.length === 0) {
        contador.innerText = `${dia}: Descanso`;
        contenedor.innerHTML = `
          <div class="py-8 px-4 text-center">
            <p class="text-emerald-400 font-bold text-sm sm:text-base mb-1">${ico('bed', 'w-4 h-4')} Día de Descanso / Recuperación Activa</p>
            <p class="text-slate-400 text-xs">No tienes ejercicios programados para el día ${dia}. Mantén tu hidratación y nutrición al día.</p>
          </div>
        `;
        return;
      }

      const hoyKey = fechaLocalISO();
      const userId = estadoGlobal.user ? estadoGlobal.user.id : 'COACH';
      const basesDia = basesEjerciciosDia(ejerciciosDia);
      const kp = (idx, campo) => diaNorm + '|' + basesDia[idx] + '::' + campo;
      let completados = 0;

      // 1. Contar ejercicios completados del día
      ejerciciosDia.forEach((r, idx) => {
        if (leerProg(kp(idx, 'ok')) === 'true') { completados++; return; }
        const nS = cuantasSeries(r);
        let hechas = 0;
        for (let n = 1; n <= nS; n++) if (leerProg(kp(idx, 's' + n + '_ok')) === 'true') hechas++;
        if (nS > 0 && hechas >= nS) completados++;
      });

      // 2. Agrupar automáticamente Bi-Series (de 2 en 2) y Tri-Series (de 3 en 3)
      const bloques = agruparBloquesDia(ejerciciosDia);

      // 3. Renderizar cada bloque según su diseño visual
      const tarjetasHTML = bloques.map(bloque => {
        
        // ==================== CASO A: CONTENEDOR DE BI-SERIE O TRI-SERIE ====================
        if (bloque.tipo === 'GRUPO') {
          const esTri = bloque.subtipo === 'TRISERIE';
          const tituloGrupo = esTri ? 'TRI-SERIE (3 EJERCICIOS SEGUIDOS)' : 'SÚPER SERIE / BI-SERIE (2 EJERCICIOS)';
          const badgeGrupo = esTri ? '' + ico('flame', 'w-4 h-4') + ' TRI-SERIE' : '' + ico('zap', 'w-4 h-4') + ' SÚPER SERIE';
          const colorBorde = esTri ? 'border-purple-500/70 shadow-purple-500/10' : 'border-emerald-500/80 shadow-emerald-500/10';
          const colorBadge = esTri ? 'bg-purple-500 text-slate-950' : 'bg-emerald-400 text-slate-950';

          const musculosUnicos = [...new Set(bloque.items.map(it => it.data.musculo))].join(' + ');
          const seriesGrupo = bloque.items[0].data.serie || 3;
          
          const ultimoItem = bloque.items[bloque.items.length - 1].data;
          const descansoFinal = parseInt(ultimoItem.descanso) || 90;

          const subTarjetasHTML = bloque.items.map((it, pos) => {
            const r = it.data;
            const idx = it.idx;
            const storageKey = kp(idx, 'ok');
            const loadStorageKey = kp(idx, 'carga');
            const estaMarcado = leerProg(storageKey) === 'true';
            const pesoAnterior = leerProg(loadStorageKey) || '';
            const esUltimo = pos === bloque.items.length - 1;

            return `
              <div class="border ${estaMarcado ? 'border-emerald-500/50 bg-emerald-950/10 opacity-75' : 'bg-slate-900/95 border-slate-800'} rounded-xl p-3.5 transition-all">
                <div class="flex justify-between items-start gap-3">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-black text-xs flex items-center justify-center">${pos + 1}.</span>
                      <h5 class="text-sm sm:text-base font-black text-white tracking-wide uppercase ${estaMarcado ? 'line-through text-slate-400' : ''}">${escHtml(r.ejercicio)}</h5>
                    </div>
                    <div class="pl-8">${chipTecnica(r)}</div>
                  </div>
                  <button aria-label="Marcar ejercicio como completado" onclick="alternarCheckEjercicio('${storageKey}', ${idx})" 
                    class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base transition-all shrink-0 ${estaMarcado ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-emerald-500'}">
                    ✓
                  </button>
                </div>

                ${gifEj(r)}

                ${filaEspecs(r, parseInt(r.descanso) || 0)}
                ${tablaSeries(r, idx, kp, diaNorm)}
              </div>

              ${!esUltimo ? `
                <div class="flex items-center gap-3 py-1.5 pl-6">
                  <div class="flex flex-col items-center text-emerald-400 font-black text-sm leading-none">
                    <span>│</span>
                    <span>▼</span>
                  </div>
                  <span class="text-[11px] uppercase tracking-widest font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-0.5 rounded-full">
                    SEGUIDO DE (0s descanso - Pasar de inmediato)
                  </span>
                </div>
              ` : ''}
            `;
          }).join('');

          return `
            <div class="relative bg-slate-950/90 border-2 ${colorBorde} rounded-2xl p-4 sm:p-5 mb-5 shadow-xl">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-800">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="${colorBadge} text-[11px] font-black uppercase px-2.5 py-1 rounded-md tracking-wider flex items-center gap-1">
                    ${badgeGrupo} 
                    <button aria-label="Ver explicación" onclick="mostrarAyudaGym('${esTri ? 'TRISERIE' : 'BISERIE'}')" class="bg-black/20 text-current rounded-full px-1.5 py-0.5 text-[11px] transition hover:bg-black/40">?</button>
                </span>
                  <h4 class="text-xs sm:text-sm font-black text-white uppercase tracking-wider">${tituloGrupo} - <span class="text-emerald-400">${escHtml(musculosUnicos)}</span></h4>
                </div>
                <span class="bg-slate-900 text-slate-300 border border-slate-700 px-3 py-1 rounded-lg text-xs font-extrabold">${ico('hash', 'w-4 h-4')} ${escHtml(seriesGrupo)} Series Totales</span>
              </div>

              <div>${subTarjetasHTML}</div>

              <div class="mt-4 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div class="text-xs font-extrabold text-white uppercase tracking-wider">
                  ${ico('timer', 'w-4 h-4')} DESCANSAR TRAS ${esTri ? 'TRI-SERIE' : 'SÚPER SERIE'}: <span class="text-emerald-400 text-sm">${descansoFinal}s</span>
                </div>
                <button onclick="iniciarCronometro(${descansoFinal})" 
                  class="w-full sm:w-auto bg-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 border border-emerald-500/50 font-extrabold text-xs px-4 py-2 rounded-xl transition">
                  Iniciar Cronómetro (${descansoFinal}s)
                </button>
              </div>
            </div>
          `;
        }

        // ==================== CASO B: TARJETAS ESPECIALES (DROP SET, ASCENDING, PIRAMIDE) ====================
        if (bloque.tipo === 'DROPSET' || bloque.tipo === 'ASCENDING' || bloque.tipo === 'PIRAMIDE') {
          const r = bloque.item.data;
          const idx = bloque.item.idx;
          const storageKey = kp(idx, 'ok');
          const estaMarcado = leerProg(storageKey) === 'true';
          const segDescanso = parseInt(r.descanso) || 90;

          // Si es Pirámide, forzamos 5 fases por defecto si el coach no ingresó las reps separadas por guiones
          const repsPartes = String(r.repeticiones || '').split(/[-/,]+/).map(s => s.trim()).filter(Boolean);
          const caidasReps = repsPartes.length >= 2 ? repsPartes : (bloque.tipo === 'PIRAMIDE' ? ['12', '10', '8', '10', '12'] : ['8', '10', '12']);

          // Configurador Dinámico de Estilos y Textos según el Tipo
          let config = { colorBorde: 'border-rose-500/50', badgeBg: 'bg-rose-500/20 text-rose-400 border-rose-500/40', titulo: '' + ico('trending-down', 'w-4 h-4') + ' DROP SET (BAJANDO PESO)', etiquetaPaso: 'Caída', colorTextoPaso: 'text-rose-400', txtSecundario: 'Bajar Peso' };
          
          if (bloque.tipo === 'ASCENDING') {
            config = { colorBorde: 'border-amber-500/50', badgeBg: 'bg-amber-500/20 text-amber-400 border-amber-500/40', titulo: '' + ico('trending-up', 'w-4 h-4') + ' ASCENDING SERIES (SUBIENDO PESO)', etiquetaPaso: 'Serie', colorTextoPaso: 'text-amber-400', txtSecundario: 'Subir Peso' };
          } else if (bloque.tipo === 'PIRAMIDE') {
            config = { colorBorde: 'border-blue-500/50', badgeBg: 'bg-blue-500/20 text-blue-400 border-blue-500/40', titulo: '' + ico('arrow-up-down', 'w-4 h-4') + ' PIRÁMIDE COMPLETA', etiquetaPaso: 'Fase', colorTextoPaso: 'text-blue-400', txtSecundario: 'Ajustar Peso' };
          }

          // v22: S series × P partes, con el peso sugerido de cada parte (±20 %, redondeado a 2,5 kg)
          const P = caidasReps.length, S = cuantasSeries(r);
          const apEsp = pesoAprobado(diaNorm, baseSinCopia(basesDia[idx]));   // v24
          const lect = lectoresParte(campo => kp(idx, campo), diaNorm, apEsp ? apEsp.kg : 0, P);
          let filasDropHTML = '';
          for (let n = 1; n <= S; n++) {
            if (S > 1) filasDropHTML += `<p class="text-[11px] font-black uppercase tracking-wider text-slate-400 mt-2">Serie ${n} de ${S}</p>`;
            filasDropHTML += caidasReps.map((repNum, dropIdx) => {
              const d = dropIdx + 1, g = indiceParte(n, d, P);
              const dropLoadKey = kp(idx, 'carga_d' + g);
              const dropCheckKey = kp(idx, 'ok_d' + g);
              const pesoDrop = leerProg(dropLoadKey) || '';
              const checkDrop = leerProg(dropCheckKey) === 'true';
              const et = etiquetaParte(bloque.tipo, caidasReps, d);
              const sug = sugeridoParte(bloque.tipo, caidasReps, n, d, lect.leer, lect.pasada);
              return `
              <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-950/90 border ${checkDrop ? 'border-emerald-500/50' : 'border-slate-800'} px-3 py-2.5 rounded-xl text-xs">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-extrabold ${config.colorTextoPaso}">Parte ${d}:</span>
                  <span class="font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800">${escHtml(repNum)} reps</span>
                  <span class="text-[11px] font-bold inline-flex items-center gap-1 ${et.color}">${ico(et.icono, 'w-3.5 h-3.5')} ${et.texto}</span>
                  ${sug && !pesoDrop ? `<span class="text-[11px] font-semibold text-slate-400">· sugerido <b class="text-slate-200">${escHtml(kgTxt(String(sug)))}</b></span>` : ''}
                </div>
                <div class="flex items-center gap-2">
                  ${d === 1 && repsNum(repNum) > 0 ? `<input type="number" inputmode="numeric" min="0" max="99" value="${escHtml(leerProg(kp(idx, 'reps_d' + g)) || '')}" placeholder="${repsNum(repNum)}"
                    aria-label="Repeticiones hechas en la parte 1${S > 1 ? ' de la serie ' + n : ''} (vacío = ${repsNum(repNum)})" onchange="guardarRepsSerie('${kp(idx, 'reps_d' + g)}', this.value)"
                    class="w-12 p-1 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold text-center text-xs placeholder:text-slate-400">` : ''}
                  <input type="text" inputmode="decimal" value="${escHtml(pesoDrop)}" placeholder="${sug ? escHtml(String(sug).replace('.', ',')) + ' kg' : 'kg'}" aria-label="Peso de la parte ${d}${S > 1 ? ' de la serie ' + n : ''}"
                    onchange="guardarCargaEjercicio('${dropLoadKey}', this.value); seleccionarDiaRutina(estadoGlobal.diaSeleccionado)"
                    class="w-20 p-1 bg-slate-900 border border-slate-700 rounded-lg text-emerald-400 font-bold text-center text-xs placeholder:text-slate-500">
                  <button aria-label="Marcar la parte ${d}${S > 1 ? ' de la serie ' + n : ''}" onclick="alternarCheckSubDrop('${dropCheckKey}', '${storageKey}', ${P * S}, '${dropLoadKey}', '${sug || ''}')"
                    class="px-2.5 py-1 rounded-lg font-bold border transition ${checkDrop ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-900 text-slate-400 border-slate-700'}">
                    [✓]
                  </button>
                </div>
              </div>`;
            }).join('');
          }

          return `
            <div class="bg-slate-900 border-2 ${estaMarcado ? 'border-emerald-500/60 opacity-75' : config.colorBorde} rounded-2xl p-4 sm:p-5 mb-5 shadow-lg">
              <div class="flex justify-between items-start gap-3 mb-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[11px] uppercase font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-md">${escHtml(r.musculo)}</span>
                    <span class="text-[11px] uppercase font-black px-2.5 py-0.5 ${config.badgeBg} rounded-md flex items-center gap-1">
                      ${config.titulo} 
                      <button aria-label="Ver explicación" onclick="mostrarAyudaGym('${bloque.tipo}')" class="bg-black/20 text-current rounded-full px-1.5 py-0.5 text-[11px] transition hover:bg-black/40">?</button>
                    </span>
                  </div>
                  <h4 class="text-base sm:text-lg font-black text-white mt-1.5 tracking-wide uppercase ${estaMarcado ? 'line-through text-slate-400' : ''}">${escHtml(r.ejercicio)}</h4>
                  ${chipTecnica(r)}
                </div>
                <button aria-label="Marcar ejercicio como completado" onclick="alternarCheckEjercicio('${storageKey}', ${idx})" 
                  class="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-lg transition-all shrink-0 ${estaMarcado ? 'bg-emerald-500 text-slate-950 shadow-lg' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-emerald-500'}">
                  ✓
                </button>
              </div>

              ${gifEj(r)}

              ${filaEspecs(r, segDescanso, 'Series')}

              <div class="space-y-2 mt-2 pt-3 border-t border-slate-800">
                ${avisoAprobado(apEsp)}
                <p class="text-xs text-slate-400 font-semibold">${ico('arrow-down', 'w-4 h-4')} Cada serie tiene ${caidasReps.length} partes seguidas. El peso sugerido se calcula desde la parte 1; anota el que usaste de verdad:</p>
                ${filasDropHTML}
              </div>
            </div>
          `;
        }

        // ==================== CASO C: EJERCICIO NORMAL INDIVIDUAL ====================
        const r = bloque.item.data;
        const idx = bloque.item.idx;
        const storageKey = kp(idx, 'ok');
        const loadStorageKey = kp(idx, 'carga');
        const estaMarcado = leerProg(storageKey) === 'true';
        const pesoAnterior = leerProg(loadStorageKey) || '';
        const segDescanso = parseInt(r.descanso) || 0;

        return `
          <div class="border ${estaMarcado ? 'border-emerald-500/50 bg-emerald-950/10 opacity-75' : 'bg-slate-900 border-slate-800'} rounded-2xl p-4 mb-4 transition-all shadow-md">
            <div class="flex justify-between items-start gap-3 mb-2">
              <div class="flex items-start gap-3 min-w-0">
                <div class="min-w-0">
                  <span class="text-[11px] uppercase font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-md">${escHtml(r.musculo)}</span>
                  <h4 class="text-base sm:text-lg font-black text-white mt-1 tracking-wide uppercase ${estaMarcado ? 'line-through text-slate-400' : ''}">${escHtml(r.ejercicio)}</h4>
                  ${chipTecnica(r)}
                </div>
              </div>
              <button aria-label="Marcar ejercicio como completado" onclick="alternarCheckEjercicio('${storageKey}', ${idx})" 
                class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-all shrink-0 ${estaMarcado ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-95' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-emerald-500'}">
                ✓
              </button>
            </div>

            ${gifEj(r)}

            ${filaEspecs(r, segDescanso)}

            ${tablaSeries(r, idx, kp, diaNorm)}
          </div>
        `;
      });

      const porcentaje = Math.round((completados / ejerciciosDia.length) * 100);
      contador.innerText = `${dia}: ${completados}/${ejerciciosDia.length} (${porcentaje}%)`;

      contenedor.innerHTML = lineaDeTiempoRutina(bloques, tarjetasHTML, ejerciciosDia, kp, diaNorm, dia);
      activarGifsEnPantalla();
      precargarDetallesDia();
    }

    // ==================== v18 · RUTINA EN LÍNEA DE TIEMPO ====================
    // Lo hecho queda arriba (resumido y tachado), el ejercicio actual abierto y lo que falta abajo (resumido).
    // Al tocar un resumen se abre la tarjeta completa de siempre (mismas casillas y registros).
    const rutinaAbierta = {};   // 'DIA|n' → true/false si el alumno abrió o cerró ese bloque a mano
    function alternarBloqueRutina(diaNorm, bi, abierto) {
      rutinaAbierta[diaNorm + '|' + bi] = !abierto;
      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
    }
    /** Avance de un ejercicio: series hechas / total (drop set y pirámide cuentan sus fases). */
    function avanceItemRutina(it, kp, tipo) {
      const r = it.data, idx = it.idx;
      if (tipo === 'DROPSET' || tipo === 'ASCENDING' || tipo === 'PIRAMIDE') {
        const fases = fasesEspeciales(r, tipo).length * cuantasSeries(r);   // v22: series × partes
        let h = 0; for (let d = 1; d <= fases; d++) if (leerProg(kp(idx, 'ok_d' + d)) === 'true') h++;
        const ok = leerProg(kp(idx, 'ok')) === 'true';
        return { hechas: ok ? fases : h, total: fases, ok: ok || h >= fases };
      }
      const total = cuantasSeries(r);
      let h = 0; for (let n = 1; n <= total; n++) if (leerProg(kp(idx, 's' + n + '_ok')) === 'true') h++;
      const ok = leerProg(kp(idx, 'ok')) === 'true';
      return { hechas: ok ? total : h, total: total, ok: ok || h >= total };
    }
    function fasesEspeciales(r, tipo) {
      const partes = String(r.repeticiones || '').split(/[-/,]+/).map(x => x.trim()).filter(Boolean);
      return partes.length >= 2 ? partes : (tipo === 'PIRAMIDE' ? ['12', '10', '8', '10', '12'] : ['8', '10', '12']);
    }

    // ==================== v22 · SERIES ESPECIALES POR PARTES ====================
    // Una serie especial = P partes seguidas (drop set, ascendente, pirámide). Si el coach pone S series,
    // se repiten las P partes S veces. Claves: carga_d{g} / ok_d{g}, con g = (serie − 1) × P + parte;
    // así la serie 1 usa las mismas claves de siempre y el servidor ya las cuenta para marcas y progreso.
    const indiceParte = (n, d, P) => (n - 1) * P + d;
    const repsNum = x => { const m = /\d+/.exec(String(x || '')); return m ? +m[0] : NaN; };
    const numKg = v => { const n = parseFloat(String(v || '').replace(',', '.')); return n > 0 ? n : 0; };
    const redondear25 = x => Math.max(2.5, Math.round(x / 2.5) * 2.5);
    /** Cuánto cambia el peso de la parte d respecto a la anterior: drop −20 %, ascendente +20 %,
     *  pirámide según las repeticiones (menos reps → +20 %, más reps → −20 %, iguales → mismo peso). */
    function factorParte(tipo, partes, d) {
      if (d <= 1) return 1;
      if (tipo === 'DROPSET') return 0.8;
      if (tipo === 'ASCENDING') return 1.2;
      const a = repsNum(partes[d - 2]), b = repsNum(partes[d - 1]);
      if (isNaN(a) || isNaN(b) || a === b) return 1;
      return b < a ? 1.2 : 0.8;
    }
    /** Peso sugerido (kg, número) de la parte d de la serie n. leer(campo) = lo anotado hoy; pasada(campo) = semana pasada. */
    function sugeridoParte(tipo, partes, n, d, leer, pasada) {
      const P = partes.length;
      if (d === 1) {
        for (let m = n; m >= 1; m--) { const v = numKg(leer('carga_d' + indiceParte(m, 1, P))); if (v) return v; }
        return numKg(pasada('carga_d' + indiceParte(n, 1, P))) || numKg(pasada('carga_d1'));
      }
      const prev = numKg(leer('carga_d' + indiceParte(n, d - 1, P))) || sugeridoParte(tipo, partes, n, d - 1, leer, pasada);
      return prev ? redondear25(prev * factorParte(tipo, partes, d)) : 0;
    }
    /** Etiqueta de la parte: «Peso inicial», «Baja 20 %», «Sube 20 %» o «Mismo peso». */
    function etiquetaParte(tipo, partes, d) {
      if (d === 1) return { texto: 'Peso inicial', icono: 'dumbbell', clase: 'bg-slate-800 text-slate-200 border-slate-700', color: 'text-slate-300' };
      const f = factorParte(tipo, partes, d);
      if (f > 1) return { texto: 'Sube 20 %', icono: 'trending-up', clase: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', color: 'text-emerald-300' };
      if (f < 1) return { texto: 'Baja 20 %', icono: 'trending-down', clase: 'bg-rose-500/15 text-rose-300 border-rose-500/40', color: 'text-rose-300' };
      return { texto: 'Mismo peso', icono: 'equal', clase: 'bg-sky-500/15 text-sky-300 border-sky-500/40', color: 'text-sky-300' };
    }
    /** Lectores para sugeridoParte a partir de la función de claves del día. */
    function lectoresParte(kpIdx, diaNorm, kgAprobado, P) {
      // v24: si el coach aprobó un peso, es el punto de partida de la parte 1 (en vez del de la semana pasada)
      const esParte1 = campo => { const m = /^carga_d(\d+)$/.exec(campo); return !!(m && P && (+m[1] - 1) % P === 0); };
      return {
        leer: campo => leerProg(kpIdx(campo)) || '',
        pasada: campo => (kgAprobado && esParte1(campo)) ? String(kgAprobado) : (valorSemanaPasada(diaNorm, txtClave(kpIdx(campo))) || '')
      };
    }
    /** Último kg anotado en un ejercicio (esta semana) o el de la semana pasada. */
    function kgReferencia(it, kp, diaNorm) {
      const idx = it.idx, total = cuantasSeries(it.data);
      for (let n = total; n >= 1; n--) { const v = leerProg(kp(idx, 's' + n + '_peso')); if (v) return { kg: v, pasada: false }; }
      const c = leerProg(kp(idx, 'carga')) || leerProg(kp(idx, 'carga_d1'));
      if (c) return { kg: c, pasada: false };
      const ant = valorSemanaPasada(diaNorm, txtClave(kp(idx, 's1_peso'))) || valorSemanaPasada(diaNorm, txtClave(kp(idx, 'carga')));
      return ant ? { kg: ant, pasada: true } : null;
    }
    const kgTxt = v => /kg/i.test(String(v)) ? String(v) : String(v) + ' kg';

    function lineaDeTiempoRutina(bloques, tarjetas, ejerciciosDia, kp, diaNorm, dia) {
      let seriesHechas = 0, seriesTotal = 0, segundos = 0, ejHechos = 0;
      const info = bloques.map(b => {
        const items = b.tipo === 'GRUPO' ? b.items : [b.item];
        const tipoItem = b.tipo === 'GRUPO' ? 'NORMAL' : b.tipo;
        const av = items.map(it => avanceItemRutina(it, kp, tipoItem));
        av.forEach((a, i) => {
          seriesHechas += a.hechas; seriesTotal += a.total; if (a.ok) ejHechos++;
          if (!a.ok) segundos += (a.total - a.hechas) * (40 + (b.tipo === 'GRUPO' ? 0 : (parseInt(items[i].data.descanso) || 60)));
        });
        if (b.tipo === 'GRUPO') segundos += Math.max(0, ...av.map(a => a.total - a.hechas)) * (parseInt(items[items.length - 1].data.descanso) || 90);
        return { items, av, hecho: av.every(a => a.ok), enCurso: av.some(a => a.hechas > 0) };
      });
      const actual = info.findIndex(x => !x.hecho);
      const pct = seriesTotal ? Math.round(seriesHechas / seriesTotal * 100) : 0;
      const minutos = Math.max(1, Math.round(segundos / 60));
      const c = 2 * Math.PI * 27;
      const soloLectura = !!(estadoGlobal.progLocal && estadoGlobal.progLocal.soloLectura) || esCoach();
      const resumen = `
        <div class="flex items-center gap-4 mb-4">
          <div class="relative w-16 h-16 shrink-0" role="img" aria-label="${pct}% de las series hechas">
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" stroke="#1e293b" stroke-width="7" fill="none"/>
              <circle cx="32" cy="32" r="27" stroke="#10b981" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg>
            <span class="absolute inset-0 flex items-center justify-center text-sm font-black text-white">${pct}%</span>
          </div>
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">${escHtml(dia)}</p>
            <p class="text-lg font-black text-white leading-tight">${ejHechos} de ${ejerciciosDia.length} ejercicios</p>
            <p class="text-xs text-slate-400">${seriesHechas} de ${seriesTotal} series${actual >= 0 ? ' · quedan ~' + minutos + ' min' : ' · ¡día completo!'}</p>
          </div>
          ${(() => { const sz = seriesPorZona(ejerciciosDia), zs = Object.keys(sz);   // v24: músculos del día
            return zs.length ? `<div class="ml-auto shrink-0">${svgMapaMuscular(intensidadesDe(sz), sexoDibujo(esCoach() ? (estadoGlobal.checkinsCoach || {}).idAlumno : ''), 40, 'Músculos del día: ' + nombresZonas(zs).join(', '))}</div>` : ''; })()}
        </div>
        ${!soloLectura && actual >= 0 ? `<button type="button" data-vuelo-guiado onclick="abrirModoGuiado()" class="w-full mb-5 min-h-[52px] rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>${seriesHechas ? 'Continuar en modo guiado' : 'Empezar en modo guiado'}</button>` : ''}`;

      const filas = bloques.map((b, bi) => {
        const x = info[bi];
        const clave = diaNorm + '|' + bi;
        const abierto = clave in rutinaAbierta ? rutinaAbierta[clave] : bi === actual;
        const estado = x.hecho ? 'ok' : bi === actual ? 'ahora' : 'pend';
        const nodo = estado === 'ok'
          ? `<span class="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center">${ico('check', 'w-4 h-4')}</span>`
          : estado === 'ahora'
            ? '<span class="w-8 h-8 rounded-full bg-slate-950 border-[3px] border-amber-400 flex items-center justify-center"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span></span>'
            : '<span class="block w-8 h-8 rounded-full bg-slate-950 border-2 border-slate-700"></span>';
        const linea = bi < bloques.length - 1 ? '<span class="absolute left-[15px] top-9 -bottom-3 w-0.5 bg-slate-800" aria-hidden="true"></span>' : '';
        let cuerpo;
        if (abierto) {
          // Abierto: la tarjeta usa todo el ancho (en el celular no se aprieta); el punto queda en la fila de arriba
          const cab = estado !== 'ahora'
            ? `<button type="button" onclick="alternarBloqueRutina('${diaNorm}', ${bi}, true)" aria-expanded="true" class="text-xs font-bold text-slate-400 hover:text-white inline-flex items-center gap-1 min-h-[36px]">${ico('chevrons-down', 'w-4 h-4')} Resumir</button>`
            : `<span class="text-[11px] font-black text-amber-300 tracking-wider">AHORA</span>`;
          return `<li class="relative"><div class="flex items-center gap-3 mb-2">${nodo}${cab}</div>${tarjetas[bi]}</li>`;
        } else {
          const nombres = x.items.map(it => it.data.ejercicio).join(' + ');
          const etiqueta = b.tipo === 'GRUPO' ? (b.subtipo === 'TRISERIE' ? 'Tri-serie · ' : 'Súper serie · ') : b.tipo === 'DROPSET' ? 'Drop set · ' : b.tipo === 'PIRAMIDE' ? 'Pirámide · ' : b.tipo === 'ASCENDING' ? 'Ascendente · ' : '';
          const r0 = x.items[0].data;
          const ref = kgReferencia(x.items[0], kp, diaNorm);
          const hechas = x.av.reduce((t, a) => t + a.hechas, 0), total = x.av.reduce((t, a) => t + a.total, 0);
          const sub = estado === 'ok'
            ? `${escHtml(String(r0.serie || ''))} × ${escHtml(String(r0.repeticiones || ''))}${ref && !ref.pasada ? ' · ' + escHtml(kgTxt(ref.kg)) : ''} · hecho`
            : x.enCurso ? `En curso · ${hechas} de ${total} series`
              : `${escHtml(String(r0.serie || ''))} × ${escHtml(String(r0.repeticiones || ''))}${ref ? (ref.pasada ? ' · semana pasada ' : ' · ') + escHtml(kgTxt(ref.kg)) : ''}`;
          const mini = r0.media ? `<img src="${urlMini(r0.media)}" alt="" loading="lazy" decoding="async" class="w-11 h-11 rounded-xl bg-white object-contain shrink-0">` : `<span class="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">${ico('dumbbell', 'w-5 h-5')}</span>`;
          cuerpo = `<button type="button" onclick="alternarBloqueRutina('${diaNorm}', ${bi}, false)" aria-expanded="false"
            class="w-full flex items-center gap-3 p-2.5 min-h-[64px] rounded-2xl text-left border transition ${estado === 'ok' ? 'bg-emerald-500/5 border-emerald-500/25' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}">
            ${mini}
            <span class="flex-1 min-w-0">
              <span class="block text-sm font-extrabold leading-snug line-clamp-2 ${estado === 'ok' ? 'text-slate-300 line-through decoration-slate-600' : 'text-white'}">${escHtml(etiqueta)}${escHtml(nombres)}</span>
              <span class="block text-xs ${estado === 'ok' ? 'text-emerald-300' : x.enCurso ? 'text-amber-300' : 'text-slate-400'}">${sub}</span>
            </span>
            ${ico('chevron-right', 'w-5 h-5 text-slate-500 shrink-0')}
          </button>`;
        }
        return `<li class="relative pl-11">${linea}<span class="absolute left-0 top-3">${nodo}</span>${cuerpo}</li>`;
      }).join('');
      return resumen + `<ol class="space-y-3" aria-label="Ejercicios de ${escHtml(dia)}">${filas}</ol>`;
    }

    function alternarCheckEjercicio(storageKey, idx) {
      const actual = leerProg(storageKey) === 'true';
      escribirProg(storageKey, actual ? 'false' : 'true');
      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
    }
    function alternarCheckSubDrop(dropCheckKey, mainStorageKey, totalDrops, cargaKey, sugerido) {
      const actual = leerProg(dropCheckKey) === 'true';
      escribirProg(dropCheckKey, actual ? 'false' : 'true');
      if (!actual && cargaKey && sugerido && !leerProg(cargaKey)) escribirProg(cargaKey, String(sugerido));   // v22
      const base = dropCheckKey.replace(/_d\d+$/, '');
      let todas = true;
      for (let d = 1; d <= totalDrops; d++) { if (leerProg(base + '_d' + d) !== 'true') todas = false; }
      escribirProg(mainStorageKey, todas ? 'true' : 'false');
      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
      if (!actual && todas) evaluarPorClave(mainStorageKey);   // v24
    }
        // ==================== FILA DE ESPECIFICACIONES ====================
    // Reemplaza los chips sueltos por una tabla compacta de 4 columnas.
    // ==================== v22 · TEMPO FÁCIL DE ENTENDER ====================
    // Orden del coach: bajada (excéntrica) · pausa abajo · subida (concéntrica) · pausa arriba. «X» = explosivo.
    function tempoPartes(r) {
      const v = x => { const t = String(x === undefined || x === null ? '' : x).trim().toUpperCase(); return t === 'X' ? 'X' : (parseFloat(t.replace(',', '.')) || 0); };
      return [v(r.excentrica), v(r.pausaExcentrica), v(r.concentrica), v(r.pausaConcentrica)];
    }
    const tieneTempo = r => tempoPartes(r).some(x => x === 'X' || x > 0);
    const segTempo = x => x === 'X' ? 1 : x;
    const TEMPO_FASES = [
      { et: 'Bajas', ic: 'arrow-down', voz: 'Baja' }, { et: 'Pausa abajo', ic: 'pause', voz: 'Pausa' },
      { et: 'Subes', ic: 'arrow-up', voz: 'Sube' }, { et: 'Pausa arriba', ic: 'pause', voz: 'Pausa' }];
    /** Fila de 4 etiquetas: «↓ 2 s Bajas · ⏸ 0 s Pausa abajo · ↑ 1 s Subes · ⏸ 0 s Pausa arriba». */
    function chipsTempo(r) {
      if (!tieneTempo(r)) return '';
      const t = tempoPartes(r);
      const total = t.reduce((a, x) => a + segTempo(x), 0);
      return `<div class="mb-3">
        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tempo · cada repetición dura ${Math.round(total * 10) / 10} s
          <button aria-label="Qué es el tempo" onclick="mostrarAyudaGym('TEMPO')" class="ml-1 bg-amber-500/20 text-amber-400 rounded-full px-1.5 normal-case">?</button></p>
        <div class="grid grid-cols-4 gap-1.5">${t.map((x, i) => `
          <div class="rounded-lg border px-1 py-1.5 text-center ${x === 0 ? 'border-slate-800 bg-slate-950 text-slate-500' : 'border-amber-500/30 bg-amber-500/10 text-amber-200'}">
            <div class="flex items-center justify-center gap-1 text-sm font-black">${ico(TEMPO_FASES[i].ic, 'w-3.5 h-3.5')}${x === 'X' ? 'Rápido' : x + ' s'}</div>
            <div class="text-[11px] font-semibold leading-tight">${TEMPO_FASES[i].et}</div>
          </div>`).join('')}</div></div>`;
    }

    function filaEspecs(r, segDescanso, etiquetaSeries) {
      const tempo = `${r.excentrica || 0}-${r.pausaExcentrica || 0}-${r.concentrica || 0}-${r.pausaConcentrica || 0}`;
      const desc = (r.descanso !== undefined && r.descanso !== '') ? r.descanso : 0;
      const cel = (et, val) => `
        <div class="px-0.5 sm:px-1 py-2 text-center min-w-0">
          <p class="text-[11px] font-bold text-slate-400 uppercase tracking-tight sm:tracking-wider leading-tight">${et}</p>
          <div class="mt-0.5 leading-none">${val}</div>
        </div>`;
      return `
        <div class="grid grid-cols-4 divide-x divide-slate-800 bg-slate-950 border border-slate-800 rounded-xl mb-3 overflow-hidden">
          ${cel(etiquetaSeries || 'Series', `<span class="text-sm font-black text-white">${escHtml(String(r.serie || '-'))}</span>`)}
          ${cel('Reps', `<span class="text-sm font-black text-white">${escHtml(String(r.repeticiones || '-'))}</span>`)}
          ${cel('Tempo', tieneTempo(r) ? `<span class="text-xs font-mono font-black text-amber-300">${tempo}</span>` : '<span class="text-sm font-black text-slate-500">—</span>')}
          ${cel('Descanso', `<button onclick="iniciarCronometro(${segDescanso > 0 ? segDescanso : 60})" title="Iniciar este descanso" class="text-sm font-black text-emerald-400 underline decoration-emerald-500/40 underline-offset-2">${escHtml(String(desc))}s</button>`)}
        </div>${chipsTempo(r)}`;
    }

    // ==================== REGISTRO POR SERIE ====================
    // Claves: DIA|EJERCICIO::s1_peso y DIA|EJERCICIO::s1_ok (una pareja por serie)
    const NUM_SERIES_MAX = 12;
    function cuantasSeries(r) {
      const n = parseInt(r && r.serie);
      return Math.max(1, Math.min(NUM_SERIES_MAX, isNaN(n) ? 1 : n));
    }

    /** Qué registró el alumno la semana anterior en esa misma casilla. */
    function valorSemanaPasada(diaNorm, clave) {
      const sems = estadoGlobal.semanas || [];
      const actual = infoSemana(fechaLocalISO()).semanaISO;
      for (let i = sems.length - 1; i >= 0; i--) {
        const s = sems[i];
        if (!s || !s.semanaISO || s.semanaISO >= actual) continue;
        const reg = (s.registros || []).find(x => normalizarDia(x.dia) === diaNorm && txtClave(x.clave) === clave);
        if (reg && reg.valor && reg.valor !== 'true') return String(reg.valor);
      }
      return '';
    }
    const txtClave = c => String(c || '').split('|').pop();

    // ==================== v24 · PROGRESIÓN CON APROBACIÓN DEL COACH ====================
    // · Cada serie guarda las reps hechas solo si el alumno las cambia (vacío = hizo las programadas).
    // · +3 reps en TODAS las series → la app pregunta si respetó el tempo y avisa al coach («puede subir»).
    // · 3 sesiones seguidas sin llegar a las reps → aviso automático al coach («estancado», −10 %).
    // · Lo que el coach aprueba es el peso sugerido hasta que el alumno entrena ese ejercicio con él.
    const TIPOS_ESPECIALES = ['DROPSET', 'ASCENDING', 'PIRAMIDE'];
    const baseSinCopia = b => String(b || '').split('~')[0];
    /** Reps programadas: { min, max } (en las especiales, la parte 1). null si no son un número (tiempo, «al fallo»). */
    function objetivoReps(r) {
      const tipo = clasificarTipoSerie(r.tipoEjercicio);
      const txt = String(r.repeticiones || '');
      if (/seg|min|fallo|amrap|\d\s*s\b|"|'/i.test(txt)) return null;
      if (TIPOS_ESPECIALES.includes(tipo)) {
        const n = repsNum(fasesEspeciales(r, tipo)[0]);
        return n > 0 ? { min: n, max: n, tipo, P: fasesEspeciales(r, tipo).length } : null;
      }
      const nums = (txt.match(/\d+/g) || []).map(Number).filter(n => n > 0 && n < 100);
      return nums.length ? { min: Math.min(...nums), max: Math.max(...nums), tipo } : null;
    }
    /** Clave de las reps de la serie n (en las especiales, la parte 1 de esa serie). */
    function claveReps(kpIdx, obj, n) {
      return obj && TIPOS_ESPECIALES.includes(obj.tipo) ? kpIdx('reps_d' + indiceParte(n, 1, obj.P)) : kpIdx('s' + n + '_reps');
    }
    function clavePesoSerie(kpIdx, obj, n) {
      return obj && TIPOS_ESPECIALES.includes(obj.tipo) ? kpIdx('carga_d' + indiceParte(n, 1, obj.P)) : kpIdx('s' + n + '_peso');
    }
    function claveOkSerie(kpIdx, obj, n) {
      return obj && TIPOS_ESPECIALES.includes(obj.tipo) ? kpIdx('ok_d' + indiceParte(n, 1, obj.P)) : kpIdx('s' + n + '_ok');
    }
    /** Fecha (AAAA-MM-DD) del día diaNorm en la semana ISO «2026-W48». */
    function fechaDiaSemana(semanaISO, diaNorm) {
      const m = /^(\d{4})-W(\d{2})$/.exec(String(semanaISO || '')); if (!m) return '';
      const DIA = 86400000, ene4 = Date.UTC(+m[1], 0, 4);
      const lunes = ene4 - ((new Date(ene4).getUTCDay() + 6) % 7) * DIA + (+m[2] - 1) * 7 * DIA;
      const i = DIAS_SEMANA.map(normalizarDia).indexOf(diaNorm);
      return i < 0 ? '' : new Date(lunes + i * DIA).toISOString().slice(0, 10);
    }
    /** Sesiones pasadas de un ejercicio en ese día (de la más reciente a la más antigua): [{ fecha, valores: {campo: valor} }]. */
    function sesionesPasadas(diaNorm, base) {
      const sems = (estadoGlobal.semanas || []).slice().sort((a, b) => a.semanaISO < b.semanaISO ? 1 : -1);
      const actual = infoSemana(fechaLocalISO()).semanaISO, out = [];
      sems.forEach(s => {
        if (!s || s.semanaISO >= actual) return;
        const valores = {};
        (s.registros || []).forEach(x => {
          if (normalizarDia(x.dia) !== diaNorm) return;
          const c = txtClave(x.clave), i = c.indexOf('::');
          if (i > 0 && baseSinCopia(c.slice(0, i)) === base) valores[c.slice(i + 2)] = x.valor;
        });
        if (Object.keys(valores).length) {
          const f = ((s.registros || []).find(x => normalizarDia(x.dia) === diaNorm && txtClave(x.clave) === '_SESION::fecha') || {}).valor;
          out.push({ fecha: f || fechaDiaSemana(s.semanaISO, diaNorm), valores });
        }
      });
      return out;
    }
    /**
     * Peso que aprobó el coach para este ejercicio y día, si todavía no se entrenó con él:
     * { kg, tipo: 'SUBIR'|'BAJAR' } o null.
     */
    function pesoAprobado(diaNorm, base) {
      const pr = estadoGlobal.progresiones, b = baseSinCopia(base);
      const a = pr && pr.aprobados && pr.aprobados[b + '|' + diaNorm];
      if (!a || !(a.kg > 0)) return null;
      const desde = String(a.fecha || '').slice(0, 10);
      // ¿Ya entrenó ese ejercicio en una sesión de esa fecha o posterior? Entonces ya se usó.
      const usado = sesionesPasadas(diaNorm, b).some(x => x.fecha >= desde && Object.keys(x.valores).some(k => /_peso$|^carga_d\d+$/.test(k)));
      if (usado) return null;
      if (fechaLocalISO() >= desde) {
        const p = estadoGlobal.progLocal && estadoGlobal.progLocal.datos;
        const fHoy = p && p[diaNorm + '|_SESION::fecha'];
        if (fHoy && fHoy >= desde && fHoy < fechaLocalISO()) {
          if (Object.keys(p).some(k => k.indexOf(diaNorm + '|' + b) === 0 && /_peso$|carga_d\d+$/.test(k))) return null;
        }
      }
      return { kg: a.kg, tipo: a.tipo };
    }
    const kgComa = v => String(Math.round(Number(v) * 100) / 100).replace('.', ',');
    function avisoAprobado(ap) {
      if (!ap) return '';
      const sube = ap.tipo !== 'BAJAR';
      return `<div class="flex items-center gap-2 rounded-xl border px-3 py-2 mb-2 ${sube ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-sky-500/10 border-sky-500/40 text-sky-300'}" role="note">
        ${ico(sube ? 'trending-up' : 'trending-down', 'w-5 h-5 shrink-0')}
        <p class="text-xs font-bold leading-snug">Tu coach ${sube ? 'subió' : 'ajustó'} el peso a <span class="text-white">${kgComa(ap.kg)} kg</span>${sube ? ' ¡Bien hecho!' : ' para que vuelvas a progresar.'}</p></div>`;
    }
    const clavesAvisoPrg = () => 'pc_prg_avisos_' + ((estadoGlobal.user && estadoGlobal.user.id) || '');
    function yaAvisado(clave) { try { return !!JSON.parse(localStorage.getItem(clavesAvisoPrg()) || '{}')[clave]; } catch (e) { return false; } }
    function marcarAvisado(clave) {
      try {
        const m = JSON.parse(localStorage.getItem(clavesAvisoPrg()) || '{}'); m[clave] = Date.now();
        Object.keys(m).forEach(k => { if (Date.now() - m[k] > 60 * 86400000) delete m[k]; });   // se limpia solo
        localStorage.setItem(clavesAvisoPrg(), JSON.stringify(m));
      } catch (e) {}
    }
    /** Serie por serie: { kg, reps, ok } de hoy (reps vacías = las programadas). */
    function seriesDeHoy(r, kpIdx, obj) {
      const S = cuantasSeries(r), out = [];
      for (let n = 1; n <= S; n++) {
        const reps = parseInt(leerProg(claveReps(kpIdx, obj, n)), 10);
        out.push({ kg: numKg(leerProg(clavePesoSerie(kpIdx, obj, n))), reps: reps > 0 ? reps : obj.max, ok: leerProg(claveOkSerie(kpIdx, obj, n)) === 'true' });
      }
      return out;
    }
    /** ¿Faltaron reps en esa sesión pasada? (alguna serie con menos del mínimo programado). */
    function sesionCorta(valores, obj) {
      return Object.keys(valores).some(k => /^s\d+_reps$|^reps_d\d+$/.test(k) && parseInt(valores[k], 10) > 0 && parseInt(valores[k], 10) < obj.min);
    }
    /**
     * Se llama cuando el alumno termina un ejercicio (modo normal o guiado).
     * kpIdx(campo) → clave del progreso de ese ejercicio. base sin el «~2» de los repetidos.
     */
    function evaluarProgresion(r, kpIdx, diaNorm, base) {
      try {
        if (!estadoGlobal.user || estadoGlobal.user.rol !== 'ALUMNO') return;
        if (estadoGlobal.progLocal && estadoGlobal.progLocal.soloLectura) return;
        const obj = objetivoReps(r); if (!obj) return;
        const b = baseSinCopia(base), series = seriesDeHoy(r, kpIdx, obj);
        if (!series.length || !series.every(x => x.ok)) return;
        const kg = Math.max(...series.map(x => x.kg));
        if (!(kg > 0)) return;
        const semana = infoSemana(fechaLocalISO()).semanaISO;
        const pend = (estadoGlobal.progresiones && estadoGlobal.progresiones.pendientes) || [];
        // «Puede subir»: +3 reps en todas las series
        if (series.every(x => x.reps >= obj.max + 3)) {
          const clave = semana + '|' + diaNorm + '|' + b + '|SUBIR';
          if (yaAvisado(clave)) return;
          return preguntarSubida({ r, b, diaNorm, kg, obj, series, clave });
        }
        // «Estancado»: hoy faltaron reps y también en las 2 sesiones anteriores
        if (!series.some(x => x.reps < obj.min)) return;
        const pasadas = sesionesPasadas(diaNorm, b).slice(0, 2);
        if (pasadas.length < 2 || !pasadas.every(x => sesionCorta(x.valores, obj))) return;
        const clave = semana + '|' + diaNorm + '|' + b + '|BAJAR';
        if (yaAvisado(clave) || pend.includes(b + '|' + diaNorm)) return;
        marcarAvisado(clave);
        enviarAvisoProgresion({ base: b, ejercicio: r.ejercicio, dia: diaNorm, tipo: 'BAJAR', kgActual: String(kg),
          detalle: '3 sesiones sin llegar a ' + obj.min + ' reps (hoy: ' + series.map(x => x.reps).join(', ') + ')' }, true);
      } catch (e) { console.warn('progresión', e); }
    }
    function enviarAvisoProgresion(datos, silencioso) {
      GS().withSuccessHandler(res => {
        if (!res || !res.success) { if (!silencioso) avisar((res && res.error) || 'No se pudo enviar el aviso.', 'error'); return; }
        const pr = estadoGlobal.progresiones = estadoGlobal.progresiones || { aprobados: {}, pendientes: [] };
        pr.pendientes = (pr.pendientes || []).concat([datos.base + '|' + datos.dia]);
        mostrarToast(datos.tipo === 'SUBIR' ? '📨 ' + res.mensaje : '📨 Avisamos a tu coach para ajustar el peso de ' + String(datos.ejercicio || '').toLowerCase() + '.');
      }).withFailureHandler(() => { if (!silencioso) avisar('Sin conexión: vuelve a intentarlo cuando tengas internet.', 'atencion'); }).avisarProgresion(datos);
    }
    /** Ventana «¡Puedes con más peso!»: el alumno confirma que respetó el tempo. */
    function preguntarSubida(ctx) {
      cerrarPreguntaSubida();
      window.__prgCtx = ctx;
      const r = ctx.r, tempo = tieneTempo(r) ? `${r.excentrica || 0}-${r.pausaExcentrica || 0}-${r.concentrica || 0}-${r.pausaConcentrica || 0}` : '';
      const reps = ctx.series.map(x => x.reps);
      const txtReps = reps.length > 1 ? reps.slice(0, -1).join(', ') + ' y ' + reps[reps.length - 1] : String(reps[0]);
      const el = document.createElement('div');
      el.id = 'modalSubida';
      el.className = 'fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3';
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tituloSubida');
      el.innerHTML = `
        <div class="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-3xl p-5 shadow-2xl">
          <div class="flex items-center gap-3 mb-3"><span class="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">${ico('trending-up', 'w-7 h-7')}</span>
            <div><h3 id="tituloSubida" class="text-lg font-black text-white leading-tight">¡Puedes con más peso!</h3>
            <p class="text-xs text-slate-400">${escHtml(r.ejercicio)}</p></div></div>
          <p class="text-sm text-slate-200 leading-relaxed">Hiciste <b class="text-white">${txtReps}</b> repeticiones de ${ctx.obj.max === ctx.obj.min ? ctx.obj.max : ctx.obj.min + '-' + ctx.obj.max} con <b class="text-white">${kgComa(ctx.kg)} kg</b>.</p>
          <p class="text-sm text-slate-200 leading-relaxed mt-2">¿Respetaste el tempo${tempo ? ' <b class="text-amber-300">' + tempo + '</b>' : ''} en todas las repeticiones?</p>
          <div class="grid gap-2 mt-4">
            <button type="button" onclick="confirmarSubida()" class="w-full min-h-[52px] rounded-2xl bg-emerald-500 text-slate-950 font-extrabold inline-flex items-center justify-center gap-2">${ico('send', 'w-5 h-5')} Sí, avisar a mi coach</button>
            <button type="button" onclick="descartarSubida()" class="w-full min-h-[48px] rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 font-bold">No, mantengo el peso</button>
          </div>
          <p class="text-[11px] text-slate-400 mt-3 text-center">Tu coach revisa el aviso y, si lo aprueba, verás el nuevo peso en tu rutina.</p>
        </div>`;
      document.body.appendChild(el);
      setTimeout(() => { const b = el.querySelector('button'); if (b) b.focus(); }, 50);
      if (typeof guiado !== 'undefined' && guiado && vozPermite('completa')) hablar('¡Puedes con más peso! ¿Respetaste el tempo?');
    }
    function cerrarPreguntaSubida() { const m = document.getElementById('modalSubida'); if (m) m.remove(); }
    function confirmarSubida() {
      const c = window.__prgCtx; cerrarPreguntaSubida(); if (!c) return;
      marcarAvisado(c.clave);
      enviarAvisoProgresion({ base: c.b, ejercicio: c.r.ejercicio, dia: c.diaNorm, tipo: 'SUBIR', kgActual: String(c.kg),
        detalle: c.series.map(x => x.reps).join(', ') + ' reps de ' + (c.obj.max === c.obj.min ? c.obj.max : c.obj.min + '-' + c.obj.max) + ' · tempo respetado' });
    }
    function descartarSubida() { const c = window.__prgCtx; cerrarPreguntaSubida(); if (c) marcarAvisado(c.clave); }
    // ==================== v24 · CALENTAMIENTO (series de aproximación) ====================
    // La app lo propone en ejercicios con barra o máquina de 40 kg o más; el coach lo activa o lo quita por ejercicio
    // (opciones.cal = 'si' | 'no'). No cuenta como serie de trabajo ni para los récords.
    const usaBarra = r => /barbell|trap bar|barra/i.test(String(r.equipo || '')) && !/smith/i.test(String(r.equipo || ''));
    const equipoCargado = r => /barbell|trap bar|smith|leverage|machine|sled|cable|barra|m[aá]quina|polea/i.test(String(r.equipo || ''));
    /** Peso de trabajo de referencia: lo aprobado por el coach, lo anotado hoy o lo de la semana pasada. */
    function pesoTrabajo(r, diaNorm, base, kpIdx) {
      const ap = pesoAprobado(diaNorm, base); if (ap) return ap.kg;
      const obj = objetivoReps(r);
      const k1 = clavePesoSerie(kpIdx, obj || { tipo: clasificarTipoSerie(r.tipoEjercicio), P: fasesEspeciales(r, clasificarTipoSerie(r.tipoEjercicio)).length }, 1);
      return numKg(leerProg(k1)) || numKg(valorSemanaPasada(diaNorm, txtClave(k1))) || numKg(valorSemanaPasada(diaNorm, txtClave(kpIdx('carga'))));
    }
    /** [{ kg, reps }] o [] si no corresponde. */
    function seriesCalentamiento(r, diaNorm, base, kpIdx) {
      const opt = (r.opciones || {}).cal;
      if (opt === 'no') return [];
      const kg = pesoTrabajo(r, diaNorm, base, kpIdx);
      if (!(kg > 0)) return [];
      if (opt !== 'si' && !(equipoCargado(r) && kg >= 40)) return [];
      const abajo = x => Math.max(2.5, Math.floor(x / 2.5) * 2.5);
      const lista = [];
      if (kg > 100 && usaBarra(r)) lista.push({ kg: 20, reps: 10, barra: true });
      [[0.5, 8], [0.7, 5], [0.85, 3]].forEach(([f, reps]) => {
        const v = abajo(kg * f);
        if (v < kg && !lista.some(x => x.kg === v)) lista.push({ kg: v, reps });
      });
      return lista;
    }
    function lineaCalentamiento(r, diaNorm, base, kp, idx) {
      if (leerProg(kp(idx, 'ok')) === 'true') return '';
      const cal = seriesCalentamiento(r, diaNorm, base, campo => kp(idx, campo));
      if (!cal.length) return '';
      return `<p class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 mb-2">
        ${ico('flame', 'w-4 h-4 text-amber-300')} <b class="text-amber-300">Calentamiento:</b> ${cal.map(x => (x.barra ? 'barra ' : '') + kgComa(x.kg) + '×' + x.reps).join(' · ')}
        <span class="text-[11px] text-slate-400">(no cuenta como serie)</span></p>`;
    }
    const claveCal = () => 'pc_cal_' + ((estadoGlobal.user && estadoGlobal.user.id) || '');
    function calentamientoHecho(diaNorm, base) {
      try { return !!JSON.parse(localStorage.getItem(claveCal()) || '{}')[infoSemana(fechaLocalISO()).semanaISO + '|' + diaNorm + '|' + base]; } catch (e) { return false; }
    }
    function marcarCalentamiento(diaNorm, base) {
      try {
        const m = JSON.parse(localStorage.getItem(claveCal()) || '{}'), sem = infoSemana(fechaLocalISO()).semanaISO;
        Object.keys(m).forEach(k => { if (k.split('|')[0] !== sem) delete m[k]; });
        m[sem + '|' + diaNorm + '|' + base] = 1;
        localStorage.setItem(claveCal(), JSON.stringify(m));
      } catch (e) {}
    }

    // ==================== v24 · CALCULADORA DE DISCOS (modo normal) ====================
    const DISCOS = [25, 20, 15, 10, 5, 2.5, 1.25];
    function calcularDiscos(total, barra) {
      let lado = Math.round((total - barra) / 2 * 100) / 100;
      if (!(lado >= 0)) return null;
      const usados = [];
      DISCOS.forEach(d => { while (lado + 1e-9 >= d) { usados.push(d); lado = Math.round((lado - d) * 100) / 100; } });
      return { usados, sobra: lado, real: barra + 2 * usados.reduce((a, b) => a + b, 0) };
    }
    function abrirDiscos(kg, equipo, barraElegida) {
      const total = numKg(kg);
      if (!total) return mostrarToast('Escribe primero el peso de la serie.');
      const barra = barraElegida || (/ez/i.test(String(equipo || '')) ? 10 : 20);
      const r = calcularDiscos(total, barra);
      document.getElementById('modalDiscos') && document.getElementById('modalDiscos').remove();
      const COL = { 25: '#ef4444', 20: '#3b82f6', 15: '#eab308', 10: '#22c55e', 5: '#f8fafc', 2.5: '#64748b', 1.25: '#94a3b8' };
      const ALTO = { 25: 96, 20: 96, 15: 88, 10: 76, 5: 60, 2.5: 48, 1.25: 40 };
      const dibujo = r && r.usados.length ? `<div class="flex items-center justify-center gap-[3px] py-3" aria-hidden="true">
          <span class="w-10 h-2.5 rounded-l bg-slate-400"></span>
          ${r.usados.map(d => `<span class="rounded-sm border border-black/30" style="width:${d >= 10 ? 14 : 10}px;height:${ALTO[d]}px;background:${COL[d]}"></span>`).join('')}
          <span class="w-3 h-4 bg-slate-500 rounded-r"></span></div>` : '';
      const el = document.createElement('div');
      el.id = 'modalDiscos';
      el.className = 'fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3';
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tituloDiscos');
      el.onclick = e => { if (e.target === el) el.remove(); };
      const grupos = {}; (r ? r.usados : []).forEach(d => grupos[d] = (grupos[d] || 0) + 1);
      el.innerHTML = `
        <div class="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl">
          <div class="flex items-start justify-between gap-3">
            <div><p class="text-[11px] font-black text-slate-400 tracking-wider uppercase">Discos por lado</p>
            <h3 id="tituloDiscos" class="text-2xl font-black text-white">${kgComa(total)} kg</h3></div>
            <button type="button" onclick="document.getElementById('modalDiscos').remove()" aria-label="Cerrar" class="w-11 h-11 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center">${ico('x', 'w-5 h-5')}</button>
          </div>
          ${!r ? `<p class="text-sm text-amber-300 mt-3">El peso es menor que la barra (${barra} kg).</p>` : `
            ${dibujo}
            <p class="text-base text-white font-bold text-center">Barra ${barra}${Object.keys(grupos).length ? ' + ' + Object.keys(grupos).sort((a, b) => b - a).map(d => (grupos[d] > 1 ? grupos[d] + '×' : '') + kgComa(d)).join(' + ') + ' por lado' : ' sola'}</p>
            ${r.sobra > 0 ? `<p class="text-xs text-amber-300 text-center mt-1">No sale exacto con discos estándar: lo más cercano es ${kgComa(r.real)} kg.</p>` : ''}`}
          <p class="text-[11px] font-black text-slate-400 tracking-wider uppercase mt-4 mb-1.5">Barra</p>
          <div class="grid grid-cols-3 gap-2">${[20, 15, 10].map(b => `<button type="button" onclick="abrirDiscos('${total}', '${escHtml(equipo || '')}', ${b})" aria-pressed="${b === barra}"
            class="min-h-[44px] rounded-xl font-extrabold text-sm border ${b === barra ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-slate-200 border-slate-700'}">${b} kg</button>`).join('')}</div>
          <p class="text-[11px] text-slate-400 mt-3">Discos estándar: 25, 20, 15, 10, 5, 2,5 y 1,25 kg.</p>
        </div>`;
      document.body.appendChild(el);
    }

    /** Campo de reps (modo normal): vacío = las programadas. */
    function guardarRepsSerie(clave, valor, idx) {
      const v = String(valor || '').replace(/\D/g, '').slice(0, 3);
      escribirProg(clave, v);
    }

    /** Tabla de series: solo el peso de cada serie y la referencia de la semana pasada. */
    function tablaSeries(r, idx, kp, diaNorm) {
      const total = cuantasSeries(r);
      const base = kp(idx, 'carga');
      const viejoHoy = leerProg(base);                                   // registro de esta semana en formato antiguo
      const viejoAntes = valorSemanaPasada(diaNorm, txtClave(base));     // registro general de la semana pasada
      // v24: reps hechas, peso aprobado por el coach, calentamiento y discos
      const obj = objetivoReps(r), baseEj = baseSinCopia(base.split('|')[1].split('::')[0]);
      const ap = pesoAprobado(diaNorm, baseEj);
      const conBarra = usaBarra(r);
      let filas = '', hayRefSerie = false;
      for (let n = 1; n <= total; n++) {
        const kPeso = kp(idx, 's' + n + '_peso'), kOk = kp(idx, 's' + n + '_ok'), kReps = kp(idx, 's' + n + '_reps');
        const peso = leerProg(kPeso), hecha = leerProg(kOk) === 'true';
        const antP = valorSemanaPasada(diaNorm, txtClave(kPeso));
        if (antP) hayRefSerie = true;
        const ph = ap ? String(ap.kg) : antP;
        const reps = leerProg(kReps) || '';
        filas += `
          <div class="rounded-xl border p-2 ${hecha ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-950 border-slate-800'}">
            <div class="grid ${obj ? 'grid-cols-[1.6rem_1fr_3.6rem_2.25rem]' : 'grid-cols-[1.6rem_1fr_2.25rem]'} items-center gap-1.5">
              <span class="text-xs font-black ${hecha ? 'text-emerald-400' : 'text-slate-400'}">S${n}</span>
              <div class="relative">
                <input type="number" inputmode="decimal" step="0.5" value="${escHtml(peso)}" placeholder="${ph ? escHtml(ph) : ''}" aria-label="Peso de la serie ${n}"
                  onchange="guardarCargaEjercicio('${kPeso}', this.value)"
                  class="w-full p-2 ${conBarra ? 'pr-14' : 'pr-8'} bg-slate-900 border ${ap && !peso ? 'border-emerald-500/60' : 'border-slate-700'} rounded-lg text-emerald-400 font-bold text-center text-sm">
                <span class="absolute ${conBarra ? 'right-8' : 'right-2.5'} top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold pointer-events-none">kg</span>
                ${conBarra ? `<button type="button" onclick="abrirDiscos(this.closest('.relative').querySelector('input').value || this.closest('.relative').querySelector('input').placeholder, '${escHtml(r.equipo || '')}')" aria-label="Ver qué discos poner"
                  class="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md text-slate-300 hover:text-emerald-300 flex items-center justify-center">${ico('disc', 'w-4 h-4')}</button>` : ''}
              </div>
              ${obj ? `<div class="relative"><input type="number" inputmode="numeric" min="0" max="99" value="${escHtml(reps)}" placeholder="${obj.max}" aria-label="Repeticiones hechas en la serie ${n} (vacío = ${obj.max})"
                  onchange="guardarRepsSerie('${kReps}', this.value, ${idx})"
                  class="w-full p-2 pr-6 bg-slate-900 border border-slate-700 rounded-lg ${reps && +reps >= obj.max + 3 ? 'text-emerald-300' : reps && +reps < obj.min ? 'text-amber-300' : 'text-white'} font-bold text-center text-sm placeholder:text-slate-400">
                <span class="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold pointer-events-none">rep</span></div>` : ''}
              <button type="button" onclick="alternarSerie('${kOk}', ${idx}, ${total})" title="Serie hecha" aria-label="Marcar la serie ${n} como hecha"
                class="w-9 h-9 rounded-lg flex items-center justify-center font-bold transition ${hecha ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-400'}">✓</button>
            </div>
            ${antP ? `<p class="text-[11px] text-slate-400 mt-1 pl-[1.9rem]">Semana pasada: <span class="text-slate-400 font-semibold">${escHtml(antP)} kg</span></p>` : ''}
          </div>`;
      }
      const refGeneral = (!hayRefSerie && viejoAntes)
        ? `<p class="text-xs text-amber-300/90 mb-2">${ico('pin', 'w-4 h-4')} La semana pasada registraste <span class="font-bold">${escHtml(viejoAntes)}</span> en este ejercicio.</p>` : '';
      return `
        <div class="pt-3 border-t border-slate-800/80">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-wide">${ico('scale', 'w-4 h-4')} Registra cada serie</span>
            <span class="text-[11px] text-slate-400">${obj ? 'peso · reps hechas' : 'peso en kg'}</span>
          </div>
          ${avisoAprobado(ap)}
          ${lineaCalentamiento(r, diaNorm, baseEj, kp, idx)}
          ${refGeneral}
          <div class="space-y-1.5 pr-14 sm:pr-16">${filas}</div>
          ${viejoHoy ? `<p class="text-[11px] text-amber-400/80 mt-2">Registro anterior de este ejercicio: ${escHtml(viejoHoy)}</p>` : ''}
        </div>`;
    }

    /** Marca una serie y actualiza el ✓ del ejercicio (hecho = todas las series marcadas). */
    function alternarSerie(kOk, idx, total) {
      const marcar = leerProg(kOk) !== 'true';
      escribirProg(kOk, marcar ? 'true' : 'false');
      const partes = kOk.split('::');
      const prefijo = partes[0] + '::s';
      // v24: si el coach aprobó un peso y el alumno no escribió otro, la serie queda con ese peso
      if (marcar) {
        const kPeso = kOk.replace(/_ok$/, '_peso'), ap = pesoAprobado(partes[0].split('|')[0], baseSinCopia(partes[0].split('|')[1]));
        if (ap && !leerProg(kPeso)) escribirProg(kPeso, String(ap.kg));
      }
      let hechas = 0;
      for (let n = 1; n <= total; n++) if (leerProg(prefijo + n + '_ok') === 'true') hechas++;
      escribirProg(partes[0] + '::ok', hechas >= total ? 'true' : 'false');
      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
      if (marcar && hechas >= total) evaluarPorClave(kOk);
    }
    /** v24: ubica el ejercicio de una clave «DIA|BASE::campo» y evalúa su progresión. */
    function evaluarPorClave(clave) {
      const diaNorm = clave.split('|')[0], base = clave.split('|')[1].split('::')[0];
      const ejs = (estadoGlobal.rutinaActual || []).filter(x => normalizarDia(x.dia) === diaNorm);
      const bases = basesEjerciciosDia(ejs), i = bases.indexOf(base);
      if (i < 0) return;
      setTimeout(() => evaluarProgresion(ejs[i], campo => diaNorm + '|' + base + '::' + campo, diaNorm, base), 250);
    }
    
    function guardarCargaEjercicio(loadStorageKey, valor) {
      // Ya no se vuelve a pintar el día completo: así el input no pierde el foco mientras escribes
      escribirProg(loadStorageKey, String(valor || '').trim());
    }

    // ==================== NAVEGACIÓN DE PESTAÑAS EN HISTORIAL ====================
    function cambiarSeccionProgreso(seccionId) {
      if (seccionId === 'secSemanal') renderComparadorSemanas();
      document.querySelectorAll('.seccion-progreso-detalle').forEach(el => el.classList.add('hidden'));
      document.getElementById(seccionId).classList.remove('hidden');

      document.querySelectorAll('.btn-seccion-prog').forEach(btn => {
        btn.className = 'btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800 font-semibold';
      });
      const btnActivo = document.getElementById(`btn-${seccionId}`);
      if (btnActivo) {
        btnActivo.className = 'btn-seccion-prog text-left p-3.5 rounded-xl border transition-all bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-lg';
      }

      if (seccionId === 'secPerimetros' || seccionId === 'secPliegues') {
        setTimeout(() => inicializarGraficosSeparados(), 50);
      }
    }

    function inicializarSelectoresFotos() {
      const selA = document.getElementById('selFotoAntes');
      const selD = document.getElementById('selFotoDespues');
      if (!selA || !selD) return;
      selA.selectedIndex = 0;
      selD.selectedIndex = selD.options.length - 1;
      const visibles = actualizarComparacionFotos(true);
      // v20: se traen también la primera y la última evaluación en sus otros ángulos.
      // v28: recién cuando llegaron las 2 que se ven (o a los 2,5 s), para no competir con ellas.
      const prog = estadoGlobal.progresoActual || [];
      if (prog.length) {
        const ids = [];
        [prog[0], prog[prog.length - 1]].forEach(r => ANGULOS_FOTO.forEach(a => { const id = extraerIdDriveCliente(r && r[a]); if (id) ids.push(id); }));
        let hecho = false;
        const seguir = () => { if (hecho) return; hecho = true; precargarFotosEvaluacion(ids); };
        Promise.resolve(visibles).then(seguir, seguir);
        setTimeout(seguir, 2500);
      }
    }

    function actualizarComparacionFotos(inicial) {
      if (estadoGlobal.progresoActual.length === 0) return;
      const angulo = document.getElementById('selAnguloFoto').value;
      const regA = estadoGlobal.progresoActual[document.getElementById('selFotoAntes').value];
      const regD = estadoGlobal.progresoActual[document.getElementById('selFotoDespues').value];

      // v20: la foto se pinta al instante si ya está en memoria o en el teléfono; si no, un recuadro «Cargando foto…»
      // (antes se veía el ícono de imagen rota hasta que llegaba del servidor)
      const pendientes = [];
      const renderCard = (reg, lado) => {
        const id = extraerIdDriveCliente(reg[angulo]);
        const lista = id ? cacheFotosDrive[id] : '';
        const clases = 'max-h-80 sm:max-h-96 w-full rounded-lg object-contain mb-3 border border-slate-700 transition-transform hover:scale-[1.02]';
        let imgHtml;
        if (lista) imgHtml = `<img src="${escHtml(lista)}" alt="Foto ${escHtml((NOMBRE_ANGULO[angulo] || '').toLowerCase())} del ${escHtml(reg.fecha)}" class="${clases}" title="Clic para ampliar">`;
        else if (id) {
          pendientes.push([id, lado]);
          imgHtml = `<div data-foto-carga="${lado}" data-foto-id="${escHtml(id)}" class="w-full h-72 sm:h-80 mb-3 rounded-lg border border-slate-800 bg-slate-900 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs animate-pulse motion-reduce:animate-none" role="status">${ico('images', 'w-8 h-8 text-slate-600')}Cargando foto…</div>`;
        } else imgHtml = `<div class="h-56 flex items-center justify-center text-slate-400 text-xs">Sin foto de ${escHtml((NOMBRE_ANGULO[angulo] || angulo).toLowerCase())}</div>`;
        return `${imgHtml}
          <div class="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800 w-full text-left">
            <div class="border-b border-slate-700 pb-1.5 mb-1.5"><span class="font-bold text-emerald-400">${escHtml(reg.fecha)}</span> | Peso: ${escHtml(reg.peso || '-')}kg | Cintura: ${escHtml(reg.cintura || '-')}cm</div>
            <span class="text-sky-400 font-bold block">Observación Coach:</span>
            <span class="text-slate-400 italic">${escHtml(reg.observacion || 'Sin observaciones en esta fecha.')}</span>
          </div>`;
      };
      document.getElementById('cardFotoAntes').innerHTML = renderCard(regA, 'Antes');
      document.getElementById('cardFotoDespues').innerHTML = renderCard(regD, 'Despues');
      const clasesFoto = 'max-h-80 sm:max-h-96 w-full rounded-lg object-contain mb-3 border border-slate-700 transition-transform hover:scale-[1.02]';
      const llegadas = pendientes.map(([id, lado]) => {
        // v28: la original se pide primero y sola (en paralelo con la otra tarjeta)…
        const original = pedirFotoEvaluacion(id, true);
        // …y mientras tanto, la vista previa borrosa (si llega antes)
        pedirVistaPrevia(id).then(prev => {
          const caja = document.querySelector(`#cardFoto${lado} [data-foto-carga="${lado}"]`);
          if (!prev || !caja || caja.dataset.fotoId !== id || cacheFotosDrive[id]) return;
          caja.classList.remove('animate-pulse', 'bg-slate-900', 'border-slate-800');
          caja.classList.add('relative', 'overflow-hidden', 'border-slate-700', 'bg-slate-950');
          caja.innerHTML = `<img src="${escHtml(prev)}" alt="" aria-hidden="true" class="absolute inset-0 w-full h-full object-contain scale-105 blur-md opacity-80">
            <span class="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/80 text-[11px] font-bold text-slate-200">${ico('loader-circle', 'w-3.5 h-3.5 animate-spin motion-reduce:animate-none')} Cargando en calidad completa…</span>`;
        });
        return original.then(uri => {
          const caja = document.querySelector(`#cardFoto${lado} [data-foto-carga="${lado}"]`);
          if (!caja || caja.dataset.fotoId !== id) return;
          if (uri) {
            const img = document.createElement('img');
            img.src = uri; img.alt = 'Foto de la evaluación'; img.title = 'Clic para ampliar';
            img.className = clasesFoto;
            caja.replaceWith(img);
            if (animar()) img.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
          } else {
            caja.classList.remove('animate-pulse');
            caja.innerHTML = 'No se pudo cargar la foto. Revisa tu conexión.';
          }
        });
      });
      // y, sin apuro, las de las otras fechas en este ángulo (para cambiar de fecha sin esperar)
      if (!inicial) {
        const otras = (estadoGlobal.progresoActual || []).map(r => extraerIdDriveCliente(r[angulo])).filter(Boolean);
        Promise.all(llegadas).then(() => precargarFotosEvaluacion(otras), () => precargarFotosEvaluacion(otras));
      }
      return Promise.all(llegadas);
    }

    function abrirModalFotoCompleta(elementoContenedor) {
      const img = elementoContenedor.querySelector('img');
      if (!img) return;
      const angulo = (document.getElementById('selAnguloFoto') || {}).value || 'urlFrente';
      const esAntes = elementoContenedor.id === 'cardFotoAntes';
      const selId = esAntes ? 'selFotoAntes' : 'selFotoDespues';
      const idxReg = parseInt((document.getElementById(selId) || {}).value);
      const lista = (estadoGlobal.progresoActual || []).map((reg, i) => ({ i, reg })).filter(x => x.reg[angulo]);
      galeria.items = lista.length ? lista : [{ i: -1, reg: { [angulo]: img.src } }];
      galeria.angulo = angulo;
      galeria.pos = Math.max(0, galeria.items.findIndex(x => x.i === idxReg));
      const ayuda = document.getElementById('galAyuda'); if (ayuda) ayuda.classList.toggle('hidden', galeria.items.length < 2);
      document.getElementById('modalFotoCompleta').classList.remove('hidden');
      pintarGaleria();
    }
    const galeria = { items: [], pos: 0, angulo: 'urlFrente', x0: null };
    const NOMBRE_ANGULO = { urlFrente: 'Frente', urlPerfil: 'Perfil', urlEspalda: 'Espalda' };
    function pintarGaleria() {
      const it = galeria.items[galeria.pos]; if (!it) return;
      const r = it.reg;
      const imgGal = document.getElementById('imgFotoCompleta');
      imgGal.style.width = '';
      imgGal.referrerPolicy = 'no-referrer';
      imgGal.dataset.b64Try = '';
      imgGal.onerror = () => cargarFotoSegura(imgGal, false);
      imgGal.src = urlFotoConCache(r[galeria.angulo] || '');
      document.getElementById('galContador').innerText = `${NOMBRE_ANGULO[galeria.angulo] || ''} · ${galeria.pos + 1} / ${galeria.items.length}`;
      document.getElementById('galPuntos').innerHTML = galeria.items.map((_, k) => `<span class="w-2 h-2 rounded-full ${k === galeria.pos ? 'bg-emerald-400' : 'bg-slate-700'}"></span>`).join('');
      document.getElementById('txtFotoCompletaInfo').innerHTML = r.fecha ? `
        <div class="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800">
          <div class="border-b border-slate-700 pb-1.5 mb-1.5"><span class="font-bold text-emerald-400">${escHtml(r.fecha)}</span> | Peso: ${escHtml(r.peso || '-')} kg | Cintura: ${escHtml(r.cintura || '-')} cm</div>
          <span class="text-emerald-400 font-bold block">Observación del coach:</span>
          <span class="text-slate-400 italic">${escHtml(r.observacion || 'Sin observaciones en esta fecha.')}</span>
        </div>` : '';
      document.getElementById('galPrev').style.visibility = galeria.pos > 0 ? 'visible' : 'hidden';
      document.getElementById('galNext').style.visibility = galeria.pos < galeria.items.length - 1 ? 'visible' : 'hidden';
    }
    function moverGaleria(paso) {
      const n = galeria.pos + paso;
      if (n < 0 || n >= galeria.items.length) return;
      galeria.pos = n;
      const img = document.getElementById('imgFotoCompleta');
      img.style.transform = `translateX(${paso > 0 ? '-' : ''}12px)`; img.style.opacity = '0.4';
      setTimeout(() => { pintarGaleria(); img.style.transform = ''; img.style.opacity = '1'; }, 120);
    }
    document.addEventListener('DOMContentLoaded', () => {
      const zona = document.getElementById('galZona');
      if (!zona) return;
      zona.addEventListener('touchstart', e => { galeria.x0 = e.touches[0].clientX; }, { passive: true });
      zona.addEventListener('touchend', e => {
        if (galeria.x0 === null) return;
        const dx = e.changedTouches[0].clientX - galeria.x0; galeria.x0 = null;
        if (Math.abs(dx) > 45) moverGaleria(dx < 0 ? 1 : -1);
      }, { passive: true });
      document.addEventListener('keydown', e => {
        if (document.getElementById('modalFotoCompleta').classList.contains('hidden')) return;
        if (e.key === 'ArrowRight') moverGaleria(1);
        if (e.key === 'ArrowLeft') moverGaleria(-1);
        if (e.key === 'Escape') cerrarModalFotoCompleta();
      });
    });

    /** v12.1: en «Configurar mi perfil», tocar la foto la muestra en grande (reusa el visor de fotos). */
    function ampliarFotoPerfil() {
      const prev = document.getElementById('previewFotoPerfil');
      if (!prev || !prev.getAttribute('src') || !prev.complete || !prev.naturalWidth) return;
      galeria.items = []; galeria.pos = 0;
      const img = document.getElementById('imgFotoCompleta');
      img.onerror = null;
      img.src = prev.src;                                   // al instante, la que ya está cargada
      img.style.width = 'min(88vw, 480px)';
      // luego la versión completa (la miniatura de Drive es pequeña y se vería borrosa)
      const id = extraerIdDriveCliente(estadoGlobal.user && estadoGlobal.user.urlFotoPerfil);
      if (id && cacheFotosDrive[id]) img.src = cacheFotosDrive[id];
      else if (id) GS().withFailureHandler(() => {}).withSuccessHandler(res => {
        if (!res || !res.success || !res.dataUri) return;
        cacheFotosDrive[id] = res.dataUri;
        if (!document.getElementById('modalFotoCompleta').classList.contains('hidden') && document.getElementById('galContador').innerText === 'Foto de perfil') img.src = res.dataUri;
      }).obtenerFotoBase64(id);
      document.getElementById('galContador').innerText = 'Foto de perfil';
      document.getElementById('galPuntos').innerHTML = '';
      document.getElementById('txtFotoCompletaInfo').innerHTML = '';
      document.getElementById('galPrev').style.visibility = 'hidden';
      document.getElementById('galNext').style.visibility = 'hidden';
      const ayuda = document.getElementById('galAyuda'); if (ayuda) ayuda.classList.add('hidden');
      document.getElementById('modalFotoCompleta').classList.remove('hidden');
    }

    function cerrarModalFotoCompleta() {
      document.getElementById('modalFotoCompleta').classList.add('hidden');
      document.getElementById('imgFotoCompleta').src = ''; // Limpiar memoria
      document.getElementById('imgFotoCompleta').style.width = '';
    }

    // ==================== GESTIÓN DE PERFIL, AVATAR Y CONTRASEÑA ====================
    // Avatar de respaldo con las iniciales, dibujado dentro de la app (mismo estilo: fondo verde, letras oscuras).
    // Antes se pedía a ui-avatars.com: sin internet esa imagen fallaba y se volvía a pedir en un bucle sin fin.
    function obtenerAvatarFallback(nombre) {
      const p = String(nombre || 'Usuario').trim().split(/\s+/);
      const ini = ((p[0] || '')[0] || '') + ((p[1] || '')[0] || '');
      const letras = (ini || 'U').toUpperCase().replace(/[<>&"']/g, '');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#10b981"/>` +
        `<text x="32" y="41" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="26" font-weight="700" fill="#020617">${letras}</text></svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    const cacheFotosDrive = {};

    function extraerIdDriveCliente(url) {
      const m = /(?:[?&]id=|\/d\/|fotoid=)([a-zA-Z0-9_-]{20,})/.exec(String(url || ''));
      return m ? m[1] : '';
    }

    // Las fotos son PRIVADAS en Drive: en vez de la URL pública se pone una marca que el navegador
    // no puede cargar (sin tráfico de red); el onerror llama a cargarFotoSegura y la pide al servidor.
    const cacheMiniaturas = {};
    function urlFotoConCache(url) {
      const id = extraerIdDriveCliente(url);
      if (!id) return url || '';
      return cacheFotosDrive[id] || cacheMiniaturas[id] || ('data:image/x-drive;fotoid=' + id + ',');
    }

    function cargarFotoSegura(img, esAvatar) {
      if (!img || img.dataset.b64Try === '1') {
        if (esAvatar && estadoGlobal.user) img.src = obtenerAvatarFallback(estadoGlobal.user.nombre);
        return;
      }
      img.dataset.b64Try = '1';
      const id = extraerIdDriveCliente(img.getAttribute('src'));
      if (!id) {
        if (esAvatar && estadoGlobal.user) img.src = obtenerAvatarFallback(estadoGlobal.user.nombre);
        return;
      }
      const mini = esAvatar || img.dataset.mini === '1';
      if (mini) {
        // v18: fotos de PERFIL → memoria, luego teléfono, luego servidor (en lote)
        pedirMiniaturaPerfil(id).then(uri => {
          if (uri) img.src = uri;
          else if (esAvatar && estadoGlobal.user) img.src = obtenerAvatarFallback(estadoGlobal.user.nombre);
        });
        return;
      }
      // Fotos de evaluación: memoria → teléfono → servidor (en lote)
      pedirFotoEvaluacion(id).then(uri => { if (uri) img.src = uri; });
    }

    // ==================== v20 · FOTOS DE EVALUACIÓN SIN ESPERA ====================
    // Se guardan en el teléfono (Cache Storage, como las de perfil) y se borran al cerrar sesión.
    // Un archivo nuevo en Drive siempre tiene otro ID, así que nunca se muestra una foto vieja.
    const ANGULOS_FOTO = ['urlFrente', 'urlPerfil', 'urlEspalda'];
    const MAX_FOTOS_EVAL_GUARDADAS = 300;   // v28: originales + vistas previas (pocos KB cada una)
    const MAX_FOTOS_POR_LOTE = 8;
    const pendEval = {};
    let colaEval = [], relojEval = null;
    function pedirFotoEvaluacion(id, urgente) {
      if (!id) return Promise.resolve(null);
      if (cacheFotosDrive[id]) return Promise.resolve(cacheFotosDrive[id]);
      if (pendEval[id]) return pendEval[id];
      const p = (async () => {
        const g = await CajaLocal.leer(CAJA_FOTOS_EVAL, 'eval/' + id);
        if (g) { cacheFotosDrive[id] = g; return g; }
        return new Promise(res => {
          // v28: las fotos que se están viendo van cada una en su propio pedido, en paralelo (el servidor lee
          // cada foto de Drive una tras otra: juntas, la segunda esperaba a la primera). El resto, en lotes.
          if (urgente) { enviarLoteEval([[id, res]]); return; }
          colaEval.push([id, res]);
          if (!relojEval) relojEval = setTimeout(vaciarColaEval, 40);
        });
      })();
      pendEval[id] = p;
      p.then(() => { delete pendEval[id]; });
      return p;
    }
    function vaciarColaEval() {
      relojEval = null;
      const lote = colaEval.splice(0, MAX_FOTOS_POR_LOTE);
      if (colaEval.length) relojEval = setTimeout(vaciarColaEval, 0);
      if (lote.length) enviarLoteEval(lote);
    }
    function guardarFotoEvalLocal(id, uri) {
      cacheFotosDrive[id] = uri;
      CajaLocal.guardar(CAJA_FOTOS_EVAL, 'eval/' + id, uri).then(() => CajaLocal.podar(CAJA_FOTOS_EVAL, MAX_FOTOS_EVAL_GUARDADAS));
    }
    function enviarLoteEval(lote) {
      const resolver = fotos => lote.forEach(([id, res]) => {
        const uri = fotos && fotos[id];
        if (uri) {
          cacheFotosDrive[id] = uri;
          CajaLocal.guardar(CAJA_FOTOS_EVAL, 'eval/' + id, uri).then(() => CajaLocal.podar(CAJA_FOTOS_EVAL, MAX_FOTOS_EVAL_GUARDADAS));
        }
        res(uri || null);
      });
      GS().withFailureHandler(() => unaPorUna(lote)).withSuccessHandler(r => {
        if (r && r.success && r.fotos) resolver(r.fotos);
        else unaPorUna(lote);                 // servidor sin obtenerFotosLote (Apps Script anterior): una por una
      }).obtenerFotosLote(lote.map(x => x[0]));
      function unaPorUna(items) {
        items.forEach(([id, res]) => GS().withFailureHandler(() => res(null)).withSuccessHandler(r => {
          if (r && r.success && r.dataUri) { cacheFotosDrive[id] = r.dataUri; CajaLocal.guardar(CAJA_FOTOS_EVAL, 'eval/' + id, r.dataUri); res(r.dataUri); }
          else res(null);
        }).obtenerFotoBase64(id));
      }
    }
    // v28 · Vista previa: miniatura (~220 px, pocos KB) que se muestra borrosa al instante mientras llega la original.
    // Solo es un adelanto: en pantalla siempre termina la foto original, con su calidad completa.
    const cacheVistaPrevia = {}, pendPrevia = {};
    let colaPrevia = [], relojPrevia = null, previasSinServidor = false;
    function pedirVistaPrevia(id) {
      if (!id) return Promise.resolve(null);
      if (cacheVistaPrevia[id]) return Promise.resolve(cacheVistaPrevia[id]);
      if (pendPrevia[id]) return pendPrevia[id];
      const p = (async () => {
        const g = await CajaLocal.leer(CAJA_FOTOS_EVAL, 'prev/' + id);
        if (g) { cacheVistaPrevia[id] = g; return g; }
        if (previasSinServidor) return null;
        return new Promise(res => {
          colaPrevia.push([id, res]);
          if (!relojPrevia) relojPrevia = setTimeout(() => {
            relojPrevia = null;
            const lote = colaPrevia.splice(0, 12);
            const fin = fotos => lote.forEach(([i, r]) => {
              const uri = fotos && fotos[i];
              if (uri) { cacheVistaPrevia[i] = uri; CajaLocal.guardar(CAJA_FOTOS_EVAL, 'prev/' + i, uri); }
              r(uri || null);
            });
            GS().withFailureHandler(() => fin(null)).withSuccessHandler(r => {
              if (r && r.success) fin(r.fotos);
              else { if (r && /no permitida|no existe|Acción/i.test(r.error || '')) previasSinServidor = true; fin(null); }   // Apps Script anterior
            }).obtenerVistasPreviasLote(lote.map(x => x[0]));
          }, 20);
        });
      })();
      pendPrevia[id] = p;
      p.then(() => { delete pendPrevia[id]; });
      return p;
    }
    /** Trae en segundo plano las que falten (no repite las que ya están en memoria o en camino). */
    function precargarFotosEvaluacion(ids) {
      try { if (navigator.connection && navigator.connection.saveData) return; } catch (e) {}   // «ahorro de datos» activo
      [...new Set(ids || [])].slice(0, 24).forEach(id => { if (!cacheFotosDrive[id] && !pendEval[id]) pedirFotoEvaluacion(id); });
    }

    // ==================== v18 · FOTOS DE PERFIL GUARDADAS EN EL TELÉFONO ====================
    // Una foto nueva siempre es otro archivo en Drive (otro ID): por eso no hace falta «revisar cambios»;
    // el ID nuevo no está guardado y se descarga solo esa. Las viejas se van borrando (máx. 300).
    const MAX_FOTOS_GUARDADAS = 300;
    const pendMini = {};
    let colaMini = [], relojMini = null;
    function pedirMiniaturaPerfil(id) {
      if (!id) return Promise.resolve(null);
      if (cacheMiniaturas[id]) return Promise.resolve(cacheMiniaturas[id]);
      if (pendMini[id]) return pendMini[id];
      const p = (async () => {
        const g = await CajaLocal.leer(CAJA_FOTOS, 'foto/' + id);
        if (g) { cacheMiniaturas[id] = g; return g; }
        return new Promise(res => {
          colaMini.push([id, res]);
          if (!relojMini) relojMini = setTimeout(vaciarColaMini, 60);   // junta los pedidos de toda la lista
        });
      })();
      pendMini[id] = p;
      p.then(() => { delete pendMini[id]; });
      return p;
    }
    function vaciarColaMini() {
      relojMini = null;
      const lote = colaMini.splice(0, 30);
      if (colaMini.length) relojMini = setTimeout(vaciarColaMini, 0);
      if (!lote.length) return;
      const ids = lote.map(x => x[0]);
      let guardadas = 0;
      const entregar = (id, uri) => {
        if (uri && estadoGlobal.user) { cacheMiniaturas[id] = uri; CajaLocal.guardar(CAJA_FOTOS, 'foto/' + id, uri); guardadas++; }
        lote.filter(x => x[0] === id).forEach(x => x[1](uri || null));
      };
      const alFinal = () => { if (guardadas) CajaLocal.podar(CAJA_FOTOS, MAX_FOTOS_GUARDADAS); };
      const unoPorUno = () => {
        let quedan = ids.length;
        ids.forEach(id => GS()
          .withFailureHandler(() => { entregar(id, null); if (!--quedan) alFinal(); })
          .withSuccessHandler(r => { entregar(id, r && r.success ? r.dataUri : null); if (!--quedan) alFinal(); })
          .obtenerMiniaturaBase64(id));
      };
      if (ids.length === 1) return unoPorUno();
      GS()
        .withFailureHandler(unoPorUno)
        .withSuccessHandler(r => {
          if (!r || !r.success || !r.fotos) return unoPorUno();   // Apps Script anterior a la v18
          ids.forEach(id => entregar(id, r.fotos[id] || null));
          alFinal();
        })
        .obtenerMiniaturasLote(ids);
    }
    /** Al abrir la app: las fotos guardadas pasan a memoria para pintarse sin esperar. */
    function precargarFotosGuardadas() {
      return CajaLocal.todas(CAJA_FOTOS).then(t => {
        Object.keys(t).forEach(k => { const id = k.replace(/^foto\//, ''); if (id && t[k]) cacheMiniaturas[id] = t[k]; });
      });
    }
    if (LS.get(CLAVE_TOKEN)) precargarFotosGuardadas();


    function actualizarAvataresUI() {
      if (!estadoGlobal.user) return;
      const url = urlFotoConCache(estadoGlobal.user.urlFotoPerfil) || obtenerAvatarFallback(estadoGlobal.user.nombre);
      const ids = ['avatarAlumnoBanner', 'avatarAlumnoSidebar', 'avatarCoachHeader', 'avatarCoachMovil', 'avatarAlumnoTop', 'avatarAlumnoPerfil'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.referrerPolicy = 'no-referrer';
        el.dataset.b64Try = '';
        el.onerror = () => cargarFotoSegura(el, true);
        el.src = url;
      });
    }

    function abrirModalPerfil() {
      if (!estadoGlobal.user) return;
      document.getElementById('perfNombre').value = estadoGlobal.user.nombre || '';
      document.getElementById('perfUsuario').value = estadoGlobal.user.usuario || '';
      document.getElementById('inputFotoPerfil').value = '';
      
      const url = urlFotoConCache(estadoGlobal.user.urlFotoPerfil) || obtenerAvatarFallback(estadoGlobal.user.nombre);
      const prev = document.getElementById('previewFotoPerfil');
      prev.referrerPolicy = 'no-referrer';
      prev.dataset.b64Try = '';
      prev.onerror = () => cargarFotoSegura(prev, true);
      prev.src = url;

      document.getElementById('passActual').value = '';
      document.getElementById('passNueva').value = '';
      document.getElementById('passConfirmar').value = '';

      cambiarTabPerfil('datos');
      renderPerfilExtra();
      document.getElementById('modalPerfil').classList.remove('hidden');
    }

    // ==================== v23 · AJUSTES SEGÚN EL ROL (en «Mi perfil») ====================
    function renderPerfilExtra() {
      const cont = document.getElementById('perfilExtra');
      if (!cont || !estadoGlobal.user) return;
      const u = estadoGlobal.user;
      if (u.rol === 'COACH') {
        const msj = u.mensajeReporte || '';
        cont.innerHTML = `
          <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <label for="perfMensajeReporte" class="flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 uppercase tracking-wider">${ico('file-text', 'w-4 h-4')} Mensaje en tus reportes PDF</label>
            <textarea id="perfMensajeReporte" maxlength="240" rows="3" oninput="document.getElementById('perfMsjCuenta').textContent = this.value.length + '/240'"
              placeholder="Ej.: Sigue así, cada semana suma. ¡Vamos por más!" class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm">${escHtml(msj)}</textarea>
            <p class="flex justify-between text-[11px] text-slate-400"><span>Aparece al final del reporte, junto a tu foto y tu WhatsApp.</span><span id="perfMsjCuenta">${msj.length}/240</span></p>
          </div>` + bloqueFotosTelefono() + bloqueLegalPerfil();
        llenarFotosTelefono();
        return;
      }
      if (u.rol !== 'ALUMNO') { cont.innerHTML = ''; return; }
      const sel = 'w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm';
      const nv = nivelVoz(), vel = velocidadVoz();
      cont.innerHTML = `
        <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-3">
          <p class="flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 uppercase tracking-wider">${ico('volume-2', 'w-4 h-4')} Voz del modo guiado</p>
          <div><label for="perfVozNivel" class="block text-xs text-slate-400 mb-1">Cuándo habla</label>
            <select id="perfVozNivel" onchange="fijarNivelVoz(this.value)" class="${sel}">
              <option value="completa" ${nv === 'completa' ? 'selected' : ''}>Todo el entrenamiento</option>
              <option value="descanso" ${nv === 'descanso' ? 'selected' : ''}>Solo en el descanso</option>
              <option value="apagada" ${nv === 'apagada' ? 'selected' : ''}>Sin voz</option>
            </select></div>
          <div><label for="perfVozId" class="block text-xs text-slate-400 mb-1">Voz</label>
            <select id="perfVozId" onchange="fijarVozElegida(this.value); probarVoz()" class="${sel}"><option value="">Automática (recomendada)</option></select></div>
          <div><label for="perfVozVel" class="block text-xs text-slate-400 mb-1">Velocidad</label>
            <select id="perfVozVel" onchange="fijarVelocidadVoz(this.value); probarVoz()" class="${sel}">
              <option value="pausada" ${vel === 'pausada' ? 'selected' : ''}>Pausada</option>
              <option value="normal" ${vel === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="rapida" ${vel === 'rapida' ? 'selected' : ''}>Rápida</option>
            </select></div>
          <button type="button" onclick="probarVoz()" class="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 font-bold py-2.5 rounded-xl text-xs transition">${ico('play', 'w-4 h-4')} Probar voz</button>
          <p id="perfVozNota" class="text-[11px] text-slate-400 leading-relaxed"></p>
        </div>` + bloqueFotosTelefono() + bloqueLegalPerfil();
      llenarVocesPerfil();
      llenarFotosTelefono();
    }
    // ==================== v26 · TÉRMINOS Y CONDICIONES + POLÍTICA DE PRIVACIDAD ====================
    // Al entrar (primera vez, o cuando cambia la versión) se piden dos casillas: Términos + Privacidad + mayor de 18,
    // y datos de salud (alumno) o compromiso sobre los datos de sus alumnos (coach). Sin aceptar no se puede usar la app.
    // El texto viene de js/legal.js (generado desde legal/*.md). El servidor guarda la constancia en la hoja ACEPTACIONES.
    const CORREO_LEGAL = 'joelnavarro133@gmail.com';
    function origenApp() {
      try { if (window.Capacitor && (typeof Capacitor.isNativePlatform !== 'function' || Capacitor.isNativePlatform())) return 'apk'; } catch (e) {}
      return /script\.google|googleusercontent/i.test(location.hostname || '') ? 'gas' : 'web';
    }
    function legalPendiente(u) {
      u = u || estadoGlobal.user;
      return !!(u && u.legal && u.legal.aceptada === false && window.TEXTO_LEGAL);   // servidor sin v26: no pide nada
    }
    function revisarAceptacionLegal() { if (legalPendiente()) mostrarAceptacionLegal(); else cerrarAceptacionLegal(); }
    function cerrarAceptacionLegal() { const m = document.getElementById('modalLegal'); if (m) m.remove(); cerrarLectorLegal(); }
    function atrasLegal() { if (document.getElementById('modalLectorLegal')) cerrarLectorLegal(); }   // Atrás de Android: no la salta
    function mostrarAceptacionLegal() {
      if (document.getElementById('modalLegal') || !estadoGlobal.user) return;
      const T = window.TEXTO_LEGAL, coach = estadoGlobal.user.rol === 'COACH';
      const casilla = (id, texto) => `
        <label for="${id}" class="flex items-start gap-3 p-3 rounded-2xl bg-slate-900 border border-slate-700 cursor-pointer has-[:checked]:border-emerald-500/70">
          <input type="checkbox" id="${id}" onchange="actualizarBotonLegal()" class="mt-0.5 w-6 h-6 shrink-0 accent-emerald-500">
          <span class="text-sm text-slate-200 leading-snug">${texto}</span></label>`;
      const el = document.createElement('div');
      el.id = 'modalLegal';
      el.className = 'fixed inset-0 z-[140] bg-slate-950 overflow-y-auto';
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tituloLegal');
      el.innerHTML = `
        <div class="min-h-full flex items-center justify-center p-4" style="padding-top:max(1rem,env(safe-area-inset-top));padding-bottom:max(1rem,env(safe-area-inset-bottom))">
          <div class="w-full max-w-md">
            <div id="legalPaso1">
              <div class="flex items-center gap-3 mb-4"><span class="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">${ico('shield', 'w-7 h-7')}</span>
                <div><h2 id="tituloLegal" class="text-xl font-black text-white leading-tight focus:outline-none">Antes de continuar</h2>
                <p class="text-xs text-slate-400">Versión ${escHtml(T.version)} · ${escHtml(T.fecha.split('-').reverse().join('/'))}</p></div></div>
              <p class="text-sm text-slate-300 leading-relaxed">PRO COACHING tiene <b class="text-white">Términos y Condiciones</b> y una <b class="text-white">Política de Privacidad</b>. Léelos y marca las casillas para ${coach ? 'seguir usando la app' : 'seguir entrenando con la app'}.</p>
              <div class="grid grid-cols-2 gap-2 my-4">
                <button type="button" onclick="abrirLectorLegal('terminos')" class="min-h-[48px] rounded-2xl bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5">${ico('file-text', 'w-4 h-4')} Leer Términos</button>
                <button type="button" onclick="abrirLectorLegal('privacidad')" class="min-h-[48px] rounded-2xl bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5">${ico('lock', 'w-4 h-4')} Leer Privacidad</button>
              </div>
              <div class="space-y-2">
                ${casilla('legTerminos', 'Tengo <b class="text-white">18 años o más</b> y acepto los <b class="text-white">Términos y Condiciones</b> y la <b class="text-white">Política de Privacidad</b>.')}
                ${coach
                  ? casilla('legExtra', 'Como coach, soy <b class="text-white">responsable de los datos de mis alumnos</b>: los registro con su permiso, los uso solo para entrenarlos y los mantengo en reserva (punto 4 de los Términos).')
                  : casilla('legExtra', 'Autorizo a mi coach a registrar y usar mis <b class="text-white">datos de salud</b> (peso, medidas, % de grasa, fotos de evaluación y molestias) solo para mi entrenamiento (punto 3 de la Política de Privacidad).')}
              </div>
              <p id="legalError" class="hidden mt-3 text-sm text-rose-300" role="alert"></p>
              <button type="button" id="btnLegalOk" disabled onclick="enviarAceptacionLegal()" class="mt-4 w-full min-h-[52px] rounded-2xl bg-emerald-500 text-slate-950 font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${ico('check', 'w-5 h-5')} Aceptar y continuar</button>
              <button type="button" onclick="noAceptarLegal()" class="mt-2 w-full min-h-[44px] rounded-2xl text-slate-400 text-sm font-bold">No acepto</button>
              <p class="text-[11px] text-slate-400 text-center mt-3">Dudas o reclamos: <a href="mailto:${CORREO_LEGAL}" class="text-emerald-300 underline">${CORREO_LEGAL}</a></p>
            </div>
            <div id="legalPaso2" class="hidden text-center">
              <span class="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 text-amber-300 flex items-center justify-center mb-3">${ico('triangle-alert', 'w-7 h-7')}</span>
              <h2 class="text-xl font-black text-white">¿Seguro que no aceptas?</h2>
              <p class="text-sm text-slate-300 leading-relaxed mt-2">Sin aceptar no puedes usar PRO COACHING y se cerrará tu sesión. Si quieres que se den de baja tu cuenta y tus datos, escribe a ${coach ? '' : 'tu coach o a '}<a href="mailto:${CORREO_LEGAL}" class="text-emerald-300 underline">${CORREO_LEGAL}</a>.</p>
              <button type="button" onclick="volverLegal()" class="mt-5 w-full min-h-[52px] rounded-2xl bg-emerald-500 text-slate-950 font-extrabold">Volver a leer</button>
              <button type="button" onclick="cerrarAceptacionLegal(); cerrarSesion()" class="mt-2 w-full min-h-[48px] rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 font-bold inline-flex items-center justify-center gap-2">${ico('log-out', 'w-4 h-4')} Cerrar sesión</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(el);
      try { if (typeof guiado !== 'undefined' && guiado) cerrarModoGuiado(); } catch (e) {}
      setTimeout(() => { const t = document.getElementById('tituloLegal'); if (t) { t.tabIndex = -1; t.focus(); } }, 60);
    }
    function actualizarBotonLegal() {
      const b = document.getElementById('btnLegalOk');
      if (b) b.disabled = !(document.getElementById('legTerminos').checked && document.getElementById('legExtra').checked);
    }
    function noAceptarLegal() { document.getElementById('legalPaso1').classList.add('hidden'); document.getElementById('legalPaso2').classList.remove('hidden'); }
    function volverLegal() { document.getElementById('legalPaso2').classList.add('hidden'); document.getElementById('legalPaso1').classList.remove('hidden'); }
    function enviarAceptacionLegal() {
      const b = document.getElementById('btnLegalOk'), err = document.getElementById('legalError');
      const u = estadoGlobal.user, T = window.TEXTO_LEGAL;
      if (!b || !u || b.disabled) return;
      const ok = document.getElementById('legTerminos').checked, extra = document.getElementById('legExtra').checked;
      const coach = u.rol === 'COACH';
      b.disabled = true; b.innerHTML = ico('loader-circle', 'w-5 h-5 animate-spin') + ' Guardando…'; err.classList.add('hidden');
      const fallar = msj => { err.textContent = msj; err.classList.remove('hidden'); b.innerHTML = ico('check', 'w-5 h-5') + ' Aceptar y continuar'; actualizarBotonLegal(); };
      GS().withSuccessHandler(res => {
        if (!res || !res.success) { fallar((res && res.error) || 'No se pudo guardar tu aceptación. Inténtalo de nuevo.'); return; }
        u.legal = { version: res.version, aceptada: true, fecha: res.fecha };
        try {   // la sesión guardada en el teléfono también queda aceptada
          const snap = JSON.parse(LS.get(CLAVE_CACHE_SESION) || 'null');
          if (snap && snap.user) { snap.user.legal = u.legal; LS.set(CLAVE_CACHE_SESION, JSON.stringify(snap)); }
        } catch (e) {}
        cerrarAceptacionLegal();
        mostrarToast('✅ Gracias. Puedes volver a leer los Términos y la Política en Mi perfil.');
      }).withFailureHandler(() => fallar('Sin conexión: conéctate a internet y vuelve a tocar «Aceptar y continuar».'))
        .aceptarTerminos({ version: T.version, terminos: ok, salud: !coach && extra, coach: coach && extra, origen: origenApp() });
    }
    function abrirLectorLegal(cual) {
      cerrarLectorLegal();
      const T = window.TEXTO_LEGAL; if (!T) return;
      const titulo = cual === 'privacidad' ? 'Política de Privacidad' : 'Términos y Condiciones';
      const el = document.createElement('div');
      el.id = 'modalLectorLegal';
      el.className = 'fixed inset-0 z-[150] bg-slate-950 flex flex-col';
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', titulo);
      el.innerHTML = `
        <div class="flex items-center gap-2 px-3 py-2 border-b border-slate-800 bg-slate-900" style="padding-top:max(.5rem,env(safe-area-inset-top))">
          <button type="button" onclick="cerrarLectorLegal()" aria-label="Volver" class="w-11 h-11 rounded-xl bg-slate-800 text-slate-200 inline-flex items-center justify-center">${ico('arrow-left', 'w-5 h-5')}</button>
          <p class="font-extrabold text-white text-sm">${titulo}</p></div>
        <div class="flex-1 overflow-y-auto px-4 py-4" style="padding-bottom:max(1rem,env(safe-area-inset-bottom))">
          <article class="legal-texto max-w-2xl mx-auto">${cual === 'privacidad' ? T.privacidad : T.terminos}
            <p class="legal-pie">Versión ${escHtml(T.version)} · vigente desde el ${escHtml(T.fecha.split('-').reverse().join('/'))}</p></article>
          <button type="button" onclick="cerrarLectorLegal()" class="block w-full max-w-2xl mx-auto mt-4 min-h-[48px] rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 font-bold">Volver</button>
        </div>`;
      document.body.appendChild(el);
    }
    function cerrarLectorLegal() { const m = document.getElementById('modalLectorLegal'); if (m) m.remove(); }
    // v28 · ¿Este teléfono guarda las fotos? Si el navegador no deja guardar (modo privado, bloqueo de cookies,
    // navegador dentro de WhatsApp/Instagram), las fotos se descargan cada vez: se avisa y se dice cómo arreglarlo.
    function bloqueFotosTelefono() {
      return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3 mt-3">
          <p class="flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 uppercase tracking-wider mb-1.5">${ico('images', 'w-4 h-4')} Fotos en este teléfono</p>
          <p id="perfFotosTel" class="text-[11px] text-slate-400 leading-relaxed">Revisando…</p></div>`;
    }
    async function puedeGuardarFotos() {
      try {
        if (!window.caches) return false;
        const c = await caches.open('procoaching-prueba'), u = new URL('__local/prueba', location.href).href;
        await c.put(u, new Response('1')); const ok = !!(await c.match(u)); await c.delete(u);
        return ok;
      } catch (e) { return false; }
    }
    async function llenarFotosTelefono() {
      const el = document.getElementById('perfFotosTel'); if (!el) return;
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const instalada = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || !!window.Capacitor;
      const consejoIos = ios && !instalada ? ' Para que se conserven mejor, ábrela desde su ícono: en Safari toca Compartir › <b class="text-white">Agregar a inicio</b>.' : '';
      if (!(await puedeGuardarFotos())) {
        el.innerHTML = `<span class="block text-amber-300 font-bold mb-1">Este navegador no permite guardar fotos: por eso tardan cada vez que las abres.</span>
          Suele pasar en la <b class="text-white">navegación privada</b>, al abrir la app desde un enlace de WhatsApp o Instagram, o con «Bloquear todas las cookies» activado${ios ? ' (Ajustes › Safari)' : ''}. Ábrela en el navegador normal.${consejoIos}`;
        return;
      }
      let n = 0;
      try { const c = await caches.open(CAJA_FOTOS_EVAL); n = (await c.keys()).filter(k => k.url.indexOf('eval%2F') >= 0 || k.url.indexOf('eval/') >= 0).length; } catch (e) {}
      el.innerHTML = (n ? `<b class="text-white">${n} foto${n === 1 ? '' : 's'} de evaluación guardada${n === 1 ? '' : 's'}</b>: se ven sin esperar.`
        : 'Las fotos de evaluación se guardan aquí la primera vez que las ves; después se ven sin esperar.') + consejoIos;
    }
    /** Pide al navegador que no borre lo guardado cuando necesite espacio (Safari y Chrome lo respetan si pueden). */
    function pedirAlmacenPersistente() {
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(ya => { if (!ya) navigator.storage.persist().catch(() => {}); }).catch(() => {}); } catch (e) {}
    }
    function bloqueLegalPerfil() {
      const T = window.TEXTO_LEGAL, u = estadoGlobal.user;
      if (!T || !u) return '';
      const l = u.legal || {};
      const f = l.fecha ? new Date(l.fecha) : null;
      const estado = l.aceptada ? 'Aceptaste la versión ' + escHtml(l.version || T.version) + (f && !isNaN(f) ? ' el ' + f.toLocaleDateString('es-PE') : '') + '.' : 'Versión ' + escHtml(T.version) + '.';
      return `
        <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 mt-3">
          <p class="flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 uppercase tracking-wider">${ico('shield', 'w-4 h-4')} Términos y privacidad</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="abrirLectorLegal('terminos')" class="min-h-[44px] rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold">Términos y Condiciones</button>
            <button type="button" onclick="abrirLectorLegal('privacidad')" class="min-h-[44px] rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold">Política de Privacidad</button>
          </div>
          <p class="text-[11px] text-slate-400">${estado} Dudas, reclamos o baja de tus datos: <a href="mailto:${CORREO_LEGAL}" class="text-emerald-300 underline">${CORREO_LEGAL}</a></p>
        </div>`;
    }
    async function llenarVocesPerfil() {
      const s = document.getElementById('perfVozId'), nota = document.getElementById('perfVozNota');
      if (!s) return;
      if (window.reintentarVozNativa && !window.VozNativa) { await window.reintentarVozNativa(); if (!document.getElementById('perfVozId')) return; }   // v25
      const voces = await opcionesVoz();
      const elegida = vozLS.leer(VOZ_CLAVE_ELEGIDA) || '';
      s.innerHTML = '<option value="">Automática (recomendada)</option>' + voces.map(v =>
        `<option value="${escHtml(v.id)}" ${v.id === elegida ? 'selected' : ''}>${escHtml(v.nombre)}${v.sugerida ? ' ★' : ''} — ${escHtml(v.detalle)}</option>`).join('');
      if (nota) {
        // v25: si el teléfono no tiene español, habla la voz grabada de PRO COACHING y se ofrece instalar la del teléfono
        nota.innerHTML = window.VozNativaEstado === 'sin-espanol'
          ? `<span class="block text-amber-300 font-bold mb-1">Tu teléfono no tiene una voz en español instalada.</span>
             Mientras tanto te habla la <b class="text-white">Voz de PRO COACHING</b> (grabada). Si prefieres la de tu teléfono:
             <button type="button" onclick="window.instalarVozNativa && window.instalarVozNativa()" class="mt-2 mb-1 w-full min-h-[44px] rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5">${ico('download', 'w-4 h-4')} Instalar voz en español</button>
             <span class="block">En Samsung: Ajustes › Administración general › Salida de texto a voz › elige el motor (Samsung o Google) › ⚙ › Instalar datos de voz › Español. Luego vuelve a abrir esta pantalla.</span>`
          : window.VozNativa
            ? 'Prueba varias y quédate con la que suene más natural. Las de «mejor calidad» necesitan internet. ¿Suenan robóticas? En Ajustes › Accesibilidad › Salida de texto a voz elige «Servicios de voz de Google» y descarga Español. La «Voz de PRO COACHING» funciona en cualquier teléfono.'
            : vocesWebEs().length
              ? 'Prueba varias y quédate con la que suene más natural (★ = la recomendada). En Microsoft Edge hay voces «Natural» muy realistas.'
              : 'Este equipo no tiene una voz en español: te habla la <b class="text-white">Voz de PRO COACHING</b> (grabada).';
      }
    }
    function probarVoz() {
      const n = String((estadoGlobal.user && estadoGlobal.user.nombre) || '').trim().split(/\s+/)[0] || '';
      detenerVoz();
      const ok = hablar(`¡Hola${n ? ', ' + nombreVoz(n) : ''}! Así te acompaño en el modo guiado. Serie 1 de 4: ${kgVoz('42.5')}, 10 repeticiones. ¡Vamos!`, { forzar: true });
      if (!ok) mostrarToast('No hay una voz en español disponible en este equipo.');
    }

    function cerrarModalPerfil() {
      document.getElementById('modalPerfil').classList.add('hidden');
    }

    function cambiarTabPerfil(tab) {
      const formDatos = document.getElementById('formPerfilDatos');
      const formPass = document.getElementById('formPerfilPass');
      const btnDatos = document.getElementById('tabBtnPerfilDatos');
      const btnPass = document.getElementById('tabBtnPerfilPass');

      if (tab === 'datos') {
        formDatos.classList.remove('hidden');
        formPass.classList.add('hidden');
        btnDatos.className = 'py-2 rounded-lg text-xs font-extrabold bg-emerald-500 text-slate-950 transition';
        btnPass.className = 'py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
      } else {
        formDatos.classList.add('hidden');
        formPass.classList.remove('hidden');
        btnPass.className = 'py-2 rounded-lg text-xs font-extrabold bg-emerald-500 text-slate-950 transition';
        btnDatos.className = 'py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
      }
    }

    async function previsualizarAvatar(input) {
      if (input.files && input.files[0]) {
        const base64 = await comprimirImagen(input.files[0], 500, 0.85);
        document.getElementById('previewFotoPerfil').src = base64;
      }
    }

    async function guardarCambiosPerfil() {
      const nuevoNombre = document.getElementById('perfNombre').value.trim();
      const nuevoUsuario = document.getElementById('perfUsuario').value.trim();
      const fileInput = document.getElementById('inputFotoPerfil');
      const btn = document.getElementById('btnGuardarPerfil');

      if (!nuevoNombre || !nuevoUsuario) {
        return avisar('El nombre y el usuario no pueden quedar vacíos.', 'atencion');
      }

      btn.innerText = 'Guardando en Drive y Sheets...';
      btn.disabled = true;

      let fotoBase64 = null;
      if (fileInput.files.length > 0) {
        fotoBase64 = await comprimirImagen(fileInput.files[0], 500, 0.85);
      }

      const payload = {
        idUsuario: estadoGlobal.user.id,
        nuevoNombre,
        nuevoUsuario,
        fotoBase64
      };
      const campoMsj = document.getElementById('perfMensajeReporte');   // v23: solo el coach
      if (campoMsj && estadoGlobal.user.rol === 'COACH') payload.mensajeReporte = campoMsj.value.trim();

      GS()
        .withSuccessHandler(res => {
          btn.innerText = 'Guardar Cambios de Perfil';
          btn.disabled = false;
          if (!res.success) return avisar(res.error, 'error');

          estadoGlobal.user.nombre = res.userActualizado.nombre;
          estadoGlobal.user.usuario = res.userActualizado.usuario;
          estadoGlobal.user.folderId = res.userActualizado.folderId;
          if (res.userActualizado.mensajeReporte !== undefined) estadoGlobal.user.mensajeReporte = res.userActualizado.mensajeReporte;
          if (res.userActualizado.urlFotoPerfil) {
            estadoGlobal.user.urlFotoPerfil = res.userActualizado.urlFotoPerfil;
          }

          const saludoEl = document.getElementById('saludoAlumno');
          if (saludoEl) {
            const primero = (estadoGlobal.user.nombre || '').trim().split(/\s+/)[0] || '';
            saludoEl.textContent = 'Hola, ' + primero.charAt(0).toUpperCase() + primero.slice(1).toLowerCase();
          }
          
          const coachWel = document.getElementById('coachWelcome');
          if (coachWel) coachWel.innerText = estadoGlobal.user.nombre;

          actualizarAvataresUI();
          avisar(res.mensaje, 'exito');
          cerrarModalPerfil();
        })
        .actualizarPerfilUsuario(payload);
    }

    async function ejecutarCambioPassword() {
      const actual = document.getElementById('passActual').value;
      const nueva = document.getElementById('passNueva').value;
      const confirmar = document.getElementById('passConfirmar').value;
      const btn = document.getElementById('btnGuardarPass');

      if (!actual || !nueva || !confirmar) return avisar('Completa los tres campos de contraseña.', 'atencion');
      if (nueva.length < 4) return avisar('La nueva contraseña debe tener al menos 4 caracteres.', 'atencion');
      if (nueva !== confirmar) return avisar('La nueva contraseña y su confirmación no coinciden.', 'atencion');

      btn.innerText = 'Cifrando y actualizando...';
      btn.disabled = true;

      const hashActual = await sha256(actual);
      const hashNuevo = await sha256(nueva);

      GS()
        .withSuccessHandler(res => {
          btn.innerText = 'Actualizar Contraseña';
          btn.disabled = false;
          avisar(res.mensaje || res.error, res.success ? 'exito' : 'error');
          if (res.success) cerrarModalPerfil();
        })
        .cambiarPasswordUsuario(estadoGlobal.user.id, hashActual, hashNuevo);
    }

    function cerrarSesion(sinAvisarServidor) {
      const tokenActual = estadoGlobal.user && estadoGlobal.user.token;
      if (tokenActual && sinAvisarServidor !== true) {
        try { google.script.run.withFailureHandler(() => {}).cerrarSesionServidor(tokenActual); } catch (e) {}
      }
      cerrarAceptacionLegal();               // v26
      LS.del(CLAVE_TOKEN);
      LS.del(CLAVE_CACHE_SESION);          // los datos guardados en el teléfono se borran al salir
      CajaLocal.borrarDatosUsuario();       // v18: fotos de perfil y vistas guardadas
      if (typeof window.cancelarRecordatorioEntreno === 'function') window.cancelarRecordatorioEntreno();   // v19
      Object.keys(cacheMiniaturas).forEach(k => delete cacheMiniaturas[k]);
      Object.keys(cacheFotosDrive).forEach(k => delete cacheFotosDrive[k]);
      if (typeof panelCoach !== 'undefined') panelCoach = null;
      detenerCronometro();
      detenerSenalActividad();
      if (typeof detenerActividadCoach === 'function') detenerActividadCoach();
      if (typeof detenerVivoCoach === 'function') detenerVivoCoach();
      recordsData = null; recordsEdicion = null; clubesEdicion = null; precargaRecordsEn = '';
      LS.del(CLAVE_MARCAS_HOY);
      Object.values(estadoGlobal.charts || {}).forEach(c => { if (c) c.destroy(); });
      estadoGlobal = {
        user: null, alumnos: [], plantillas: [], semanas: [], progLocal: null, progresoActual: [], rutinaActual: [], catalogo: [],
        historialRutinas: [], edicionRutina: null, duplicando: null, diaSeleccionado: 'LUNES',
        charts: { peso: null, composicion: null, perimetrosCore: null, perimetrosBrazos: null, perimetrosPiernas: null, pliegues: null, diametros: null },
        timerInterval: null
      };
      bloquearSelectoresEdicion(false);
      ['coachView', 'alumnoView', 'modalPerfil', 'modal1RM', 'modalTablasMetricas', 'modalComposicion',
       'modalGraficoDelta', 'modalAyudaGym', 'modalFotoCompleta', 'modalCatalogo', 'modalEjercicio',
       'hojaCronometro', 'hojaCheckin', 'hojaDuplicar', 'avisoEdicionRutina', 'hojaMasCoach', 'hojaNivelCoach'].forEach(id => {
        const el = document.getElementById(id); if (el) el.classList.add('hidden');
      });
      ['contenedorComparativaCoach', 'contenedorRutinaAlumno', 'contenedorHistorialAlumno',
       'resumenInicioCards', 'listaConstructorRutina', 'contenedorHoyCoach', 'contenedorMensajesCoach', 'tarjetasAlumnosCoach'].forEach(id => {
        const el = document.getElementById(id); if (el) el.innerHTML = '';
      });
      const btnGuardar = document.getElementById('btnGuardarRutina');
      if (btnGuardar) { btnGuardar.disabled = false; btnGuardar.innerText = 'Guardar Rutina'; }
      document.getElementById('loginView').classList.remove('hidden');
      document.getElementById('loginPass').value = '';
      const btn = document.getElementById('btnLogin'); if (btn) btn.disabled = false;
    }

    function togglePlicometro() {
  const estado = document.getElementById('evTienePlicometro').value;
  const panel = document.getElementById('seccionPliegues');
  if (estado === 'SI') {
    panel.classList.remove('hidden');
  } else {
    panel.classList.add('hidden');
    // Limpiar campos para evitar conflictos de cálculo
    ['evSubescapular', 'evTricipital', 'evBicipital', 'evSupracrestal', 'evSuprailiaca', 'evAbdominal'].forEach(id => {
      document.getElementById(id).value = '';
    });
  }
}

function actualizarLabelCintura() {
  const sexo = document.getElementById('evSexo').value;
  const label = document.getElementById('labelCintura');
  if (sexo === 'M') {
    label.innerHTML = 'Cintura <span class="text-amber-400 font-black">(Medir en Ombligo)</span>';
  } else {
    label.innerText = 'Cintura (CM)';
  }
}

function calcularComposicionAutomatica() {
  const peso = parseFloat(document.getElementById('evPeso').value) || 0;
  const talla = parseFloat(document.getElementById('evTalla').value) || 0;
  const edad = parseFloat(document.getElementById('evEdad').value) || 0;
  const sexo = document.getElementById('evSexo').value;
  const cuello = parseFloat(document.getElementById('evCuello').value) || 0;
  const cintura = parseFloat(document.getElementById('evCintura').value) || 0;
  const cadera = parseFloat(document.getElementById('evCadera').value) || 0;
  const tienePlico = document.getElementById('evTienePlicometro').value === 'SI';
  
  // 1. Cálculo de IMC
  if (peso > 0 && talla > 0) {
    const tallaM = talla / 100;
    document.getElementById('evImc').value = (peso / (tallaM * tallaM)).toFixed(2);
  } else {
    document.getElementById('evImc').value = '';
  }

  // Inicializar en null para detectar si se intentó hacer el cálculo
  let porcentajeGrasa = null; 

  // 2. Cálculo de % Grasa
  if (!tienePlico) {
    // FÓRMULA MARINA EEUU
    if (peso > 0 && talla > 0 && cuello > 0 && cintura > 0) {
      if (sexo === 'M') {
        const val = cintura - cuello;
        if (val > 0) {
          const d = 1.0324 - 0.19077 * Math.log10(val) + 0.15456 * Math.log10(talla);
          porcentajeGrasa = (495 / d) - 450;
        } else {
          porcentajeGrasa = -1; // Forzar error matemático para activar alerta
        }
      } else if (sexo === 'F' && cadera > 0) {
        const val = cintura + cadera - cuello;
        if (val > 0) {
          const d = 1.29579 - 0.35004 * Math.log10(val) + 0.22100 * Math.log10(talla);
          porcentajeGrasa = (495 / d) - 450;
        } else {
          porcentajeGrasa = -1; // Forzar error matemático para activar alerta
        }
      }
    }
  } else {
    // FÓRMULA PLICOMETRÍA
    const tricipital = parseFloat(document.getElementById('evTricipital').value) || 0;
    const bicipital = parseFloat(document.getElementById('evBicipital').value) || 0;
    const subescapular = parseFloat(document.getElementById('evSubescapular').value) || 0;
    const suprailiaca = parseFloat(document.getElementById('evSuprailiaca').value) || 0;
    
    if (tricipital > 0 && bicipital > 0 && subescapular > 0 && suprailiaca > 0 && edad > 0) {
      const sumFolds = tricipital + bicipital + subescapular + suprailiaca;
      const logSum = Math.log10(sumFolds);
      let d = 0;
      if (sexo === 'M') {
        if(edad < 17) d = 1.1533 - 0.0643 * logSum;
        else if(edad <= 29) d = 1.1631 - 0.0632 * logSum;
        else if(edad <= 39) d = 1.1422 - 0.0544 * logSum;
        else if(edad <= 49) d = 1.1620 - 0.0700 * logSum;
        else d = 1.1715 - 0.0779 * logSum;
      } else {
        if(edad < 17) d = 1.1369 - 0.0598 * logSum;
        else if(edad <= 29) d = 1.1599 - 0.0717 * logSum;
        else if(edad <= 39) d = 1.1423 - 0.0632 * logSum;
        else if(edad <= 49) d = 1.1333 - 0.0612 * logSum;
        else d = 1.1339 - 0.0645 * logSum;
      }
      porcentajeGrasa = ((4.95 / d) - 4.5) * 100; 
    }
  }

  // 3. Mostrar Resultados en Pantalla y Controlar Alerta
  const alerta = document.getElementById('alertaMedidasAtipicas');
  const btnEval = document.getElementById('btnGuardarEvaluacion');
  const bloquearGuardado = (bloquear) => {
    if (!btnEval || btnEval.innerText !== 'Guardar Evaluación y Subir Fotos') return;   // no tocar mientras guarda
    btnEval.disabled = bloquear;
    btnEval.classList.toggle('opacity-40', bloquear);
    btnEval.classList.toggle('cursor-not-allowed', bloquear);
    btnEval.title = bloquear ? 'Corrige las medidas marcadas en rojo para poder guardar' : '';
  };

  if (porcentajeGrasa !== null) {
    if (porcentajeGrasa > 0 && porcentajeGrasa < 100) {
      // Cálculo exitoso y lógico: mostrar valores visualmente
      document.getElementById('evGrasa').value = porcentajeGrasa.toFixed(2);
      
      const masaGrasa = peso * (porcentajeGrasa / 100);
      const masaMagra = peso - masaGrasa; 
      document.getElementById('evMasa').value = masaMagra.toFixed(2);
      
      if (alerta) alerta.classList.add('hidden'); // Ocultar alerta
      bloquearGuardado(false);
    } else {
      // Cálculo atípico o matemáticamente imposible: limpiar casillas y mostrar alerta visual
      document.getElementById('evGrasa').value = '';
      document.getElementById('evMasa').value = '';
      if (alerta) alerta.classList.remove('hidden'); 
      bloquearGuardado(true);
    }
  } else {
    // Faltan datos para procesar la fórmula (Estado por defecto al cargar)
    document.getElementById('evGrasa').value = '';
    document.getElementById('evMasa').value = '';
    if (alerta) alerta.classList.add('hidden'); 
    bloquearGuardado(false);
  }
}
  
// --- LÓGICA DE GRÁFICOS DINÁMICOS DELTA ---
    let chartDeltaActivo = null;
    
    function abrirGraficoDelta(key, label, unidad) {
      document.getElementById('modalGraficoDelta').classList.remove('hidden');
      document.getElementById('tituloGraficoDelta').innerText = `Evolución: ${label}`;

      const progreso = estadoGlobal.progresoActual;
      if (!progreso || progreso.length === 0) return;

      const labels = progreso.map(p => p.fecha);
      const data = progreso.map(p => {
        const v = parseFloat(p[key]);
        return isNaN(v) || v === 0 ? null : v;
      });

      const ctx = document.getElementById('canvasGraficoDelta');
      if (chartDeltaActivo) chartDeltaActivo.destroy();

      chartDeltaActivo = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: `${label} (${unidad})`,
            data: data,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            borderWidth: 3,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true,
            tension: 0.3,
            spanGaps: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: '#1e293b' }, ticks: { color: '#cbd5e1' } },
            y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' }, title: { display: true, text: unidad, color: '#64748b' } }
          }
        }
      });
    }

        // --- DICCIONARIO GYM "EN CRISTIANO" ---
    const DICCIONARIO_GYM = {
      'TEMPO': {
        tituloHTML: '<div class="flex items-center gap-3"><span class="text-2xl text-emerald-400 bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">' + ico('timer', 'w-7 h-7') + '</span><div><span class="block text-[11px] text-emerald-400 font-bold tracking-widest uppercase">Metodología Clave</span><h3 class="text-base sm:text-lg font-black text-white">Guía de TEMPO (4 dígitos: ej. 3-1-1-0)</h3></div></div>',
        descHTML: '<p class="text-sm text-slate-200 mb-2">El tempo dice <b>cuántos segundos dura cada parte de una repetición</b>. Son 4 números, siempre en este orden:</p>' +
          '<p class="text-xs text-slate-400 mb-3">Ejemplo <b class="text-amber-300 font-mono">2-0-1-0</b> en sentadilla: bajas en 2 segundos, no te detienes abajo, subes en 1 segundo y no te detienes arriba. Cada repetición dura 3 segundos.</p>' +
          '<div class="grid grid-cols-2 gap-2">' +
          '<div class="bg-sky-500/5 p-3 rounded-xl border border-sky-500/30"><span class="block text-xs font-black text-sky-300 mb-1 tracking-wider">1 · BAJAS</span><span class="text-xs text-slate-300">La bajada, despacio y controlada (excéntrica).</span></div>' +
          '<div class="bg-slate-500/5 p-3 rounded-xl border border-slate-500/30"><span class="block text-xs font-black text-slate-300 mb-1 tracking-wider">2 · PAUSA ABAJO</span><span class="text-xs text-slate-300">Segundos quieto abajo, sin rebotar.</span></div>' +
          '<div class="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/30"><span class="block text-xs font-black text-emerald-300 mb-1 tracking-wider">3 · SUBES</span><span class="text-xs text-slate-300">La subida, con fuerza (concéntrica).</span></div>' +
          '<div class="bg-slate-500/5 p-3 rounded-xl border border-slate-500/30"><span class="block text-xs font-black text-slate-300 mb-1 tracking-wider">4 · PAUSA ARRIBA</span><span class="text-xs text-slate-300">Segundos quieto arriba antes de volver a bajar.</span></div>' +
          '</div>' +
          '<p class="text-xs text-slate-400 mt-3">«X» significa lo más rápido que puedas con buena técnica. En el modo guiado toca <b class="text-amber-300">Guía de tempo</b> y sigue el círculo: te marca cada parte con su cuenta.</p>'
      },
      'BISERIE': { 
        tituloHTML: '<h3 class="text-lg font-black text-emerald-400">' + ico('zap', 'w-5 h-5') + ' Bi-Serie (Súper Serie)</h3>', 
        descHTML: 'Es hacer 2 ejercicios distintos de corrido, uno justo después del otro. Solo descansas cuando terminas ambos. Prepárate para sudar.' 
      },
      'TRISERIE': { 
        tituloHTML: '<h3 class="text-lg font-black text-emerald-400">' + ico('flame', 'w-5 h-5') + ' Tri-Serie</h3>', 
        descHTML: 'Igual que la Bi-Serie, pero con 3 ejercicios seguidos sin parar. Es un trabajo intenso para agotar el músculo rápido.' 
      },
      'DROPSET': { 
        tituloHTML: '<h3 class="text-lg font-black text-emerald-400">' + ico('trending-down', 'w-5 h-5') + ' Drop Set (Serie Descendente)</h3>', 
        descHTML: 'Haces el ejercicio hasta que no puedas más (FALLO) o poner un peso que en la ultima repetición ya no puedas mas (FALLO), le bajas el peso rápido y sigues haciendo más repeticiones sin descansar. Te ayuda a exprimir al máximo tus fuerzas.' 
      },
      'ASCENDING': { 
        tituloHTML: '<h3 class="text-lg font-black text-emerald-400">' + ico('trending-up', 'w-5 h-5') + ' Serie Ascendente</h3>', 
        descHTML: 'Vas subiendo el peso en cada serie que haces. Excelente para ganar fuerza poco a poco en el mismo entrenamiento.' 
      },
      'PIRAMIDE': { 
        tituloHTML: '<h3 class="text-lg font-black text-emerald-400">' + ico('arrow-up-down', 'w-5 h-5') + ' Pirámide Completa</h3>', 
        descHTML: 'Empiezas con poco peso y hartas repeticiones, vas subiendo el peso (y bajando repeticiones) y luego vuelves a bajar el peso. Un bombardeo total para el músculo.' 
      }
    };

    function mostrarAyudaGym(termino) {
      const info = DICCIONARIO_GYM[termino];
      if (!info) return;
      document.getElementById('headerAyudaGym').innerHTML = info.tituloHTML;
      document.getElementById('descAyudaGym').innerHTML = info.descHTML;
      document.getElementById('modalAyudaGym').classList.remove('hidden');
    }

    // ==================== ACTIVIDAD (v11): señal de la app del alumno ====================
    // Cada 2 minutos (solo con la app abierta y visible) avisa al servidor: origen y cuánto entrenó hoy.
    const CLAVE_MARCAS_HOY = 'proc_marcas_hoy_v1';
    let senalIntervalo = null, senalPendiente = null, ultimaSenal = 0;

    function marcasHoy() {
      const hoy = fechaLocalISO();
      try {
        const d = JSON.parse(LS.get(CLAVE_MARCAS_HOY) || 'null');
        if (d && d.fecha === hoy && d.claves) return d;
      } catch (e) {}
      return { fecha: hoy, claves: {} };
    }
    /** Lo llama escribirProg() cada vez que el alumno marca o desmarca una serie o un ejercicio. */
    function registrarMarcaHoy(clave, marcada) {
      if (!estadoGlobal.user || estadoGlobal.user.rol !== 'ALUMNO') return;
      const d = marcasHoy();
      if (marcada) d.claves[clave] = 1; else delete d.claves[clave];
      LS.set(CLAVE_MARCAS_HOY, JSON.stringify(d));
      clearTimeout(senalPendiente);
      senalPendiente = setTimeout(enviarSenalActividad, 5000);   // agrupa varios toques seguidos (v18: 5 s para el «en vivo» del coach)
    }
    function resumenHoy() {
      const claves = Object.keys(marcasHoy().claves);
      const series = claves.filter(k => /::s\d+_ok$/.test(k)).length;
      const ejercicios = new Set(claves.map(k => k.split('::')[0])).size;
      return { series: series || (ejercicios ? ejercicios : 0), ejercicios };
    }
    /** v18 · Lo que el coach ve «en vivo»: series marcadas HOY por ejercicio, con sus kg. */
    function avanceEnVivo() {
      const claves = Object.keys(marcasHoy().claves);
      if (!claves.length) return null;
      const porEj = {}, dias = {};
      claves.forEach(k => {
        const m = /^([^|]+)\|(.+?)::(?:s(\d+)_ok|ok)$/.exec(k);
        if (!m) return;
        const clave = m[1] + '|' + m[2];
        dias[m[1]] = (dias[m[1]] || 0) + 1;
        const e = porEj[clave] = porEj[clave] || { d: m[1], b: m[2], s: [], kg: [], ok: false };
        if (m[3]) { e.s.push(+m[3]); e.kg.push(leerProg(clave + '::s' + m[3] + '_peso') || ''); }
        else e.ok = true;
      });
      const dia = Object.keys(dias).sort((a, b) => dias[b] - dias[a])[0] || '';
      const e = Object.values(porEj).filter(x => x.d === dia).slice(0, 40).map(x => {
        const orden = x.s.map((n, i) => [n, x.kg[i]]).sort((a, b) => a[0] - b[0]);
        return { b: x.b, s: orden.map(o => o[0]), kg: orden.map(o => o[1]), ok: x.ok };
      });
      return { d: dia, e: e };
    }
    function origenApp() {
      try { return (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) ? 'app' : 'web'; } catch (e) { return 'web'; }
    }
    function enviarSenalActividad() {
      if (!estadoGlobal.user || estadoGlobal.user.rol !== 'ALUMNO' || document.hidden) return;
      ultimaSenal = Date.now();
      senalDesconectada = false;
      const r = resumenHoy();
      try {
        GS().withSuccessHandler(() => {}).withFailureHandler(() => {})
          .registrarActividad({ origen: origenApp(), seriesHoy: r.series, ejerciciosHoy: r.ejercicios, fecha: fechaLocalISO(), vivo: avanceEnVivo() });
      } catch (e) {}
    }
    function iniciarSenalActividad() {
      detenerSenalActividad();
      enviarSenalActividad();
      senalIntervalo = setInterval(enviarSenalActividad, 120000);
    }
    function detenerSenalActividad() {
      clearInterval(senalIntervalo); clearTimeout(senalPendiente);
      senalIntervalo = null; senalPendiente = null;
    }
    // v23: al minimizar o cerrar la app el alumno deja de figurar «en línea» en segundos (no a los 5 min).
    // Lo marcado hoy se conserva: si solo apagó la pantalla en el descanso, sigue en «Entrenando ahora».
    let senalDesconectada = false;
    function avisarDesconexion() {
      if (!senalIntervalo || senalDesconectada || !estadoGlobal.user || estadoGlobal.user.rol !== 'ALUMNO') return;
      senalDesconectada = true;
      try { GS().withSuccessHandler(() => {}).withFailureHandler(() => {}).desconectarActividad({ cerrar: false }); } catch (e) {}
    }
    function reanudarSenal() {
      if (senalIntervalo && !document.hidden && (senalDesconectada || Date.now() - ultimaSenal > 60000)) enviarSenalActividad();
    }
    window.avisarDesconexionApp = avisarDesconexion;   // nativo.js: la app de Android pasó a segundo plano
    window.reanudarSenalApp = reanudarSenal;
    document.addEventListener('visibilitychange', () => { if (document.hidden) avisarDesconexion(); else reanudarSenal(); });
    window.addEventListener('pagehide', () => avisarDesconexion());

    // ==================== RÉCORDS (v12 «Kinetic Obsidian»): pantalla compartida por alumno y coach ====================
    let recordsData = null, recordsContenedor = '', recordsEjSel = -1, recordsGrupo = 'M', recordsEdicion = null;
    let recordsPeriodo = 'S', clubesEdicion = null;
    const GRUPOS_RANKING = [['M', 'Hombres'], ['F', 'Mujeres'], ['X', 'Sin categoría']];
    const PERIODOS_REC = [['S', 'Esta semana'], ['M', 'Este mes'], ['H', 'Histórico']];
    const REACCIONES_REC = [['PUNO', '👊'], ['FUEGO', '🔥'], ['APLAUSO', '👏']];
    const MEDALLAS = ['🥇', '🥈', '🥉'];
    const LIMITE_PERIODO = { S: 7, M: 30, H: 0 };

    function cargarRecords(idCont) {
      recordsContenedor = idCont;
      const cont = document.getElementById(idCont);
      if (!cont) return;
      if (!recordsData) cont.innerHTML = esqueleto('tarjetas', 3, 'Cargando récords');
      else if (!cont.childElementCount) renderRecords();   // v18.1: ya se trajo en segundo plano → se ve al instante
      // v18: mientras llega la respuesta, se muestra el último muro guardado en el teléfono
      const claveRec = 'records/' + ((estadoGlobal.user && estadoGlobal.user.id) || '');
      let llegoServidor = false;
      if (!recordsData) CajaLocal.leerJSON(CAJA_VISTAS, claveRec).then(g => {
        if (!g || !g.success || llegoServidor || recordsData || recordsContenedor !== idCont) return;
        aplicarDatosRecords(g);
        renderRecords();
      });
      GS().withSuccessHandler(res => {
        llegoServidor = true;
        if (!res || !res.success) {
          cont.innerHTML = '<div class="ko"><p class="t-err text-sm">' + escHtml((res && res.error) || 'No se pudieron cargar los récords.') + '</p></div>';
          return;
        }
        aplicarDatosRecords(res);
        if (estadoGlobal.user) CajaLocal.guardarJSON(CAJA_VISTAS, claveRec, res);
        renderRecords();
      }).obtenerRecords();
    }
    function aplicarDatosRecords(res) {
      recordsData = res;
      if (recordsEjSel >= (res.ranking || []).length) recordsEjSel = -1;
      if (res.esCoach) {
        recordsEdicion = (res.ejercicios || []).map(e => ({ idEjercicio: e.idEjercicio, nombre: e.nombre }));
        clubesEdicion = typeof clubesParaEdicion === 'function' ? clubesParaEdicion(res.clubes) : [];
      }
    }
    // v18.1 · El muro se trae en segundo plano unos segundos después de abrir la app,
    // así al tocar «Récords» ya está listo (y queda guardado en el teléfono para la próxima vez).
    let precargaRecordsEn = '';
    function precargarRecords() {
      const quien = estadoGlobal.user && estadoGlobal.user.id;
      if (!quien || precargaRecordsEn === quien) return;   // una vez por sesión
      precargaRecordsEn = quien;
      setTimeout(() => {
        if (recordsData || !estadoGlobal.user) return;
        const id = estadoGlobal.user.id;
        GS().withFailureHandler(() => {})
          .withSuccessHandler(res => {
            if (!res || !res.success || recordsData || !estadoGlobal.user || estadoGlobal.user.id !== id) return;
            aplicarDatosRecords(res);
            CajaLocal.guardarJSON(CAJA_VISTAS, 'records/' + id, res);
            const cont = recordsContenedor && document.getElementById(recordsContenedor);
            if (cont && cont.offsetParent !== null) renderRecords();   // si justo está mirando el muro
          })
          .obtenerRecords();
      }, 4000);
    }

    const kgRec = n => (Math.round(Number(n) * 10) / 10).toString().replace('.', ',') + ' kg';
    const numRec = n => (Math.round(Number(n) * 10) / 10).toString().replace('.', ',');
    const fechaRec = f => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f || '')); return m ? m[3] + '/' + m[2] : ''; };
    // v14: los nombres de Material Symbols se traducen a íconos Lucide integrados (funcionan sin internet)
    const MS_A_LUCIDE = { add: 'plus', close: 'x', shield: 'shield', check_circle: 'circle-check', emoji_events: 'trophy', fact_check: 'clipboard-check',
      fitness_center: 'dumbbell', local_fire_department: 'flame', lock: 'lock', military_tech: 'medal', share: 'share-2', trending_up: 'trending-up',
      verified: 'badge-check', inbox: 'inbox', workspace_premium: 'award', chat: 'message-square', track_changes: 'target', history_edu: 'history',
      person: 'user', visibility: 'eye', visibility_off: 'eye-off', add_circle: 'circle-plus', group: 'users', schedule: 'clock', monitor_weight: 'scale', arrow_upward: 'arrow-up' };
    const icoRec = (n, extra = '') => {
      const m = /!text-\[(\d+)px\]/.exec(extra);
      const px = m ? +m[1] : 20;
      return ico(MS_A_LUCIDE[n] || n, 'ms-l ' + extra.replace(/!text-\[\d+px\]/, '').trim()).replace('<svg ', `<svg style="width:${px}px;height:${px}px" `);
    };
    function haceRec(ts, fecha) {
      if (!ts) return fechaRec(fecha);
      const min = Math.floor((Date.now() - ts) / 60000);
      if (min < 1) return 'Ahora';
      if (min < 60) return 'Hace ' + min + ' min';
      if (min < 1440) return 'Hace ' + Math.floor(min / 60) + ' h';
      const d = Math.floor(min / 1440);
      if (d === 1) return 'Ayer';
      if (d < 7) return 'Hace ' + d + ' días';
      return fechaRec(fecha) || new Date(ts).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' });
    }
    const enPeriodoRec = ts => !LIMITE_PERIODO[recordsPeriodo] || ts >= Date.now() - LIMITE_PERIODO[recordsPeriodo] * 86400000;
    const ejFiltroRec = () => recordsEjSel >= 0 && recordsData && recordsData.ranking[recordsEjSel] ? recordsData.ranking[recordsEjSel].nombre : '';

    // Avatar: iniciales debajo y la foto de perfil (privada en Drive) encima cuando llega
    function avatarRec(p, tam = 40) {
      const ini = String(p.nombre || '?').split(/\s+/).filter(x => x).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
      const foto = p.foto ? `<img alt="" referrerpolicy="no-referrer" data-foto-rec="${escHtml(p.foto)}" class="hidden">` : '';
      return `<span class="ko-av" style="width:${tam}px;height:${tam}px;font-size:${Math.round(tam * 0.38)}px">${escHtml(ini)}${foto}</span>`;
    }
    function cargarFotosRec(cont) {
      cont.querySelectorAll('img[data-foto-rec]').forEach(img => {
        pedirMiniaturaPerfil(img.dataset.fotoRec).then(uri => { if (uri) { img.src = uri; img.classList.remove('hidden'); } });
      });
    }

    function renderRecords() {
      const cont = document.getElementById(recordsContenedor);
      const d = recordsData;
      if (!cont || !d) return;
      if (!d.esCoach) return renderRecordsAlumno(cont, d);
      const partes = [bloqueHeroRecords(d), bloqueFiltrosRecords(d)];
      if (d.esCoach) {
        partes.push(bloquePendientesRecords(d));
      } else {
        partes.push(bloqueMostrarRecords(d));
      }
      partes.push(bloqueHito(d));
      partes.push(bloqueClubes(d));
      partes.push(bloqueRanking(d));
      partes.push(bloqueFeed(d));
      partes.push(bloqueConstancia(d));
      if (d.esCoach) {
        partes.push(bloqueEjerciciosRanking());
        partes.push(bloqueEditarClubes(d));
      } else {
        partes.push(bloqueMisRecords(d));
        if ((d.ejercicios || []).length) partes.push(`<div class="ko-cta pt-1"><button onclick="abrirModalRecord()" class="ko-btn ko-glow kf w-full py-4 text-[15px] uppercase tracking-wide flex items-center justify-center gap-2">${icoRec('add')} Registrar mi nuevo récord</button></div>`);
      }
      cont.innerHTML = `<div class="ko space-y-4">${partes.filter(x => x).join('')}</div>`;
      cargarFotosRec(cont);
    }

    const tituloRec = (ico, txt, extra = '') => `<div class="flex items-center justify-between gap-2 mb-3"><h3 class="kf text-[18px] leading-6 font-semibold flex items-center gap-2">${icoRec(ico, 't-lima')} ${txt}</h3>${extra}</div>`;
    const tarjetaRec = (titulo, cuerpo, extra = '') => `<div class="ko-card ${extra}"><h3 class="kf text-[17px] font-semibold mb-3">${titulo}</h3>${cuerpo}</div>`;

    function bloqueHeroRecords(d) {
      const r = (d.resumen || {})[recordsPeriodo] || {};
      const pct = r.enviados ? Math.round(r.aprobados / r.enviados * 100) + '%' : '—';
      const etq = { S: 'esta semana', M: 'este mes', H: 'en total' }[recordsPeriodo];
      return `
        <div class="ko-card">
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 shrink-0 rounded-full ko-hi flex items-center justify-center">${icoRec('emoji_events', 't-lima !text-[30px]', true)}</div>
            <div class="min-w-0">
              <div class="flex items-center gap-2"><span class="ko-pill b-lima">${d.esCoach ? 'Tu equipo' : 'Tu comunidad'}</span><span class="ko-ping"></span></div>
              <h2 class="kf text-[26px] leading-8 font-bold uppercase tracking-tight mt-1">Muro de récords</h2>
              <p class="text-xs t-mu truncate">Celebrando cada kilo y cada conquista</p>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1 mt-4 rounded-xl p-2.5 text-center" style="background:var(--ko-min);border:1px solid var(--ko-borde)">
            <div><p class="kf text-[22px] font-bold t-lima">${r.prs || 0}</p><p class="ko-lbl t-mu">PRs ${etq}</p></div>
            <div><p class="kf text-[22px] font-bold t-cian">${r.club || 0}</p><p class="ko-lbl t-mu">Nuevos en club</p></div>
            <div><p class="kf text-[22px] font-bold">${pct}</p><p class="ko-lbl t-mu">Validados coach</p></div>
          </div>
        </div>`;
    }

    function bloqueFiltrosRecords(d) {
      const chips = (d.ranking || []).length ? `<div class="flex gap-2 overflow-x-auto no-scrollbar py-1">
          <button onclick="recordsEjSel=-1; renderRecords()" class="ko-chip ${recordsEjSel < 0 ? 'on' : ''}">${ico('flame', 'w-4 h-4')} Todos</button>
          ${d.ranking.map((e, i) => `<button onclick="recordsEjSel=${i}; renderRecords()" class="ko-chip ${i === recordsEjSel ? 'on' : ''}">${escHtml(e.nombre)}</button>`).join('')}
        </div>` : '';
      const seg = PERIODOS_REC.map(([k, t]) => `<button onclick="recordsPeriodo='${k}'; renderRecords()" class="${recordsPeriodo === k ? 'on' : ''}">${t}</button>`).join('');
      return `<div class="space-y-2">${chips}<div class="ko-seg">${seg}</div></div>`;
    }

    function bloqueMostrarRecords(d) {
      const on = !!d.mostrar;
      return `
        <div class="ko-card flex items-center justify-between gap-3 ${on ? '' : ''}" style="${on ? 'box-shadow:inset 0 0 0 1px rgba(16,185,129,.4)' : ''}">
          <div class="min-w-0 flex items-start gap-2.5">
            ${icoRec(on ? 'visibility' : 'lock', on ? 't-lima' : 't-mu')}
            <div><p class="text-sm font-bold">Mostrar mis récords</p>
            <p class="text-xs t-mu mt-0.5">${on ? 'Tus compañeros ven tu nombre, tu foto de perfil y tus marcas.' : 'Solo tú y tu coach ven tus marcas. Actívalo para aparecer con tu nombre y foto.'}</p></div>
          </div>
          <button onclick="alternarMostrarRecords()" id="btnMostrarRecords" role="switch" aria-checked="${on}" class="ko-sw ${on ? 'on' : ''}"><span></span></button>
        </div>`;
    }
    function alternarMostrarRecords() {
      const nuevo = !(recordsData && recordsData.mostrar);
      const btn = document.getElementById('btnMostrarRecords'); if (btn) btn.disabled = true;
      GS().withSuccessHandler(res => {
        if (!res || !res.success) { if (btn) btn.disabled = false; return mostrarToast('❌ ' + ((res && res.error) || 'No se pudo cambiar.')); }
        mostrarToast((res.mostrar ? '🏆 ' : '🔒 ') + res.mensaje);
        cargarRecords(recordsContenedor);
      }).cambiarMostrarRecords(nuevo);
    }

    function reaccionesRec(f) {
      if (!f.id) return '';
      const botones = REACCIONES_REC.map(([t, e]) => `<button onclick="reaccionarRec('${escHtml(f.id)}','${t}')" data-reac="${escHtml(f.id)}" class="ko-reac ${f.miReaccion === t ? 'on' : ''}" aria-label="${t}"><span class="text-base leading-none">${e}</span><span>${(f.reacciones || {})[t] || 0}</span></button>`).join('');
      return `<div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">${botones}</div>`;
    }
    function reaccionarRec(id, tipo) {
      const d = recordsData; if (!d) return;
      const items = (d.feed || []).filter(f => f.id === id).concat(d.hito && d.hito.id === id && !(d.feed || []).includes(d.hito) ? [d.hito] : []);
      if (!items.length) return;
      const antes = JSON.stringify({ r: items[0].reacciones, m: items[0].miReaccion });
      const nueva = items[0].miReaccion === tipo ? '' : tipo;
      items.forEach(f => {                       // respuesta inmediata en pantalla
        f.reacciones = Object.assign({ PUNO: 0, FUEGO: 0, APLAUSO: 0 }, f.reacciones);
        if (f.miReaccion) f.reacciones[f.miReaccion] = Math.max(0, f.reacciones[f.miReaccion] - 1);
        if (nueva) f.reacciones[nueva]++;
        f.miReaccion = nueva;
      });
      renderRecords();
      GS().withFailureHandler(() => { const a = JSON.parse(antes); items.forEach(f => { f.reacciones = a.r; f.miReaccion = a.m; }); renderRecords(); mostrarToast('❌ Sin conexión: no se guardó la reacción.'); })
        .withSuccessHandler(res => {
          if (res && res.success) items.forEach(f => { f.reacciones = res.reacciones; f.miReaccion = res.mia; });
          else { const a = JSON.parse(antes); items.forEach(f => { f.reacciones = a.r; f.miReaccion = a.m; }); mostrarToast('❌ ' + ((res && res.error) || 'No se pudo reaccionar.')); }
          renderRecords();
        }).reaccionarRecord(id, tipo);
    }

    const nombreRec = p => `${escHtml(p.nombre)}${p.yo ? ' <span class="ko-pill b-lima-s !py-0.5 !px-1.5 align-middle">Tú</span>' : ''}${p.oculto && recordsData && recordsData.esCoach ? ` <span class="t-dim align-middle" title="Oculto para sus compañeros">${icoRec('lock', '!text-[14px]')}</span>` : ''}`;
    const ratioRec = r => r ? numRec(r) + '×' : '—';

    function bloqueHito(d) {
      const h = d.hito;
      if (!h) return '';
      const club = (h.clubes || []).length ? `<div class="mt-2 py-1.5 px-2.5 rounded-lg ko-hi flex items-center gap-2">${icoRec('verified', 't-cian', true)}<p class="text-xs font-semibold t-cian">¡Entró al club de ${numRec(h.clubes[h.clubes.length - 1])} kg en ${escHtml(h.ejercicio.toLowerCase())}!</p></div>` : '';
      const mejora = h.delta > 0 ? '+' + numRec(h.delta) + ' kg' : (h.primero ? '1.º' : '=');
      return `
        <div class="ko-card ko-dest ko-glow relative overflow-hidden">
          <div class="absolute -top-12 -right-12 w-36 h-36 rounded-full pointer-events-none" style="background:rgba(16,185,129,.10);filter:blur(24px)"></div>
          <div class="relative flex items-center justify-between gap-2 mb-3">
            <span class="ko-pill b-lima-s">${icoRec('local_fire_department', '!text-[16px]', true)} Hito del día</span>
            <span class="text-xs t-mu">${haceRec(h.ts, h.fechaRevision || h.fecha)}</span>
          </div>
          <div class="relative flex items-center gap-3 mb-3 min-w-0">
            <span class="relative">${avatarRec(h, 48)}<span class="absolute -bottom-1 -right-1 rounded-full p-0.5" style="background:var(--ko-min)">${icoRec('military_tech', 't-lima !text-[15px]', true)}</span></span>
            <div class="min-w-0"><p class="kf text-[18px] leading-6 font-semibold truncate">${nombreRec(h)}</p>
            <p class="text-xs t-mu">${escHtml(fechaRec(h.fecha))} · ${h.reps} ${h.reps === 1 ? 'repetición' : 'repeticiones'}</p></div>
          </div>
          <div class="relative ko-min rounded-xl p-4">
            <div class="flex items-end justify-between gap-2 flex-wrap">
              <div class="min-w-0"><span class="ko-lbl t-mu block">Ejercicio y carga</span>
              <h3 class="kf text-[22px] leading-7 font-bold t-lima2 tracking-tight">${escHtml(h.ejercicio)}</h3></div>
              <div class="text-right"><span class="kf text-[40px] leading-[44px] font-extrabold tracking-tight">${numRec(h.peso)}</span><span class="kf text-[18px] font-bold t-lima ml-0.5">KG</span></div>
            </div>
            ${club}
            <div class="grid grid-cols-3 gap-2 mt-3 rounded-lg p-2 text-center" style="background:var(--ko-c)">
              <div><span class="ko-lbl t-mu block">Repeticiones</span><span class="text-sm font-bold">${h.reps}</span></div>
              <div><span class="ko-lbl t-mu block">Mejora</span><span class="text-sm font-bold ${h.delta > 0 ? 't-lima' : ''}">${mejora}</span></div>
              <div><span class="ko-lbl t-mu block">× peso corp.</span><span class="text-sm font-bold t-lima">${ratioRec(h.ratio)}</span></div>
            </div>
          </div>
          ${h.comentario ? `<p class="relative text-sm t-mu italic mt-3">“${escHtml(h.comentario)}”</p>` : ''}
          ${h.coach ? `<div class="relative flex items-center justify-between gap-2 rounded-lg px-3 py-2 mt-3" style="background:var(--ko-min);border:1px solid var(--ko-borde)">
            <span class="flex items-center gap-2 min-w-0 text-xs">${icoRec('fact_check', 't-lima')}<span class="truncate">Validado por <strong class="t-lima2">${escHtml(h.coach)}</strong></span></span>${icoRec('check_circle', 't-lima !text-[18px]', true)}</div>` : ''}
          <div class="relative mt-3">${reaccionesRec(h)}</div>
        </div>`;
    }

    /** v22: «100 kg» si la meta es igual para todos; si no, «H 100 kg · M 50 kg» (o solo la que aplica). */
    function textoMetaClub(c) {
      const h = c.kgH === undefined ? c.kg : c.kgH, m = c.kgM === undefined ? c.kg : c.kgM;
      if (h && m && h === m) return numRec(h) + ' kg';
      return [h ? 'Hombres ' + numRec(h) + ' kg' : '', m ? 'Mujeres ' + numRec(m) + ' kg' : ''].filter(Boolean).join(' · ');
    }
    function htmlMetaClub(c) {
      const h = c.kgH === undefined ? c.kg : c.kgH, m = c.kgM === undefined ? c.kg : c.kgM;
      if (h && m && h === m) return numRec(h) + ' KG';
      const fila = (et, v) => v ? `<span class="block"><span class="text-[11px] t-mu font-bold">${et}</span> ${numRec(v)} KG</span>` : '';
      return fila('HOMBRES', h) + fila('MUJERES', m);
    }
    function bloqueClubes(d) {
      const clubes = d.clubes || [];
      if (!clubes.length) return d.esCoach ? '' : '';
      const colores = ['b-lima-s', 'b-cian-s', 'b-nar-s'];
      const ico = ['shield', 'emoji_events', 'workspace_premium'];
      const tarjetas = clubes.map((c, i) => {
        const m = c.miembros || [];
        const pila = m.length ? `<div class="ko-stack flex items-center mt-3">${m.slice(0, 4).map(p => avatarRec(p, 26)).join('')}${m.length > 4 ? `<span class="ko-av" style="width:26px;height:26px;font-size:10px;margin-left:-6px;box-shadow:0 0 0 2px var(--ko-c)">+${m.length - 4}</span>` : ''}</div>`
          : '<p class="text-xs t-dim mt-3">¡Sé el primero!</p>';
        const yoDentro = m.some(p => p.yo);
        return `<div class="ko-card !p-3 flex flex-col justify-between" style="${yoDentro ? 'box-shadow:inset 0 0 0 1px rgba(16,185,129,.5)' : ''}">
          <div><div class="flex items-center justify-between mb-1 gap-1"><span class="ko-pill ${colores[i % 3]} !px-1.5 !py-0.5 !text-[11px] truncate">${escHtml(c.ejercicio.split(' ')[0])}</span>${icoRec(ico[i % 3], 't-mu !text-[16px]')}</div>
          <p class="kf text-[18px] font-bold leading-tight">${htmlMetaClub(c)}</p>
          <p class="text-xs leading-tight t-mu">${escHtml(c.ejercicio)}</p></div>
          ${pila}
          <p class="text-[11px] t-dim mt-1.5">${m.length} ${m.length === 1 ? 'miembro' : 'miembros'}${yoDentro ? ' · <span class="t-lima font-bold">incluido tú</span>' : ''}</p>
        </div>`;
      }).join('');
      return `<div>${tituloRec('workspace_premium', 'Clubes de honor')}<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${tarjetas}</div></div>`;
    }

    function bloqueRanking(d) {
      const ranking = d.ranking || [];
      if (!ranking.length) return `<div class="ko-card">${tituloRec('emoji_events', 'Ranking')}<p class="text-xs t-mu">${d.esCoach ? 'Elige abajo los ejercicios del ranking para empezar.' : 'Tu coach aún no eligió los ejercicios del ranking.'}</p></div>`;
      const idx = recordsEjSel >= 0 ? recordsEjSel : 0;
      const ej = ranking[idx] || ranking[0];
      const grupos = (ej.periodos && ej.periodos[recordsPeriodo]) || ej.grupos || {};
      const tabs = GRUPOS_RANKING.map(([g, t]) => {
        const n = (grupos[g] || []).length;
        if (g === 'X' && !n) return '';
        return `<button onclick="recordsGrupo='${g}'; renderRecords()" class="${recordsGrupo === g ? 'on' : ''}">${t} <span class="t-dim">${n}</span></button>`;
      }).join('');
      const lista = grupos[recordsGrupo] || [];
      const filas = lista.length ? lista.map(r => `
        <div class="ko-row ${r.yo ? 'yo' : ''}">
          <span class="w-7 text-center ${r.posicion && r.posicion <= 3 ? 'text-lg' : 'kf text-sm t-dim font-bold'}">${r.posicion ? (MEDALLAS[r.posicion - 1] || r.posicion) : '·'}</span>
          ${avatarRec(r, 34)}
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold truncate">${nombreRec(r)}</p>
            <p class="text-[11px] t-mu">${r.validado ? '' + ico('circle-check', 'w-4 h-4') + ' Validado' : 'De sus series'}${r.fecha ? ' · ' + fechaRec(r.fecha) : ''}${r.ratio ? ' · ' + ratioRec(r.ratio) + ' su peso' : ''}${r.fueraDeRanking ? ' · solo tú lo ves' : ''}</p>
          </div>
          <span class="kf shrink-0 text-[18px] font-bold ${r.yo ? 't-lima' : ''}">${numRec(r.peso)}<span class="text-xs t-mu ml-0.5">kg</span></span>
        </div>`).join('') : '<p class="text-xs t-mu py-2">Todavía no hay marcas en esta categoría y periodo.</p>';
      return `<div class="ko-card">
        ${tituloRec('emoji_events', 'Ranking', `<span class="text-xs t-cian font-bold uppercase truncate max-w-[45%]">${escHtml(ej.nombre)}</span>`)}
        <div class="ko-seg mb-3">${tabs}</div>
        <div class="space-y-2">${filas}</div>
        <p class="text-[11px] t-dim mt-3">${recordsEjSel < 0 && ranking.length > 1 ? 'Elige un ejercicio arriba para ver su ranking. ' : ''}Separado por sexo según la última evaluación.</p>
      </div>`;
    }

    function etiquetaFeed(f) {
      if (f.tipo === 'AUTO') return `<span class="ko-pill" style="background:var(--ko-hi);color:var(--ko-mu)">${icoRec('fitness_center', '!text-[13px]')} De su rutina</span>`;
      if ((f.clubes || []).length) return `<span class="ko-pill b-cian-s">${icoRec('shield', '!text-[13px]', true)} Club ${numRec(f.clubes[f.clubes.length - 1])}</span>`;
      if (f.delta > 0) return `<span class="ko-pill b-lima-s">${icoRec('trending_up', '!text-[13px]')} +${numRec(f.delta)} kg PR</span>`;
      if (f.primero) return `<span class="ko-pill b-nar-s">${icoRec('military_tech', '!text-[13px]', true)} Primer récord</span>`;
      return `<span class="ko-pill b-lima-s">${icoRec('verified', '!text-[13px]', true)} Validado</span>`;
    }

    function bloqueFeed(d) {
      const filtro = ejFiltroRec();
      const lista = (d.feed || []).filter(f => enPeriodoRec(f.ts) && (!filtro || f.ejercicio === filtro) && !(d.hito && f.id && f.id === d.hito.id));
      const vacio = `<p class="text-xs t-mu">${(d.feed || []).length ? 'No hay récords en este periodo o ejercicio.' : 'Todavía no hay récords nuevos. ¡El próximo puede ser el tuyo!'}</p>`;
      const items = lista.map(f => `
        <div class="ko-card space-y-3" style="${f.yo ? 'box-shadow:inset 0 0 0 1px rgba(16,185,129,.4)' : ''}">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">${avatarRec(f, 40)}
              <div class="min-w-0"><p class="text-sm font-bold truncate">${nombreRec(f)}</p><p class="text-xs t-mu">${haceRec(f.ts, f.fechaRevision || f.fecha)}</p></div></div>
            ${etiquetaFeed(f)}
          </div>
          <div class="ko-min rounded-xl px-3 py-2.5 flex items-end justify-between gap-2">
            <div class="min-w-0"><span class="ko-lbl t-mu block">${escHtml(f.ejercicio)}</span>
            ${f.ratio ? `<span class="text-xs t-mu">${ratioRec(f.ratio)} su peso corporal</span>` : ''}</div>
            <span class="shrink-0"><span class="kf text-[26px] font-bold">${numRec(f.peso)}</span><span class="kf text-sm t-lima font-bold ml-0.5">KG</span>${f.reps ? `<span class="text-sm t-mu"> × ${f.reps}</span>` : ''}</span>
          </div>
          ${f.comentario ? `<p class="text-[13px] t-mu italic">“${escHtml(f.comentario)}”</p>` : ''}
          ${f.tipo === 'VALIDADO' ? `<div class="flex items-center justify-between gap-2 flex-wrap">
            ${f.coach ? `<span class="text-xs t-mu flex items-center gap-1">${icoRec('fact_check', 't-lima !text-[15px]')} Validado por <strong class="t-lima2">${escHtml(f.coach)}</strong></span>` : '<span></span>'}
            ${reaccionesRec(f)}</div>` : ''}
        </div>`).join('');
      return `<div>${tituloRec('history_edu', 'Récords recientes', `<span class="text-xs t-mu">${lista.length}</span>`)}<div class="space-y-3">${items || `<div class="ko-card">${vacio}</div>`}</div></div>`;
    }

    function bloqueConstancia(d) {
      const lista = d.constancia || [];
      if (!lista.length) return '';
      return `<div class="ko-card">${tituloRec('local_fire_department', 'Constancia · semanas seguidas')}<div class="space-y-2">${lista.map((c, i) => `
        <div class="ko-row ${c.yo ? 'yo' : ''}">
          <span class="w-7 text-center text-lg">${MEDALLAS[i] || `<span class="kf text-sm t-dim font-bold">${i + 1}</span>`}</span>
          ${avatarRec(c, 30)}
          <p class="flex-1 min-w-0 text-sm font-bold truncate">${nombreRec(c)}</p>
          <span class="shrink-0 kf text-[16px] font-bold t-nar">🔥 ${c.semanas}</span>
        </div>`).join('')}</div></div>`;
    }

    function bloqueMisRecords(d) {
      const m = d.mios || { mejores: [], constancia: { actual: 0, mejor: 0 }, enviados: [] };
      const tarjetas = (m.mejores || []).map(e => `
        <div class="ko-low rounded-xl p-3">
          <p class="ko-lbl t-mu leading-tight">${escHtml(e.nombre)}</p>
          <p class="kf text-[22px] font-bold mt-1 ${e.peso ? '' : 't-dim'}">${e.peso ? numRec(e.peso) + '<span class="text-xs t-mu ml-0.5">kg</span>' : '—'}</p>
          ${e.validado ? `<p class="text-[11px] t-lima font-bold mt-0.5">${icoRec('verified', '!text-[12px]', true)} Validado</p>` : (e.peso ? '<p class="text-[11px] t-dim mt-0.5">De tus series</p>' : '')}
          ${e.peso && m.pesoCorp ? `<p class="text-[11px] t-mu">${ratioRec(Math.round(e.peso / m.pesoCorp * 100) / 100)} tu peso</p>` : ''}
        </div>`).join('');
      const racha = `
        <div class="rounded-xl p-3" style="background:rgba(249,115,22,.12)">
          <p class="ko-lbl" style="color:#ffb690">🔥 Constancia</p>
          <p class="kf text-[22px] font-bold mt-1">${m.constancia.actual} <span class="text-xs t-mu">${m.constancia.actual === 1 ? 'semana' : 'semanas'}</span></p>
          <p class="text-[11px] t-mu mt-0.5">Mejor racha: ${m.constancia.mejor}</p>
        </div>`;
      const ESTADOS = { PENDIENTE: [ico('clock', 'w-3.5 h-3.5') + ' Pendiente', 'b-nar-s'], APROBADO: [ico('circle-check', 'w-3.5 h-3.5') + ' Aprobado', 'b-lima-s'], RECHAZADO: ['' + ico('x', 'w-4 h-4') + ' Rechazado', ''] };
      const enviados = (m.enviados || []).length ? `
        <p class="ko-lbl t-mu mt-4 mb-2">Récords enviados</p>
        <div class="space-y-2">${m.enviados.map(r => {
          const st = ESTADOS[r.estado] || [r.estado, ''];
          return `<div class="ko-row !py-2.5 justify-between">
            <div class="min-w-0"><p class="text-xs font-bold truncate">${escHtml(r.ejercicio)} · ${kgRec(r.peso)} × ${escHtml(r.reps)}</p>
            <p class="text-[11px] t-mu">${escHtml(fechaRec(r.fecha))}${r.comentario ? ' · “' + escHtml(r.comentario) + '”' : ''}${r.nota ? ' · Coach: ' + escHtml(r.nota) : ''}</p></div>
            <span class="ko-pill ${st[1]} shrink-0" ${st[1] ? '' : 'style="background:rgba(255,180,171,.12);color:var(--ko-err)"'}>${st[0]}</span></div>`;
        }).join('')}</div>` : '';
      return `<div class="ko-card">${tituloRec('person', 'Mis récords')}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${racha}${tarjetas}</div>${enviados}</div>`;
    }

    // ---- Registrar récord (alumno) ----
    function abrirModalRecord(indice) {
      const ejs = (recordsData && recordsData.ejercicios) || [];
      if (!ejs.length) return mostrarToast('Tu coach aún no eligió ejercicios para el ranking.');
      document.getElementById('recEjercicio').innerHTML = ejs.map((e, i) => `<option value="${i}">${escHtml(e.nombre)}</option>`).join('');
      document.getElementById('recEjercicio').value = String(typeof indice === 'number' ? indice : Math.max(0, Math.min(recordsEjSel, ejs.length - 1)));
      document.getElementById('recPeso').value = '';
      document.getElementById('recReps').value = '1';
      document.getElementById('recFecha').value = fechaLocalISO();
      document.getElementById('recComentario').value = '';
      document.getElementById('modalRecord').classList.remove('hidden');
    }
    function cerrarModalRecord() { document.getElementById('modalRecord').classList.add('hidden'); }
    function enviarRecord() {
      const ejs = (recordsData && recordsData.ejercicios) || [];
      const e = ejs[parseInt(document.getElementById('recEjercicio').value, 10)];
      const peso = document.getElementById('recPeso').value, reps = document.getElementById('recReps').value;
      if (!e) return;
      if (!(parseFloat(peso) > 0)) return avisar('Escribe el peso que levantaste (kg).', 'atencion');
      const btn = document.getElementById('btnEnviarRecord');
      btn.disabled = true; btn.innerText = 'Enviando...';
      GS().withSuccessHandler(res => {
        btn.disabled = false; btn.innerText = 'Enviar a mi coach';
        if (!res || !res.success) return avisar((res && res.error) || 'No se pudo enviar.', 'error');
        cerrarModalRecord();
        mostrarToast('✅ ' + res.mensaje);
        cargarRecords(recordsContenedor);
      }).registrarRecord({ idEjercicio: e.idEjercicio, nombre: e.nombre, peso: peso, reps: reps, fecha: document.getElementById('recFecha').value,
        comentario: document.getElementById('recComentario').value.trim() });
    }

    // ==================== RÉCORDS · vista del ALUMNO (v12.2, «Muro de récords») ====================
    function tituloMuro(ico, txt, extra = '', color = 't-lima') {
      return `<div class="flex items-center justify-between gap-2 mb-3"><h3 class="text-[15px] font-extrabold uppercase tracking-wide flex items-center gap-2">${icoRec(ico, color, true)} ${txt}</h3>${extra}</div>`;
    }
    function yoRec() {
      const u = estadoGlobal.user || {};
      return { nombre: nombreCompletoRec(u.nombre), foto: extraerIdDriveCliente(u.urlFotoPerfil) || '', yo: true };
    }
    const nombreCompletoRec = n => String(n || '').trim().split(/\s+/).filter(x => x).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'Tú';

    function renderRecordsAlumno(cont, d) {
      const partes = [cabeceraMuro(d), bloqueFiltrosPeriodo(), bloqueRachaActual(d),
        `<div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">${bloqueRankingConstancia(d)}${bloqueRecientesMuro(d)}</div>`,
        bloqueMisRecordsMuro(d)];
      if ((d.ranking || []).length) partes.push(`<div class="space-y-2">${bloqueChipsEjercicio(d)}${bloqueRanking(d)}</div>`);
      partes.push(bloqueClubes(d), bloqueHito(d));
      cont.innerHTML = `<div class="ko space-y-4">${partes.filter(x => x).join('')}</div>`;
      cargarFotosRec(cont);
    }

    function cabeceraMuro(d) {
      const r = (d.resumen || {})[recordsPeriodo] || {};
      const etq = { S: 'esta semana', M: 'este mes', H: 'en total' }[recordsPeriodo];
      const on = !!d.mostrar;
      const caja = (n, txt, color) => `<div class="rounded-xl p-3 text-center" style="background:var(--ko-min);border:1px solid var(--ko-borde)">
          <p class="text-[26px] leading-8 font-black ${color}">${n}</p><p class="ko-lbl t-mu mt-0.5">${txt}</p></div>`;
      return `<div class="ko-card">
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-14 h-14 shrink-0 rounded-full ko-hi flex items-center justify-center">${icoRec('emoji_events', 't-lima !text-[28px]', true)}</div>
            <div class="min-w-0">
              <div class="flex items-center gap-2"><span class="ko-pill b-lima">Tu comunidad</span><span class="ko-ping"></span></div>
              <h2 class="text-[24px] leading-8 font-black uppercase tracking-tight mt-1">Muro de récords</h2>
              <p class="text-xs t-mu">Celebrando cada kilo y cada conquista</p>
            </div>
          </div>
          <button onclick="alternarMostrarRecords()" id="btnMostrarRecords" role="switch" aria-checked="${on}"
            title="${on ? 'Tus compañeros ven tu nombre, tu foto y tus marcas. Toca para ocultarte.' : 'Solo tú y tu coach ven tus marcas. Toca para aparecer.'}"
            class="ml-auto shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition"
            style="${on ? 'background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.5);color:var(--ko-lima2)' : 'background:var(--ko-hi);border:1px solid var(--ko-borde);color:var(--ko-tx)'}">
            ${icoRec(on ? 'visibility' : 'visibility_off', '!text-[17px]')} ${on ? 'Mostrando mis récords' : 'Mostrar mis récords'}
          </button>
        </div>
        <div class="grid grid-cols-3 gap-2 mt-4">
          ${caja(r.prs || 0, 'PRs ' + etq, 't-lima')}${caja(r.club || 0, 'Nuevos en club', 't-cian')}${caja(r.aprobados || 0, 'Validados coach', '')}
        </div>
      </div>`;
    }

    function bloqueFiltrosPeriodo() {
      return `<div class="ko-seg">${PERIODOS_REC.map(([k, t]) => `<button onclick="recordsPeriodo='${k}'; renderRecords()" class="${recordsPeriodo === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    }
    function bloqueChipsEjercicio(d) {
      return `<div class="flex gap-2 overflow-x-auto no-scrollbar py-1">
        ${d.ranking.map((e, i) => `<button onclick="recordsEjSel=${i}; renderRecords()" class="ko-chip ${i === Math.max(0, recordsEjSel) ? 'on' : ''}">${escHtml(e.nombre)}</button>`).join('')}</div>`;
    }

    function bloqueRachaActual(d) {
      const m = (d.mios && d.mios.constancia) || { actual: 0, mejor: 0 };
      const yo = yoRec();
      const txt = m.actual > 0
        ? `${m.actual} ${m.actual === 1 ? 'semana seguida' : 'semanas seguidas'} · Mejor racha: ${m.mejor}`
        : `Sube tu progreso esta semana para empezar tu racha · Mejor racha: ${m.mejor}`;
      return `<div class="ko-card">
        ${tituloMuro('local_fire_department', '¡Tu racha actual! 🔥', '', 't-nar')}
        <div class="ko-row yo !py-3 flex-wrap">
          ${avatarRec(yo, 48)}
          <div class="min-w-0 flex-1"><p class="text-[15px] font-bold truncate">${escHtml(yo.nombre)} <span class="t-lima">(TÚ)</span></p>
            <p class="text-xs t-mu">${txt}</p></div>
          ${m.actual > 0 ? `<button onclick="compartirRacha()" class="ko-btn shrink-0 px-4 py-2.5 text-xs flex items-center gap-1.5">${icoRec('share', '!text-[17px]')} Compartir logro</button>` : ''}
        </div>
      </div>`;
    }
    async function compartirRacha() {
      const m = (recordsData && recordsData.mios && recordsData.mios.constancia) || { actual: 0, mejor: 0 };
      const texto = `🔥 Llevo ${m.actual} ${m.actual === 1 ? 'semana seguida' : 'semanas seguidas'} entrenando con PRO COACHING (mejor racha: ${m.mejor}). ¡Vamos por más! 💪`;
      try {
        const P = window.Capacitor && window.Capacitor.Plugins;
        if (P && P.Share && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return await P.Share.share({ text: texto, dialogTitle: 'Compartir logro' });
        if (navigator.share) return await navigator.share({ text: texto });
      } catch (e) { if (e && /cancel|abort/i.test(String(e.message || e.name || e))) return; }
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
    }

    function bloqueRankingConstancia(d) {
      const lista = d.constancia || [];
      const filas = lista.length ? lista.map((c, i) => `
        <div class="ko-row ${c.yo ? 'yo' : ''}" ${c.yo ? 'id="miFilaConstancia"' : ''}>
          <span class="w-6 text-center text-[15px] font-black ${i < 3 ? 't-cian' : 't-dim'}">${i + 1}.</span>
          ${avatarRec(c, 38)}
          <div class="min-w-0 flex-1"><p class="text-sm font-bold truncate">${escHtml(c.nombre)}${c.yo ? ' <span class="t-lima">(TÚ)</span>' : ''}</p>
            <p class="text-xs t-mu">${c.semanas} ${c.semanas === 1 ? 'semana' : 'semanas'}</p></div>
        </div>`).join('') : '<p class="text-xs t-mu">Aún nadie tiene racha activa. ¡Empieza la tuya subiendo tu progreso!</p>';
      const boton = lista.length ? `<button onclick="verMiPosicionConstancia()" class="ko-btn2 px-3 py-1.5 text-xs">Ver mi posición</button>` : '';
      return `<div class="ko-card">${tituloMuro('emoji_events', 'Ranking de constancia', '', 't-cian')}
        ${boton ? `<div class="flex justify-end -mt-1 mb-2">${boton}</div>` : ''}
        <div class="space-y-2">${filas}</div></div>`;
    }
    function verMiPosicionConstancia() {
      const fila = document.getElementById('miFilaConstancia');
      if (!fila) return mostrarToast('Aún no apareces: sube tu progreso semanal para entrar al ranking de constancia.');
      fila.scrollIntoView({ behavior: modoScroll(), block: 'center' });
      if (!movimientoReducido()) fila.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 600 });
    }

    function textoLogro(f) {
      const ej = `<strong style="color:var(--ko-tx)">${escHtml(f.ejercicio.charAt(0) + f.ejercicio.slice(1).toLowerCase())}</strong>`;
      const kg = ` <span class="t-lima font-bold">${numRec(f.peso)} kg</span>`;
      if (f.tipo === 'AUTO') return `subió su marca en ${ej}${kg}`;
      if ((f.clubes || []).length) return `entró al club de ${numRec(f.clubes[f.clubes.length - 1])} kg en ${ej}`;
      if (f.delta > 0) return `rompió su récord en ${ej}${kg}`;
      if (f.primero) return `registró su primer récord en ${ej}${kg}`;
      return `logró${kg} en ${ej}`;
    }
    function bloqueRecientesMuro(d) {
      const lista = (d.feed || []).filter(f => enPeriodoRec(f.ts)).slice(0, 8);
      const items = lista.length ? lista.map((f, i) => `
        <div class="py-3 ${i ? 'border-t' : ''}" style="border-color:var(--ko-borde)">
          <div class="flex items-start gap-3">
            ${avatarRec(f, 38)}
            <div class="min-w-0 flex-1">
              <p class="text-[13px] leading-5 t-mu"><strong class="text-[13px]" style="color:var(--ko-tx)">${escHtml(f.nombre)}${f.yo ? ' (tú)' : ''}</strong> ${textoLogro(f)} <span class="t-dim">· ${haceRec(f.ts, f.fechaRevision || f.fecha)}</span></p>
              ${f.comentario ? `<p class="text-xs t-mu italic mt-0.5">“${escHtml(f.comentario)}”</p>` : ''}
              ${f.id ? `<div class="mt-2">${reaccionesRec(f)}</div>` : ''}
            </div>
          </div>
        </div>`).join('') : `<p class="text-xs t-mu py-2">${(d.feed || []).length ? 'No hay récords en este periodo.' : 'Todavía no hay récords nuevos. ¡El próximo puede ser el tuyo!'}</p>`;
      const boton = (d.ejercicios || []).length
        ? `<button onclick="abrirModalRecord()" class="ko-btn w-full py-3 mt-3 text-sm flex items-center justify-center gap-1.5">${icoRec('add', '!text-[19px]')} Registrar mi récord</button>` : '';
      return `<div class="ko-card">${tituloMuro('chat', 'Récords recientes')}<div>${items}</div>${boton}</div>`;
    }

    function bloqueMisRecordsMuro(d) {
      const m = d.mios || { mejores: [], enviados: [] };
      const mejores = m.mejores || [];
      if (!mejores.length) return `<div class="ko-card">${tituloMuro('track_changes', 'Mis récords')}<p class="text-xs t-mu">Tu coach aún no eligió los ejercicios del ranking.</p></div>`;
      const maxPeso = Math.max(...mejores.map(e => e.peso || 0));
      const tiles = mejores.map((e, i) => e.peso ? `
        <div class="rounded-xl p-3 relative" style="background:var(--ko-min);border:1px solid ${e.peso === maxPeso || e.validado ? 'rgba(16,185,129,.6)' : 'var(--ko-borde)'}">
          <div class="flex items-center justify-between">${icoRec('fitness_center', 't-lima !text-[18px]')}${e.validado ? '<span class="text-base leading-none" title="Validado por tu coach">🏅</span>' : ''}</div>
          <p class="text-[13px] font-semibold mt-2 leading-tight">${escHtml(e.nombre.charAt(0) + e.nombre.slice(1).toLowerCase())}</p>
          <p class="text-[22px] leading-7 font-black mt-0.5">${numRec(e.peso)} <span class="text-sm font-bold">kg</span></p>
          ${m.pesoCorp ? `<p class="text-[11px] t-mu">${ratioRec(Math.round(e.peso / m.pesoCorp * 100) / 100)} tu peso${e.validado ? '' : ' · de tus series'}</p>` : (e.validado ? '' : '<p class="text-[11px] t-mu">De tus series</p>')}
        </div>` : `
        <button onclick="abrirModalRecord(${i})" class="rounded-xl p-3 text-center flex flex-col items-center justify-center min-h-[112px] transition hover:brightness-110" style="background:var(--ko-hi);border:1px solid var(--ko-top)">
          ${icoRec('lock', 't-mu !text-[24px]', true)}
          <p class="text-[13px] font-semibold t-mu mt-1.5 leading-tight">${escHtml(e.nombre.charAt(0) + e.nombre.slice(1).toLowerCase())}</p>
          <p class="text-xs t-cian font-semibold mt-0.5">${ico('lock', 'w-4 h-4')} Registra marca</p>
        </button>`).join('');
      const ESTADOS = { PENDIENTE: [ico('clock', 'w-3.5 h-3.5') + ' Pendiente', 'b-nar-s'], APROBADO: [ico('circle-check', 'w-3.5 h-3.5') + ' Aprobado', 'b-lima-s'], RECHAZADO: ['' + ico('x', 'w-4 h-4') + ' Rechazado', ''] };
      const enviados = (m.enviados || []).length ? `
        <p class="ko-lbl t-mu mt-4 mb-2">Récords enviados</p>
        <div class="space-y-2">${m.enviados.slice(0, 5).map(r => {
          const st = ESTADOS[r.estado] || [r.estado, ''];
          return `<div class="ko-row !py-2.5 justify-between">
            <div class="min-w-0"><p class="text-xs font-bold truncate">${escHtml(r.ejercicio)} · ${kgRec(r.peso)} × ${escHtml(r.reps)}</p>
            <p class="text-[11px] t-mu">${escHtml(fechaRec(r.fecha))}${r.nota ? ' · Coach: ' + escHtml(r.nota) : ''}</p></div>
            <span class="ko-pill ${st[1]} shrink-0" ${st[1] ? '' : 'style="background:rgba(253,164,175,.12);color:var(--ko-err)"'}>${st[0]}</span></div>`;
        }).join('')}</div>` : '';
      return `<div class="ko-card">${tituloMuro('track_changes', 'Mis récords')}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">${tiles}</div>${enviados}</div>`;
    }

    // ==================== v18 · GIFs DE LA RUTINA DESCARGADOS POR ADELANTADO ====================
    // Al abrir la app (con calma, 3 s después) se descargan los GIFs de HOY y las imágenes del resto de la semana.
    // Quedan en la memoria del navegador/app, así en el gimnasio con poca señal no se quedan cargando.
    // No se hace si el teléfono tiene activado el «ahorro de datos».
    function precargarMediosRutina(rutina) {
      try {
        if (navigator.connection && navigator.connection.saveData) return;
        const lista = rutina || estadoGlobal.rutinaActual || [];
        if (!lista.length) return;
        const hoy = normalizarDia(obtenerDiaActualSemana());
        const gifs = [], minis = [];
        lista.forEach(r => {
          if (!r || !r.media) return;
          minis.push(urlMini(r.media));
          if (normalizarDia(r.dia) === hoy) gifs.push(urlGif(r.media));
        });
        const urls = Array.from(new Set(gifs.concat(minis)));
        let i = 0;
        const siguiente = () => {
          if (i >= urls.length || !estadoGlobal.user) return;
          const im = new Image();
          im.onload = im.onerror = () => setTimeout(siguiente, 40);
          im.src = urls[i++];
        };
        setTimeout(() => { siguiente(); siguiente(); }, 3000);   // de a 2 para no saturar la conexión
      } catch (e) {}
    }

    // ==================== v18 · MODO GUIADO (un ejercicio a la vez) ====================
    // Usa las MISMAS casillas que la rutina (s1_peso, s1_ok, carga_d1…): lo que marques aquí se ve en la rutina y viceversa.
    // Descanso automático con el cronómetro de siempre (suena y vibra; en la app avisa aunque la pantalla esté apagada).
    let guiado = null;
    function construirPasosGuiado(diaNorm) {
      const ejs = (estadoGlobal.rutinaActual || []).filter(r => normalizarDia(r.dia) === diaNorm);
      const bases = basesEjerciciosDia(ejs);
      const kp = (idx, campo) => diaNorm + '|' + bases[idx] + '::' + campo;
      const bloques = agruparBloquesDia(ejs);
      const pasos = [];
      const desc = r => parseInt(r.descanso) || 0;
      bloques.forEach((b, bi) => {
        if (b.tipo === 'GRUPO') {
          const its = b.items, rondas = Math.max(...its.map(it => cuantasSeries(it.data)));
          const descGrupo = parseInt(its[its.length - 1].data.descanso) || 90;
          for (let n = 1; n <= rondas; n++) its.forEach((it, pos) => {
            if (n > cuantasSeries(it.data)) return;
            const ultimo = its.slice(pos + 1).every(o => n > cuantasSeries(o.data));
            pasos.push({ bi, it, tipo: 'serie', n, total: cuantasSeries(it.data), reps: it.data.repeticiones,
              kPeso: kp(it.idx, 's' + n + '_peso'), kOk: kp(it.idx, 's' + n + '_ok'), kMain: kp(it.idx, 'ok'), kReps: kp(it.idx, 's' + n + '_reps'),
              descanso: ultimo ? descGrupo : 0, grupo: { sub: b.subtipo, pos: pos + 1, de: its.length } });
          });
        } else if (b.tipo === 'DROPSET' || b.tipo === 'ASCENDING' || b.tipo === 'PIRAMIDE') {
          const it = b.item, fases = fasesEspeciales(it.data, b.tipo), P = fases.length, S = cuantasSeries(it.data);
          for (let n = 1; n <= S; n++) fases.forEach((rep, d) => pasos.push({ bi, it, tipo: 'fase', especial: b.tipo, partes: fases,
            serie: n, series: S, n: d + 1, total: P, reps: rep,
            kPeso: kp(it.idx, 'carga_d' + indiceParte(n, d + 1, P)), kOk: kp(it.idx, 'ok_d' + indiceParte(n, d + 1, P)), kMain: kp(it.idx, 'ok'),
            kReps: d === 0 ? kp(it.idx, 'reps_d' + indiceParte(n, 1, P)) : '',   // v24: reps solo en la parte 1
            descanso: d === P - 1 ? (desc(it.data) || 90) : 0 }));
        } else {
          const it = b.item, t = cuantasSeries(it.data);
          for (let n = 1; n <= t; n++) pasos.push({ bi, it, tipo: 'serie', n, total: t, reps: it.data.repeticiones,
            kPeso: kp(it.idx, 's' + n + '_peso'), kOk: kp(it.idx, 's' + n + '_ok'), kMain: kp(it.idx, 'ok'), kReps: kp(it.idx, 's' + n + '_reps'), descanso: desc(it.data) });
        }
      });
      return { pasos, bloques, kp, diaNorm };
    }
    const pasoHecho = p => leerProg(p.kOk) === 'true' || leerProg(p.kMain) === 'true';
    function siguientePendiente(desde) {
      const ps = guiado.pasos;
      for (let k = 1; k <= ps.length; k++) { const j = (desde + k) % ps.length; if (!pasoHecho(ps[j])) return j; }
      return -1;
    }

    async function abrirModoGuiado() {
      const p = asegurarSemanaLocal();
      if (!p || p.soloLectura) return;
      if (window.reintentarVozNativa && !window.VozNativa) window.reintentarVozNativa();   // v25: el motor de voz pudo tardar en arrancar
      const dia = estadoGlobal.diaSeleccionado || obtenerDiaActualSemana();
      const datos = construirPasosGuiado(normalizarDia(dia));
      if (!datos.pasos.length) return avisar('No hay ejercicios para este día.', 'atencion');
      guiado = Object.assign(datos, { dia, i: 0, vista: 'serie', inicio: Date.now(), reloj: null, wake: null, siguiente: -1,
        vozUltimoIt: null, vozUltimoBi: -1, vozPrefijo: '', vozTrasDescanso: false, voz10: false, voz3: false, vozRecords: {} });
      const primero = datos.pasos.findIndex(x => !pasoHecho(x));
      if (primero < 0) guiado.vista = 'fin'; else { guiado.i = primero; quizaCalentar(); }
      // v27: la pantalla del modo guiado crece desde el botón que la abrió
      const modalG = document.getElementById('modalGuiado'), toqueG = toqueReciente();
      tokenCierreGuiado++;
      modalG.getAnimations().forEach(a => a.cancel()); modalG.style.pointerEvents = '';
      renderGuiado();
      modalG.classList.remove('hidden');
      if (toqueG && toqueG.boton && toqueG.boton.closest('#modalGuiado') === null) crecerDesde(modalG, toqueG.rect);
      document.documentElement.style.overflow = 'hidden';
      prepararAudio();
      guiado.reloj = setInterval(tickGuiado, 250);
      try { if (navigator.wakeLock) guiado.wake = await navigator.wakeLock.request('screen'); } catch (e) {}   // pantalla encendida
      renderGuiado();
      // v21 · voz: momento 1 (resumen del día) + momentos 2-3 de la primera serie pendiente
      if (guiado && (guiado.vista === 'serie' || guiado.vista === 'calentar')) {
        const intro = `Vamos con ${nombreVoz(dia)}. ${plural(datos.bloques.length, 'ejercicio', 'ejercicios')}, ${plural(datos.pasos.length, 'serie', 'series')}.`;
        hablar(intro + ' ' + (guiado.vista === 'calentar' ? textoCalentamientoVoz(true) : textoPasoVoz(guiado.i)));
      }
      if (vozLS.leer(VOZ_CLAVE_AVISO) !== '1' && vozDisponible()) {
        vozLS.guardar(VOZ_CLAVE_AVISO, '1');
        mostrarToast('Ahora el modo guiado te habla. Puedes cambiarlo con el ícono del parlante.');
      }
    }
    function cerrarModoGuiado() {
      if (!guiado) return;
      clearInterval(guiado.reloj);
      detenerGuiaTempo();
      detenerVoz();
      try { if (guiado.wake) guiado.wake.release(); } catch (e) {}
      guiado = null;
      guiadoClaveVista = '';
      document.documentElement.style.overflow = '';
      seleccionarDiaRutina(estadoGlobal.diaSeleccionado);
      // v27: vuelve a encogerse hacia el botón «Empezar» de la rutina (si está a la vista)
      const modalG = document.getElementById('modalGuiado'), tok = ++tokenCierreGuiado;
      const destino = document.querySelector('#detalleRutinaDia [data-vuelo-guiado]');
      const vista = document.getElementById('vista-alumno-ENTRENAMIENTO');
      const rect = destino && vista && !vista.classList.contains('hidden') ? destino.getBoundingClientRect() : null;
      encogerHacia(modalG, rect, () => { if (tok === tokenCierreGuiado) modalG.classList.add('hidden'); });
    }
    let tokenCierreGuiado = 0, guiadoClaveVista = '';
    document.addEventListener('visibilitychange', async () => {   // el bloqueo de pantalla se suelta al salir: se pide de nuevo
      if (!document.hidden && guiado && navigator.wakeLock) { try { guiado.wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
    });
    document.addEventListener('keydown', e => {
      const tecnica = document.getElementById('modalEjercicio');
      if (e.key === 'Escape' && guiado && (!tecnica || tecnica.classList.contains('hidden'))) cerrarModoGuiado();
    });

    const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    function tickGuiado() {
      if (!guiado) return;
      const t = document.getElementById('guiadoTiempo');
      if (t) t.textContent = mmss((Date.now() - guiado.inicio) / 1000);
      if (guiado.vista !== 'descanso') return;
      if (!cronometroFin) { guiado.vozTrasDescanso = true; irPasoGuiado(guiado.siguiente); return; }   // terminó (o se saltó) el descanso
      const resta = Math.max(0, (cronometroFin - Date.now()) / 1000);
      // v21 · voz: momentos 5 y 6
      if (!guiado.voz10 && resta <= 10.2 && resta > 4 && guiado.descansoTotal >= 20) { guiado.voz10 = true; hablar('Diez segundos.', { tipo: 'descanso' }); }
      if (!guiado.voz3 && resta <= 3.2 && resta > 0.4) {
        guiado.voz3 = true;
        if (hablar('Tres, dos, uno.', { tipo: 'descanso', conteo: true }) && !document.hidden && window.cancelarAvisoDescansoNativo) window.cancelarAvisoDescansoNativo();
      }
      const txt = document.getElementById('guiadoResta'), arco = document.getElementById('guiadoArco');
      if (txt) txt.textContent = mmss(Math.ceil(resta));
      if (arco) arco.setAttribute('stroke-dashoffset', (666 * (1 - resta / Math.max(1, guiado.descansoTotal))).toFixed(1));
    }
    function irPasoGuiado(j) {
      if (!guiado) return;
      detenerGuiaTempo();
      if (j < 0 || j >= guiado.pasos.length) { guiado.vista = 'fin'; detenerCronometro(); }
      else { guiado.i = j; guiado.vista = 'serie'; quizaCalentar(); }
      renderGuiado();
      if (guiado.vista === 'calentar') { hablar(textoCalentamientoVoz(true)); return; }   // v24
      if (guiado.vista !== 'serie') return;
      // v21 · voz: momento 7 «¡A trabajar!» tras el descanso, o momentos 2-3 al cambiar de serie
      const prefijo = guiado.vozPrefijo; guiado.vozPrefijo = '';
      if (guiado.vozTrasDescanso) {
        guiado.vozTrasDescanso = false;
        const animo = variante(['¡A trabajar!', '¡Vamos!', '¡Tú puedes!', '¡Con todo!', '¡Arriba, vamos!']);
        if (vozPermite('completa')) hablar(animo + ' ' + textoPasoVoz(j));
        else hablar(animo, { tipo: 'descanso' });
      } else hablar((prefijo ? prefijo + ' ' : '') + textoPasoVoz(j));
    }

    // ==================== v21 · VOZ DEL MODO GUIADO ====================
    /** Peso que se propone en la serie (mismo orden que la pantalla): lo anotado, la serie anterior o la semana pasada. */
    // ---- v22 · Guía de tempo en vivo (modo guiado): un círculo marca cada fase con su cuenta ----
    function bloqueTempoGuiado(r, p) {
      const t = tempoPartes(r), on = !!(guiado && guiado.tempo);
      const chips = t.map((x, i) => x === 0 ? '' : `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-bold">${ico(TEMPO_FASES[i].ic, 'w-3.5 h-3.5')}${TEMPO_FASES[i].et} ${x === 'X' ? 'rápido' : x + ' s'}</span>`).join('');
      return `<div class="mt-2">
        <div class="flex flex-wrap items-center gap-1.5">${chips}
          <button type="button" onclick="alternarGuiaTempo()" aria-pressed="${on}" class="ml-auto inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border text-xs font-extrabold ${on ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-slate-900 text-amber-300 border-amber-500/40'}">${ico(on ? 'pause' : 'play', 'w-3.5 h-3.5')} ${on ? 'Detener guía' : 'Guía de tempo'}</button>
        </div>
        ${on ? `<div class="mt-2 flex items-center gap-4 bg-slate-900 border border-slate-700 rounded-2xl p-3" role="timer" aria-live="off">
          <div id="tempoAro" class="w-24 h-24 shrink-0 rounded-full border-[6px] border-amber-400 flex flex-col items-center justify-center transition-colors">
            <span id="tempoIco">${ico('arrow-down', 'w-5 h-5')}</span><span id="tempoFase" class="text-sm font-black leading-none mt-0.5">Baja</span><span id="tempoCnt" class="text-2xl font-black leading-none">${segTempo(t[0])}</span>
          </div>
          <div class="text-sm text-slate-300 leading-snug">Sigue el círculo en cada repetición.<br><b id="tempoRep" class="text-white">Repetición 1</b>${repsNum(p.reps) ? ` <span class="text-slate-400">de ${repsNum(p.reps)}</span>` : ''}</div>
        </div>` : ''}
      </div>`;
    }
    function alternarGuiaTempo() {
      if (!guiado) return;
      if (guiado.tempo) detenerGuiaTempo();
      else {
        const r = guiado.pasos[guiado.i].it.data;
        const fases = tempoPartes(r).map((x, i) => ({ seg: segTempo(x), i })).filter(f => f.seg > 0);
        if (!fases.length) return;
        guiado.tempo = { fases, inicio: Date.now(), reloj: setInterval(pintarGuiaTempo, 100) };
      }
      renderGuiado();
      pintarGuiaTempo();
    }
    function detenerGuiaTempo() {
      if (guiado && guiado.tempo) { clearInterval(guiado.tempo.reloj); guiado.tempo = null; }
    }
    function pintarGuiaTempo() {
      const g = guiado && guiado.tempo; if (!g) return;
      const aro = document.getElementById('tempoAro'); if (!aro) return;
      const ciclo = g.fases.reduce((a, f) => a + f.seg, 0) * 1000, e = Date.now() - g.inicio;
      let t = e % ciclo, k = 0;
      while (k < g.fases.length - 1 && t >= g.fases[k].seg * 1000) { t -= g.fases[k].seg * 1000; k++; }
      const f = g.fases[k], fase = TEMPO_FASES[f.i];
      const col = { 0: 'border-sky-400', 2: 'border-emerald-400' }[f.i] || 'border-slate-500';
      aro.className = aro.className.replace(/border-(amber|sky|emerald|slate)-\d00/g, '') + ' ' + col;
      document.getElementById('tempoFase').textContent = fase.voz;
      document.getElementById('tempoCnt').textContent = Math.max(1, Math.ceil(f.seg - t / 1000));
      document.getElementById('tempoIco').innerHTML = ico(fase.ic, 'w-5 h-5');
      document.getElementById('tempoRep').textContent = 'Repetición ' + (Math.floor(e / ciclo) + 1);
    }

    /** v24: base del ejercicio de un paso (sin el «~2») y peso aprobado por el coach para él. */
    const basePaso = p => baseSinCopia(p.kMain.split('|')[1].split('::')[0]);
    const aprobadoPaso = p => pesoAprobado(guiado.diaNorm, basePaso(p));
    /** v22: peso sugerido de una parte de serie especial en el modo guiado (número o 0). */
    function sugeridoPasoFase(p) {
      const kpIdx = campo => p.kMain.replace(/::ok$/, '::' + campo);
      const ap = aprobadoPaso(p);
      const l = lectoresParte(kpIdx, guiado.diaNorm, ap ? ap.kg : 0, p.partes ? p.partes.length : 0);
      return sugeridoParte(p.especial, p.partes, p.serie, p.n, l.leer, l.pasada);
    }
    function pesoSugeridoGuiado(p) {
      const kgActual = leerProg(p.kPeso) || '';
      if (p.tipo === 'fase') return kgActual || (sugeridoPasoFase(p) ? String(sugeridoPasoFase(p)) : '');
      const anterior = guiado.pasos.filter(x => x.it === p.it && x.n < p.n).map(x => leerProg(x.kPeso)).filter(Boolean).pop() || '';
      const pasada = valorSemanaPasada(guiado.diaNorm, txtClave(p.kPeso)) || '';
      const ap = aprobadoPaso(p);   // v24
      return kgActual || anterior || (ap ? String(ap.kg) : '') || pasada;
    }
    /** Momentos 2 y 3: «Press de banca plano. Serie 3 de 4: 82,5 kilos, 8 repeticiones.» */
    function textoPasoVoz(j) {
      const g = guiado, p = g.pasos[j], partes = [];
      let nombreDicho = false;
      if (p.grupo && g.vozUltimoBi !== p.bi) {
        const nombres = g.bloques[p.bi].items.map((it, k) => k ? nombreVoz(it.data.ejercicio).toLowerCase() : nombreVoz(it.data.ejercicio));
        const ult = nombres.pop();
        partes.push((p.grupo.sub === 'TRISERIE' ? 'Triserie: ' : 'Superserie: ') + (nombres.length ? nombres.join(', ') + ' y ' : '') + ult + '.');
        nombreDicho = p.grupo.pos === 1;
      }
      const especial = p.tipo === 'fase' && p.n === 1 && p.serie === 1 ? ({ DROPSET: 'drop set', ASCENDING: 'ascendente', PIRAMIDE: 'pirámide' })[p.especial] : '';
      if (!nombreDicho && (p.it !== g.vozUltimoIt || p.grupo)) partes.push(nombreVoz(p.it.data.ejercicio) + (especial ? ', ' + especial : '') + '.');
      const apV = g.pasos.findIndex(x => x.it === p.it) === j ? aprobadoPaso(p) : null;   // v24
      if (apV) partes.push(apV.tipo === 'BAJAR' ? 'Tu coach ajustó el peso.' : 'Tu coach subió el peso.');
      const ind = p.tipo === 'fase' && p.n > 1 ? etiquetaParte(p.especial, p.partes, p.n) : null;
      const datos = [ind ? ind.texto.toLowerCase().replace(' %', ' por ciento') : '', kgVoz(pesoSugeridoGuiado(p)), repsVoz(p.reps)].filter(Boolean);
      const cab = p.tipo === 'fase' ? (p.series > 1 ? `Serie ${p.serie} de ${p.series}, parte ${p.n} de ${p.total}` : `Parte ${p.n} de ${p.total}`) : `Serie ${p.n} de ${p.total}`;
      partes.push(cab + (datos.length ? ': ' + datos.join(', ') : '') + '.');
      g.vozUltimoIt = p.it; g.vozUltimoBi = p.bi;
      return partes.join(' ');
    }
    /** Mejor peso registrado antes de hoy en ese ejercicio (todas las semanas guardadas); null si no hay. */
    function mejorMarcaPrevia(p) {
      const base = String(p.kPeso).split('|').pop().split('::')[0].replace(/~\d+$/, '');
      const actual = infoSemana(fechaLocalISO()).semanaISO;
      let mejor = null;
      (estadoGlobal.semanas || []).forEach(s => {
        if (!s || !s.semanaISO || s.semanaISO > actual) return;
        (s.registros || []).forEach(r => {
          const c = String(r.clave || ''), i = c.indexOf('::');
          if (i < 0 || c.slice(0, i).replace(/~\d+$/, '') !== base) return;
          if (!/^(s\d+_peso|carga(_d\d+)?)$/.test(c.slice(i + 2))) return;
          if (s.semanaISO === actual && normalizarDia(r.dia) === guiado.diaNorm) return;   // lo de hoy no es «marca previa»
          const n = parseFloat(String(r.valor).replace(',', '.'));
          if (n > 0 && !(mejor >= n)) mejor = n;
        });
      });
      return mejor;
    }
    /** Momento 8: «¡Nuevo récord en …!» una sola vez por ejercicio y sesión. */
    function textoRecordVoz(p, kg) {
      const n = parseFloat(String(kg || '').replace(',', '.'));
      if (!(n > 0)) return '';
      const base = String(p.kPeso).split('|').pop().split('::')[0].replace(/~\d+$/, '');
      if (guiado.vozRecords[base]) return '';
      const previa = mejorMarcaPrevia(p);
      if (previa === null || !(n > previa)) return '';
      guiado.vozRecords[base] = true;
      return `¡Nuevo récord en ${nombreVoz(p.it.data.ejercicio).toLowerCase()}!`;
    }
    /** Botón del parlante: Voz completa → Solo descanso → Sin voz → Voz completa. */
    function cambiarNivelVozGuiado() {
      const orden = ['completa', 'descanso', 'apagada'], antes = nivelVoz();
      const nuevo = orden[(orden.indexOf(antes) + 1) % orden.length];
      fijarNivelVoz(nuevo);
      mostrarToast({ completa: 'Voz completa', descanso: 'Voz: solo descanso', apagada: 'Sin voz' }[nuevo]);
      if (antes === 'apagada') hablar('Voz activada', { forzar: true });
      renderGuiado();
    }
    function botonVozGuiado() {
      const n = nivelVoz();
      const ic = { completa: 'volume-2', descanso: 'volume-1', apagada: 'volume-x' }[n];
      const et = { completa: 'Voz completa. Toca para cambiar a solo descanso', descanso: 'Voz solo en el descanso. Toca para quitar la voz', apagada: 'Sin voz. Toca para activar la voz completa' }[n];
      return `<button type="button" onclick="cambiarNivelVozGuiado()" aria-label="${et}" title="${et}" class="w-11 h-11 rounded-xl border flex items-center justify-center ${n === 'apagada' ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'}">${ico(ic, 'w-5 h-5')}</button>`;
    }
    function ajustarKgGuiado(delta) {
      const inp = document.getElementById('guiadoKg'); if (!inp) return;
      const v = parseFloat(String(inp.value).replace(',', '.')) || 0;
      inp.value = String(Math.max(0, Math.round((v + delta) * 10) / 10));
    }
    function completarPasoGuiado() {
      detenerGuiaTempo();
      if (!guiado || guiado.vista !== 'serie') return;
      const p = guiado.pasos[guiado.i];
      const inp = document.getElementById('guiadoKg');
      const kg = inp ? String(inp.value || '').trim() : '';
      const record = vozPermite('completa') ? textoRecordVoz(p, kg) : '';   // v21 · antes de guardar la serie de hoy
      if (kg) guardarCargaEjercicio(p.kPeso, kg);
      const inpR = document.getElementById('guiadoReps');   // v24: reps hechas (vacío = las programadas)
      if (inpR && p.kReps) guardarRepsSerie(p.kReps, inpR.value);
      escribirProg(p.kOk, 'true');
      // ✓ del ejercicio cuando todas sus series/fases están hechas (igual que en la rutina)
      const hermanos = guiado.pasos.filter(x => x.it === p.it);
      if (hermanos.every(x => leerProg(x.kOk) === 'true')) { escribirProg(p.kMain, 'true'); evaluarPorClave(p.kMain); }
      try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
      const sig = siguientePendiente(guiado.i);
      if (sig < 0) {
        guiado.vista = 'fin';
        // v19: duración de la sesión (la ve el coach) y envío inmediato del progreso
        const minutos = Math.max(1, Math.round((Date.now() - guiado.inicio) / 60000));
        escribirProg(guiado.diaNorm + '|_SESION::min', String(minutos));
        if (typeof subirProgresoAuto === 'function') setTimeout(subirProgresoAuto, 300);
        renderGuiado();
        const hechas = guiado.pasos.filter(pasoHecho).length;   // v21 · momento 9
        hablar((record ? record + ' ' : '') + `Entrenamiento completo: ${plural(hechas, 'serie', 'series')} en ${plural(minutos, 'minuto', 'minutos')}. ${variante(['¡Buen trabajo!', '¡Excelente sesión!', '¡Lo lograste, bien hecho!', '¡Gran trabajo hoy!'])}`);
        return;
      }
      if (p.descanso > 0) {
        guiado.siguiente = sig; guiado.descansoTotal = p.descanso; guiado.vista = 'descanso';
        guiado.voz10 = false; guiado.voz3 = false;
        iniciarCronometro(p.descanso);
        renderGuiado();
        // v21 · momentos 8 y 4
        const desc = `Descansa ${tiempoVoz(p.descanso)}.`;   // v23: «un minuto y medio» en vez de «90 segundos»
        if (record) hablar(record + ' ' + desc); else hablar(desc, { tipo: 'descanso' });
      } else { guiado.vozPrefijo = record; irPasoGuiado(sig); }
    }
    // ---- v24 · Calentamiento en el modo guiado: una pantalla antes de la primera serie del ejercicio ----
    function quizaCalentar() {
      const g = guiado; if (!g || g.vista !== 'serie') return false;
      const p = g.pasos[g.i]; if (!p || pasoHecho(p)) return false;
      if (g.pasos.findIndex(x => x.it === p.it) !== g.i) return false;          // solo antes de la primera serie
      const base = basePaso(p);
      if (calentamientoHecho(g.diaNorm, base)) return false;
      const lista = seriesCalentamiento(p.it.data, g.diaNorm, base, campo => p.kMain.replace(/::ok$/, '::' + campo));
      if (!lista.length) return false;
      g.vista = 'calentar'; g.cal = { lista, k: 0, base };
      return true;
    }
    function textoCalentamientoVoz(conNombre) {
      const g = guiado, c = g.cal, x = c.lista[c.k], r = g.pasos[g.i].it.data;
      return (conNombre ? 'Calentamiento de ' + nombreVoz(r.ejercicio).toLowerCase() + '. ' : '') +
        `Calentamiento ${c.k + 1} de ${c.lista.length}: ${x.barra ? 'la barra sola' : kgVoz(String(x.kg))}, ${plural(x.reps, 'repetición', 'repeticiones')}.`;
    }
    function avanzarCalentamiento() {
      const g = guiado; if (!g || g.vista !== 'calentar') return;
      try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {}
      g.cal.k++;
      if (g.cal.k >= g.cal.lista.length) return terminarCalentamiento();
      renderGuiado();
      hablar(textoCalentamientoVoz(false));
    }
    function terminarCalentamiento() {
      const g = guiado; if (!g || g.vista !== 'calentar') return;
      marcarCalentamiento(g.diaNorm, g.cal.base);
      g.vista = 'serie'; g.cal = null;
      renderGuiado();
      hablar('Ahora sí, a trabajar. ' + textoPasoVoz(g.i));
    }
    function vistaCalentamiento(cabecera) {
      const g = guiado, c = g.cal, r = g.pasos[g.i].it.data, x = c.lista[c.k];
      const filas = c.lista.map((y, k) => `<li class="flex items-center justify-between rounded-xl border px-3 py-2.5 ${k < c.k ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : k === c.k ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-slate-900 border-slate-800 text-slate-400'}">
          <span class="text-sm font-extrabold">${k + 1}. ${y.barra ? 'Barra sola' : kgComa(y.kg) + ' kg'}</span><span class="text-sm font-bold">${y.reps} reps ${k < c.k ? '✓' : ''}</span></li>`).join('');
      return cabecera + `
        <div class="flex-1 flex flex-col gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 mb-1 text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">${ico('flame', 'w-3.5 h-3.5')} Calentamiento ${c.k + 1} de ${c.lista.length}</span>
            <h2 class="text-2xl font-black text-white leading-tight">${escHtml(r.ejercicio)}</h2>
            <p class="text-sm text-slate-400 mt-0.5">Series de aproximación: no cuentan como series de trabajo ni para tus récords.</p>
          </div>
          <div class="bg-slate-900 border border-amber-500/40 rounded-3xl p-5 text-center">
            <p class="text-5xl font-black text-white tabular-nums">${x.barra ? 'Barra' : kgComa(x.kg) + '<span class="text-2xl text-slate-400"> kg</span>'}</p>
            <p class="text-lg font-extrabold text-amber-300 mt-1">× ${x.reps} repeticiones</p>
          </div>
          <ol class="space-y-1.5">${filas}</ol>
          <button type="button" onclick="avanzarCalentamiento()" class="w-full min-h-[58px] rounded-2xl bg-amber-400 text-slate-950 text-base font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition">${ico('check', 'w-5 h-5')} ${c.k + 1 < c.lista.length ? 'Hecho · siguiente' : 'Hecho · empezar las series'}</button>
          <button type="button" onclick="terminarCalentamiento()" class="min-h-[44px] text-sm font-bold text-slate-400">Saltar calentamiento →</button>
        </div>`;
    }
    function ajustarRepsGuiado(delta) {
      const inp = document.getElementById('guiadoReps'); if (!inp) return;
      const v = (parseInt(inp.value, 10) || parseInt(inp.placeholder, 10) || 0) + delta;
      inp.value = String(Math.max(0, Math.min(99, v)));
    }
    function ajustarDescansoGuiado(delta) {
      if (!cronometroFin) return;
      const resta = Math.ceil((cronometroFin - Date.now()) / 1000) + delta;
      if (resta <= 0) { detenerCronometro(); return; }
      guiado.descansoTotal = Math.max(guiado.descansoTotal + Math.max(0, delta), resta);
      if (resta > 10) guiado.voz10 = false;   // v21: con más tiempo, se vuelve a avisar
      if (resta > 3) guiado.voz3 = false;
      iniciarCronometro(resta);
    }

    /** v19 · Qué hacer con el peso en esta fase (misma lógica que la vista normal de la rutina). */
    function indicacionPeso(p) {
      if (p.tipo !== 'fase') return null;
      const partes = p.partes || fasesEspeciales({}, p.especial);
      const et = etiquetaParte(p.especial, partes, p.n);
      let sug = 0; try { if (p.partes && p.kMain && guiado) sug = sugeridoPasoFase(p); } catch (e) {}
      const kg = sug ? 'Sugerido: ' + kgTxt(String(sug)) : '';
      const sub = p.n === 1 ? (kg ? kg + ' · el resto se calcula desde aquí' : 'Anota el peso con el que empiezas')
        : [kg, 'sigue sin descansar'].filter(Boolean).join(' · ');
      return { texto: et.texto, sub, icono: et.icono, clase: et.clase };
    }
    function detallePaso(p) {
      const r = p.it.data;
      const tempo = `${r.excentrica || 0}-${r.pausaExcentrica || 0}-${r.concentrica || 0}-${r.pausaConcentrica || 0}`;
      const etiqueta = p.grupo ? (p.grupo.sub === 'TRISERIE' ? 'Tri-serie' : 'Súper serie') + ` · ${p.grupo.pos} de ${p.grupo.de}`
        : p.especial ? ({ DROPSET: 'Drop set', ASCENDING: 'Ascendente', PIRAMIDE: 'Pirámide' })[p.especial] + ` · parte ${p.n} de ${p.total}` : '';
      return { r, tempo, etiqueta };
    }
    function vistaPrevia(j, texto) {
      if (j < 0) return '';
      const q = guiado.pasos[j], r = q.it.data;
      return `<div class="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-2.5">
        ${r.media ? `<img src="${urlMini(r.media)}" alt="" class="w-11 h-11 rounded-xl bg-white object-contain shrink-0">` : ''}
        <div class="min-w-0 flex-1"><p class="text-[11px] font-black text-slate-400 tracking-wider">${texto}</p>
        <p class="text-sm font-extrabold text-white truncate">${escHtml(r.ejercicio)} · ${q.tipo === 'fase' ? 'fase' : 'serie'} ${q.n} de ${q.total}</p></div></div>`;
    }

    function renderGuiado() {
      // v27: fundido cruzado al pasar de serie a descanso, de descanso a la siguiente serie, al calentamiento o al final
      const contG = document.getElementById('contGuiado'); if (!contG || !guiado) return;
      const clave = [guiado.vista, guiado.i, guiado.siguiente, guiado.vista === 'calentar' && guiado.cal ? guiado.cal.k : ''].join('|');
      const cambia = guiadoClaveVista && clave !== guiadoClaveVista && contG.childElementCount;
      guiadoClaveVista = clave;
      if (cambia) fundido(contG, renderGuiadoBase); else renderGuiadoBase();
    }
    function renderGuiadoBase() {
      const cont = document.getElementById('contGuiado'); if (!cont || !guiado) return;
      const g = guiado, total = g.bloques.length;
      const bloqueHecho = bi => g.pasos.filter(x => x.bi === bi).every(pasoHecho);
      const biActual = g.vista === 'fin' ? total : g.pasos[g.vista === 'descanso' ? g.siguiente : g.i].bi;
      const segmentos = g.bloques.map((b, bi) => `<span class="flex-1 h-1.5 rounded-full ${bloqueHecho(bi) ? 'bg-emerald-500' : bi === biActual ? 'bg-amber-400' : 'bg-slate-800'}"></span>`).join('');
      const cabecera = `
        <div class="flex gap-1" aria-hidden="true">${segmentos}</div>
        <div class="flex items-center justify-between mt-3 mb-3">
          <div class="flex gap-2"><button type="button" onclick="cerrarModoGuiado()" aria-label="Salir del modo guiado" class="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 flex items-center justify-center">${ico('x', 'w-5 h-5')}</button>${botonVozGuiado()}</div>
          <div class="text-center"><p class="text-xs font-bold text-slate-400 tabular-nums">${g.vista === 'fin' ? 'TERMINADO' : `EJERCICIO ${Math.min(biActual + 1, total)} DE ${total}`} · <span id="guiadoTiempo">${mmss((Date.now() - g.inicio) / 1000)}</span></p>
            <p class="text-sm font-extrabold text-white">${escHtml(g.dia)}</p></div>
          <button type="button" onclick="cerrarModoGuiado()" aria-label="Ver la rutina completa" class="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 flex items-center justify-center">${ico('list-checks', 'w-5 h-5')}</button>
        </div>`;

      if (g.vista === 'fin') {
        const hechas = g.pasos.filter(pasoHecho).length;
        const pend = false;   // v19: el progreso se envía solo al coach
        cont.innerHTML = cabecera + `
          <div class="flex-1 flex flex-col items-center justify-center text-center gap-4 py-8">
            <span class="w-24 h-24 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center">${ico('check', 'w-12 h-12')}</span>
            <h2 class="text-2xl font-black text-white">¡Entrenamiento completado!</h2>
            <p class="text-sm text-slate-400">${hechas} de ${g.pasos.length} series · ${mmss((Date.now() - g.inicio) / 1000)} de entrenamiento</p>
            <p class="text-xs text-emerald-300 inline-flex items-center gap-1.5">${ico('send', 'w-4 h-4')} Tu coach recibe tu progreso automáticamente</p>
            ${pend ? `<button type="button" onclick="cerrarModoGuiado(); subirProgresoSemanal()" class="w-full min-h-[52px] rounded-2xl bg-emerald-500 text-slate-950 font-extrabold">Subir mi semana a mi coach</button>` : ''}
            <button type="button" onclick="cerrarModoGuiado()" class="w-full min-h-[52px] rounded-2xl ${pend ? 'bg-slate-900 border border-slate-700 text-white' : 'bg-emerald-500 text-slate-950'} font-extrabold">Volver a mi rutina</button>
          </div>`;
        return;
      }

      if (g.vista === 'descanso') {
        const resta = cronometroFin ? Math.max(0, Math.ceil((cronometroFin - Date.now()) / 1000)) : 0;
        cont.innerHTML = cabecera + `
          <div class="flex-1 flex flex-col items-center gap-5 py-4">
            <p class="text-xs font-black text-slate-400 tracking-[0.2em]">DESCANSO</p>
            <div class="relative w-60 h-60">
              <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="106" stroke="#1e293b" stroke-width="14" fill="none"/>
                <circle id="guiadoArco" cx="120" cy="120" r="106" stroke="#10b981" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="666" stroke-dashoffset="${(666 * (1 - resta / Math.max(1, g.descansoTotal))).toFixed(1)}" transform="rotate(-90 120 120)"/></svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center"><span id="guiadoResta" class="text-6xl font-black text-white tabular-nums" role="timer" aria-live="off">${mmss(resta)}</span><span class="text-sm text-slate-400">de ${mmss(g.descansoTotal)}</span></div>
            </div>
            <div class="grid grid-cols-3 gap-2.5 w-full">
              <button type="button" onclick="ajustarDescansoGuiado(-15)" class="min-h-[52px] rounded-xl bg-slate-900 border border-slate-700 text-white font-extrabold">−15 s</button>
              <button type="button" onclick="ajustarDescansoGuiado(15)" class="min-h-[52px] rounded-xl bg-slate-900 border border-slate-700 text-white font-extrabold">+15 s</button>
              <button type="button" onclick="detenerCronometro()" class="min-h-[52px] rounded-xl border border-emerald-500/50 text-emerald-300 font-extrabold">Saltar</button>
            </div>
            <div class="w-full">${vistaPrevia(g.siguiente, 'A CONTINUACIÓN')}</div>
            <p class="text-xs text-slate-400 text-center">Suena y vibra al terminar${origenApp() === 'app' ? ', aunque la pantalla esté apagada' : ''}.</p>
          </div>`;
        return;
      }

      if (g.vista === 'calentar' && g.cal) { cont.innerHTML = vistaCalentamiento(cabecera); return; }   // v24
      const p = g.pasos[g.i], { r, tempo, etiqueta } = detallePaso(p);
      const mismos = g.pasos.map((x, j) => [x, j]).filter(([x]) => x.it === p.it);
      const chips = mismos.map(([x, j]) => {
        const hecho = pasoHecho(x), actual = j === g.i, kg = leerProg(x.kPeso);
        const est = hecho ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : actual ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-slate-900 text-slate-400 border-slate-800';
        const nom = x.tipo === 'fase' ? (x.series > 1 ? `S${x.serie}·P${x.n}` : `P${x.n}`) : `S${x.n}`;
        return `<button type="button" onclick="irPasoGuiado(${j})" aria-label="${x.tipo === 'fase' ? (x.series > 1 ? 'Serie ' + x.serie + ', parte' : 'Parte') : 'Serie'} ${x.n}${hecho ? ', hecha' : ''}" ${actual ? 'aria-current="step"' : ''}
          class="flex-1 min-w-[52px] min-h-[48px] rounded-xl border text-xs font-extrabold leading-tight ${est}">${nom}<br><span class="font-semibold">${hecho ? (kg ? escHtml(kg) + ' kg ✓' : '✓') : actual ? 'ahora' : '—'}</span></button>`;
      }).join('');
      const kgActual = leerProg(p.kPeso) || '';
      const anterior = mismos.map(([x]) => x).filter(x => x.n < p.n).map(x => leerProg(x.kPeso)).filter(Boolean).pop() || '';
      const pasada = valorSemanaPasada(g.diaNorm, txtClave(p.kPeso)) || '';
      const apG = aprobadoPaso(p);   // v24: peso aprobado por el coach
      const sugerido = p.tipo === 'fase' ? pesoSugeridoGuiado(p) : (kgActual || anterior || (apG ? String(apG.kg) : '') || pasada);
      const objG = p.kReps ? objetivoReps(r) : null;
      const primeroDelEj = mismos[0] && mismos[0][1] === g.i;
      const sig = siguientePendiente(g.i);
      const indSig = sig >= 0 && guiado.pasos[sig].it === p.it ? indicacionPeso(guiado.pasos[sig]) : null;
      const textoBoton = p.descanso > 0 && sig >= 0 ? `Serie hecha · descansar ${p.descanso} s`
        : sig < 0 ? 'Serie hecha · terminar'
        : indSig ? `Hecha · ${indSig.texto.toLowerCase()}` : 'Serie hecha · siguiente';
      cont.innerHTML = cabecera + `
        <div class="flex-1 flex flex-col gap-3.5">
          ${r.media ? `<button type="button" onclick="abrirModalEjercicio('${escHtml(r.idEjercicio || '')}', '${escHtml(String(r.ejercicio || '').replace(/'/g, ''))}', '${escHtml(r.media)}')" class="relative w-full h-56 rounded-3xl bg-white overflow-hidden" aria-label="Ver la técnica de ${escHtml(r.ejercicio)}">
            <img src="${urlGif(r.media)}" alt="Demostración: ${escHtml(r.ejercicio)}" class="w-full h-full object-contain">
            <span class="absolute right-3 bottom-3 bg-slate-950/85 text-white text-xs font-extrabold px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5">${ico('circle-help', 'w-4 h-4')} Técnica</span></button>` : ''}
          <div>
            ${etiqueta ? `<span class="inline-block mb-1 text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">${escHtml(etiqueta)}</span>` : ''}
            <h2 class="text-2xl font-black text-white leading-tight">${escHtml(r.ejercicio)}</h2>
            ${(() => { const ind = indicacionPeso(p); return ind ? `<div class="mt-2 flex items-center gap-3 border rounded-2xl px-3 py-2.5 ${ind.clase}" role="note">
              ${ico(ind.icono, 'w-7 h-7 shrink-0')}<div><p class="text-base font-black leading-tight">${ind.texto}</p><p class="text-xs opacity-80">${ind.sub}</p></div></div>` : ''; })()}
            <p class="text-sm text-slate-400 mt-0.5">${p.tipo === 'fase' ? (p.series > 1 ? `Serie ${p.serie} de ${p.series} · ` : '') + `Parte ${p.n} de ${p.total}` : `Serie ${p.n} de ${p.total}`} · <b class="text-white">${escHtml(String(p.reps || '-'))} reps</b>${p.descanso ? ' · descanso ' + p.descanso + ' s' : ''}</p>
            ${apG && primeroDelEj ? '<div class="mt-2">' + avisoAprobado(apG) + '</div>' : ''}
            ${tieneTempo(r) ? bloqueTempoGuiado(r, p) : ''}
          </div>
          <div class="flex gap-2 overflow-x-auto no-scrollbar">${chips}</div>
          <div class="bg-slate-900 border border-slate-700 rounded-2xl p-3">
            <label for="guiadoKg" class="block text-[11px] font-black text-slate-400 tracking-wider mb-1.5">PESO (KG)</label>
            <div class="flex items-center gap-3">
              <button type="button" onclick="ajustarKgGuiado(-2.5)" aria-label="Bajar 2,5 kg" class="w-14 h-14 shrink-0 rounded-xl bg-slate-800 text-white flex items-center justify-center">${ico('minus', 'w-6 h-6')}</button>
              <input id="guiadoKg" type="number" inputmode="decimal" step="0.5" min="0" value="${escHtml(sugerido)}" placeholder="—" class="flex-1 min-w-0 h-14 bg-slate-950 border border-slate-700 rounded-xl text-center text-3xl font-black text-white">
              <button type="button" onclick="ajustarKgGuiado(2.5)" aria-label="Subir 2,5 kg" class="w-14 h-14 shrink-0 rounded-xl bg-slate-800 text-white flex items-center justify-center">${ico('plus', 'w-6 h-6')}</button>
            </div>
            <p class="text-xs text-slate-400 text-center mt-2">${pasada ? 'Semana pasada: <b class="text-slate-200">' + escHtml(kgTxt(pasada)) + '</b>' : 'Anota el peso que usaste'}</p>
          </div>
          ${objG ? `<div class="bg-slate-900 border border-slate-700 rounded-2xl p-3">
            <label for="guiadoReps" class="block text-[11px] font-black text-slate-400 tracking-wider mb-1.5">REPETICIONES HECHAS</label>
            <div class="flex items-center gap-3">
              <button type="button" onclick="ajustarRepsGuiado(-1)" aria-label="Una repetición menos" class="w-12 h-12 shrink-0 rounded-xl bg-slate-800 text-white flex items-center justify-center">${ico('minus', 'w-5 h-5')}</button>
              <input id="guiadoReps" type="number" inputmode="numeric" min="0" max="99" value="${escHtml(leerProg(p.kReps) || '')}" placeholder="${objG.max}" class="flex-1 min-w-0 h-12 bg-slate-950 border border-slate-700 rounded-xl text-center text-2xl font-black text-white placeholder:text-slate-400">
              <button type="button" onclick="ajustarRepsGuiado(1)" aria-label="Una repetición más" class="w-12 h-12 shrink-0 rounded-xl bg-slate-800 text-white flex items-center justify-center">${ico('plus', 'w-5 h-5')}</button>
            </div>
            <p class="text-xs text-slate-400 text-center mt-2">Si hiciste las ${objG.min === objG.max ? objG.max : objG.min + '-' + objG.max} programadas, déjalo así. Cámbialo si hiciste más o menos.</p>
          </div>` : ''}
          <button type="button" onclick="completarPasoGuiado()" class="w-full min-h-[58px] rounded-2xl bg-emerald-500 text-slate-950 text-base font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition">${ico('check', 'w-5 h-5')} ${textoBoton}</button>
          ${sig >= 0 && guiado.pasos[sig].it !== p.it ? vistaPrevia(sig, 'SIGUIENTE') : ''}
          <div class="flex justify-between">
            <button type="button" onclick="irPasoGuiado(${Math.max(0, g.i - 1)})" ${g.i === 0 ? 'disabled' : ''} class="min-h-[44px] px-2 text-sm font-bold text-slate-400 disabled:opacity-30">← Anterior</button>
            <button type="button" onclick="irPasoGuiado(${Math.min(g.pasos.length - 1, g.i + 1)})" ${g.i >= g.pasos.length - 1 ? 'disabled' : ''} class="min-h-[44px] px-2 text-sm font-bold text-slate-400 disabled:opacity-30">Saltar →</button>
          </div>
        </div>`;
    }
