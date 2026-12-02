// =====================================================================
//  RUTEO CANAL MAYORISTA TM2 · app
// =====================================================================
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const deIso = s => { const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const masDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const lunesDe = s => { const d = deIso(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
  const HOY = iso(new Date());
  const DIA_C = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const DIA_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const largo = s => { const d = deIso(s); return `${DIA_L[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`; };
  const corto = s => { const d = deIso(s); return `${DIA_C[d.getDay()].toLowerCase()} ${d.getDate()}/${d.getMonth() + 1}`; };
  const mesNom = m => { const n = MES[+m.slice(5, 7) - 1]; return n.charAt(0).toUpperCase() + n.slice(1); };
  const titulo = s => String(s || '').toLowerCase().replace(/(^|[\s.(/-])([a-záéíóúñü])/g, (a, b, c) => b + c.toUpperCase());
  const iniciales = s => String(s || '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const min = h => { const m = String(h || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = m => m == null ? '—' : Math.floor(m / 60) + ' h ' + p2(Math.round(m % 60));
  const hora = m => m == null ? '—' : p2(Math.floor(m / 60)) + ':' + p2(Math.round(m % 60));
  const huella = s => { let h = 5381; for (const ch of String(s)) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return 'k' + (h >>> 0).toString(36); };
  const coincide = (txt, guardada) => { const g = String(guardada || ''); return g.startsWith('h:') ? huella(String(txt).trim()) === g.slice(2) : String(txt).trim() === g; };
  const COLORES = ['#0F766E', '#E8604C', '#7C5CDB', '#E39B0B', '#2563EB', '#DB2777', '#0891B2', '#65A30D', '#C2410C', '#4F46E5', '#059669', '#B45309'];
  const ICO = {
    hoy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/></svg>',
    cump: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    mapa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4L15 6.5 9 4z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    reloj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    salir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.5.3.1.1.1.7-.1 1.3z"/></svg>',
    inst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7M9 11l3 3 3-3M10 18.5h4"/></svg>',
  };

  // ------------------------------------------------------------------
  //  Sesión
  // ------------------------------------------------------------------
  const SES_K = 'tm2_sesion';
  function sesion(){
    try {
      const s = JSON.parse(localStorage.getItem(SES_K) || 'null'); if (!s) return null;
      const g = s.rol === 'sup' ? (SUPERVISORAS[s.id] || {}).clave : s.rol === 'rep' ? CLAVES_REPOSITOR[s.id] : CLAVE_GENERAL;
      return g && s.h === huella(g) ? s : null;   // si cambió la contraseña, vuelve a pedirla
    } catch(e){ return null; }
  }
  function guardarSesion(rol, id){
    const g = rol === 'sup' ? SUPERVISORAS[id].clave : rol === 'rep' ? CLAVES_REPOSITOR[id] : CLAVE_GENERAL;
    try { localStorage.setItem(SES_K, JSON.stringify({rol, id, h: huella(g)})); } catch(e){}
  }

  // ------------------------------------------------------------------
  //  Modelo: repositores, ruta por día y visitas marcadas
  // ------------------------------------------------------------------
  let D = null, REPS = [], REP = new Map(), ULT = '', PRIM = '';
  function armar(datos){
    D = datos;
    const supDe = new Map(); Object.entries(EQUIPOS).forEach(([s, l]) => l.forEach(vc => supDe.set(vc, s)));
    datos.marcas.slice().sort((a, b) => a.f < b.f ? -1 : 1).forEach(m => { if (!supDe.has(m.vc) && SUPERVISORAS[m.spv]) supDe.set(m.vc, m.spv); });
    datos.ruteo.forEach(r => {
      if (!REP.has(r.vc)) REP.set(r.vc, {vc: r.vc, nombre: titulo(r.vn), zona: titulo(r.zona), sup: supDe.get(r.vc) || '', cl: [], dias: new Map(), color: ''});
      const p = REP.get(r.vc);
      let c = p.cl.find(x => x.k.some(k => r.k.includes(k)));
      if (!c){ c = {sub: r.sub, nombre: titulo(r.nombre), ciudad: titulo(r.ciudad), k: r.k, dias: new Set(), gps: null}; p.cl.push(c); }
      if (r.dia >= 0) c.dias.add(r.dia);
      if (!c.gps) for (const k of r.k){ if (datos.gps.has(k)){ c.gps = datos.gps.get(k); break; } }
    });
    // repositores que marcan pero no están en el ruteo
    datos.marcas.forEach(m => { if (!REP.has(m.vc)) REP.set(m.vc, {vc: m.vc, nombre: titulo(m.quien), zona: '', sup: supDe.get(m.vc) || m.spv, cl: [], dias: new Map(), color: ''}); });
    REPS = [...REP.values()].sort((a, b) => a.sup === b.sup ? a.vc.localeCompare(b.vc) : a.sup.localeCompare(b.sup));
    REPS.forEach((p, i) => p.color = COLORES[i % COLORES.length]);
    // marcaciones → visitas por repositor y día: {cliente, entrada, salida}
    datos.marcas.forEach(m => {
      const p = REP.get(m.vc); if (!p.dias.has(m.f)) p.dias.set(m.f, new Map());
      let c = p.cl.find(x => x.k.some(k => m.k.includes(k)));
      const clave = c ? c.sub : 'x:' + m.sub;
      const dm = p.dias.get(m.f); if (!dm.has(clave)) dm.set(clave, {c, nombre: c ? c.nombre : titulo(m.nombre), e: null, s: null, quien: new Set()});
      const v = dm.get(clave), t = min(m.h);
      v.quien.add(titulo(m.quien));
      if (t != null){ if (m.tipo === 'S'){ if (v.s == null || t > v.s) v.s = t; } else { if (v.e == null || t < v.e) v.e = t; } }
    });
    const fs = datos.marcas.map(m => m.f).sort(); ULT = fs[fs.length - 1] || ''; PRIM = fs[0] || '';
  }
  const visibles = () => {
    const s = S; if (!s) return [];
    if (s.rol === 'rep') return REPS.filter(p => p.vc === s.id);
    if (s.rol === 'sup') return REPS.filter(p => p.sup === s.id);
    return REPS;
  };
  // Estado de un cliente programado en una fecha
  function estado(p, c, f){
    const v = (p.dias.get(f) || new Map()).get(c.sub);
    if (v) return {ok: true, v};
    if (!ULT || f > ULT) return {pend: true};
    return {no: true};
  }
  const programados = (p, f) => { const d = deIso(f).getDay(); return p.cl.filter(c => c.dias.has(d)); };
  // Resumen de un período (lista de fechas ya cargadas)
  function resumen(p, fechas){
    let prog = 0, hechas = 0, jornadas = 0, minTot = 0, entradas = [], tarde = 0, fuera = 0;
    const lim = min(HORA_ENTRADA);
    fechas.forEach(f => {
      const pr = programados(p, f); prog += pr.length;
      const dm = p.dias.get(f); if (!dm) return;
      pr.forEach(c => { if (dm.has(c.sub)) hechas++; });
      dm.forEach((v, k) => { if (!v.c || !v.c.dias.has(deIso(f).getDay())) fuera++; });
      // jornada del día: primera entrada y última salida
      let e = null, s = null; dm.forEach(v => { if (v.e != null && (e == null || v.e < e)) e = v.e; if (v.s != null && (s == null || v.s > s)) s = v.s; });
      if (e != null){ entradas.push(e); jornadas++; if (lim != null && e > lim + 5) tarde++; if (s != null && s > e) minTot += s - e; }
    });
    return {prog, hechas, pct: prog ? Math.round(hechas / prog * 100) : null, jornadas, horasDia: jornadas ? minTot / jornadas : null, entrada: entradas.length ? entradas.reduce((a, b) => a + b, 0) / entradas.length : null, tarde, fuera};
  }
  const tono = p => p == null ? 'gris' : p >= 90 ? 'bien' : p >= 70 ? 'medio' : 'mal';

  // ------------------------------------------------------------------
  //  Portada (entrar)
  // ------------------------------------------------------------------
  let S = null, ui = {tab: 'hoy', dia: '', sem: '', modo: 'semana', mes: '', abiertos: new Set(), mapaDia: 'todos'};
  function saludo(){ const h = new Date().getHours(); return h < 12 ? 'Buen día' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  function nombreSesion(s){ if (!s) return ''; if (s.rol === 'sup') return SUPERVISORAS[s.id].nombre; if (s.rol === 'rep') return (REP.get(s.id) || {}).nombre || s.id; return 'Vista general'; }
  const ICO_P = {
    rep: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-8h10v8M7 17h10"/></svg>',
    sup: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 4.8"/></svg>',
    gen: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/></svg>',
    flecha: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    volver: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 6 9 12 15 18"/></svg>',
  };
  function portada(){
    const s = sesion();
    const box = document.createElement('div'); box.id = 'portada'; box.className = 'portada';
    const tel = String(SOPORTE.telefono).replace(/\D/g, '').replace(/^0/, '595');
    const nom = s ? String(nombreSesion(s)).split(' ')[0] : '';
    const seguir = s ? `<span class="po-av${s.rol === 'sup' ? ' s' : s.rol === 'gen' ? ' j' : ''}" ${s.rol === 'rep' ? `style="background:${(REP.get(s.id) || {}).color}"` : ''}>${s.rol === 'gen' ? ICO_P.gen : esc(iniciales(nombreSesion(s)))}</span><span class="po-txt"><small>Continuar como</small><b>${esc(nombreSesion(s))}</b><em>${s.rol === 'sup' ? 'Supervisora · ' + s.id : s.rol === 'rep' ? 'Repositor · ' + s.id : 'Vista general · TM2'}</em></span><span class="po-ir">${ICO_P.flecha}</span>` : '';
    box.innerHTML = `
      <div class="po-fondo" aria-hidden="true">
        <svg class="po-ruta" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <path class="po-camino" d="M-20 690 C 80 640, 120 560, 210 560 S 360 470, 300 380 S 90 300, 150 200 S 330 120, 430 60"/>
          <path class="po-camino dos" d="M-30 300 C 60 330, 120 250, 190 240 S 300 180, 420 210"/>
          <circle class="po-punto" r="6"><animateMotion dur="9s" repeatCount="3" path="M-20 690 C 80 640, 120 560, 210 560 S 360 470, 300 380 S 90 300, 150 200 S 330 120, 430 60"/></circle>
          <circle class="po-pin" cx="210" cy="560" r="5"/><circle class="po-pin" cx="300" cy="380" r="5"/><circle class="po-pin" cx="150" cy="200" r="5"/>
        </svg>
        <div class="po-brillo"></div>
      </div>
      <div class="po-cont">
        <div class="po-arriba"><div class="po-logo"><img src="imagenes/logo-trentino.png" alt="Trentino S.A." /></div>
          <a class="po-soporte" href="https://wa.me/${tel}?text=${encodeURIComponent('Hola ' + SOPORTE.nombre + ', tengo una duda con la app de Ruteo Mayorista TM2')}" target="_blank" rel="noopener"><span class="po-sop-i">${ICO.wa.replace('<svg ', '<svg width="17" height="17" ')}</span><span class="po-sop-t"><small>¿Dudas con la app?</small><b>Soporte</b></span></a></div>
        <p class="po-app">Ruteo <span>TM2</span> <em>Canal Mayorista</em></p>
        <h1 class="po-tit">¡${saludo()}${nom ? ', ' + esc(nom) : ''}!</h1>
        <p class="po-fecha">Hoy es ${largo(HOY)}</p>
        <button type="button" class="in-btn" id="ptInst" hidden><span class="in-bic">${ICO.inst.replace('<svg ', '<svg width="22" height="22" ')}</span><span class="in-btx"><b>Instalar la app</b><small>Con un toque, como cualquier app</small></span><span class="in-bir">›</span></button>
        ${s ? `<button type="button" class="po-seguir" id="ptSeguir">${seguir}</button>
        <button type="button" class="po-o po-otro" id="ptOtro">¿No sos vos? <b>Entrar con otro usuario</b></button>` : `<p class="po-o">¿Cómo querés entrar?</p>`}
        <div class="po-opc" id="ptOpc" ${s ? 'hidden' : ''}></div>
        <form class="po-clave" id="ptClave" hidden autocomplete="off">
          <label for="ptIn" id="ptLbl">Contraseña</label>
          <div class="po-clave-row"><input id="ptIn" type="password" autocomplete="off" enterkeyhint="go" /><button type="submit">Entrar</button></div>
          <p class="po-err" id="ptErr" hidden>La contraseña no es correcta.</p>
        </form>
        <p class="po-pie">Trentino S.A. · Canal Mayorista TM2${ULT ? ' · marcaciones al ' + corto(ULT) : ''}</p>
      </div>`;
    document.body.appendChild(box);
    document.body.classList.add('fx-bloq');
    requestAnimationFrame(() => box.classList.add('in'));
    let rol = '', elegido = null;
    const opc = $('ptOpc');
    const roles = () => {
      rol = ''; elegido = null; $('ptClave').hidden = true;
      opc.innerHTML = `
        <button type="button" class="po-btn" data-rol="rep"><span class="po-ic">${ICO_P.rep}</span><span><b>Soy repositor</b><small>Elegí tu nombre · ${REPS.length} repositores</small></span></button>
        <button type="button" class="po-btn" data-rol="sup"><span class="po-ic">${ICO_P.sup}</span><span><b>Soy supervisora</b><small>Mi equipo de repositores</small></span></button>
        <button type="button" class="po-btn" data-rol="gen"><span class="po-ic">${ICO_P.gen}</span><span><b>Vista general</b><small>Jefatura · las dos supervisoras</small></span></button>`;
      opc.querySelectorAll('[data-rol]').forEach(b => b.onclick = () => elegirRol(b.dataset.rol));
    };
    const persona = x => `<button type="button" class="po-btn" data-k="${x.k}"><span class="po-av" style="--c:${x.c || '#2E5BFF'}">${esc(iniciales(x.n))}</span><span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span></button>`;
    const elegirRol = r => {
      rol = r; elegido = null; $('ptClave').hidden = true;
      if (r === 'gen'){ elegido = 'GENERAL'; pedirClave('Contraseña de la vista general'); return; }
      const volver = `<button type="button" class="po-volver" id="ptVolver">${ICO_P.volver}Volver</button>`;
      if (r === 'sup') opc.innerHTML = volver + `<p class="po-grupo">Elegí tu nombre</p>` + Object.entries(SUPERVISORAS).map(([k, v]) => persona({k, n: v.nombre, s: k + ' · ' + v.zona, c: '#0EA371'})).join('');
      else opc.innerHTML = volver + Object.keys(SUPERVISORAS).concat(['']).map(sk => { const ps = REPS.filter(p => (p.sup || '') === sk); if (!ps.length) return ''; return `<p class="po-grupo">${sk ? 'Equipo de ' + esc(SUPERVISORAS[sk].nombre) : 'Otros'}</p>` + ps.map(p => persona({k: p.vc, n: p.nombre, s: p.vc + (p.zona ? ' · ' + p.zona : ''), c: p.color})).join(''); }).join('');
      $('ptVolver').onclick = roles;
      opc.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        opc.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b));
        elegido = b.dataset.k; pedirClave('Contraseña de ' + b.querySelector('b').textContent.split(' ').slice(0, 2).join(' '));
      });
      box.scrollTo({top: opc.offsetTop - 20, behavior: 'smooth'});
    };
    const pedirClave = lbl => { $('ptLbl').textContent = lbl; $('ptErr').hidden = true; $('ptClave').hidden = false; $('ptIn').value = ''; setTimeout(() => { $('ptClave').scrollIntoView({block: 'center', behavior: 'smooth'}); $('ptIn').focus({preventScroll: true}); }, 80); };
    $('ptClave').onsubmit = e => {
      e.preventDefault(); if (!elegido) return;
      const g = rol === 'sup' ? SUPERVISORAS[elegido].clave : rol === 'rep' ? CLAVES_REPOSITOR[elegido] : CLAVE_GENERAL;
      if (g && coincide($('ptIn').value, g)){ guardarSesion(rol, elegido); entrar(); }
      else { $('ptErr').hidden = false; const f = $('ptClave'); f.classList.remove('tiembla'); void f.offsetWidth; f.classList.add('tiembla'); }
    };
    if ($('ptSeguir')) $('ptSeguir').onclick = entrar;
    if ($('ptOtro')) $('ptOtro').onclick = () => { $('ptOtro').hidden = true; opc.hidden = false; roles(); };
    roles(); if (s) opc.hidden = true;
    instalarBoton();
  }
  function entrar(){
    S = sesion(); if (!S) return;
    const po = $('portada'); if (po){ po.classList.add('fuera'); setTimeout(() => po.remove(), 420); } document.body.classList.remove('fx-bloq'); window.scrollTo(0, 0);
    ui.dia = deIso(HOY).getDay() === 0 ? masDias(HOY, 1) : HOY; ui.sem = lunesDe(ULT || HOY); ui.mes = (ULT || HOY).slice(0, 7);
    pintar();
  }
  function salir(){ try { localStorage.removeItem(SES_K); } catch(e){} location.reload(); }

  // Instalar (Android: ventanita de Chrome; iPhone: pasos de Safari)
  let aviso = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; const b = $('ptInst'); if (b) b.hidden = false; });
  const instalada = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const esIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  function instalarBoton(){
    const b = $('ptInst'); if (!b || instalada()) return;
    if (esIOS || /Android/i.test(navigator.userAgent) || aviso) b.hidden = false;
    b.onclick = async () => {
      if (aviso){ const a = aviso; aviso = null; try { a.prompt(); const r = await a.userChoice; if (r.outcome === 'accepted') return; } catch(e){} }
      hoja('Instalá la app', esIOS
        ? ['Tocá <b>Compartir</b> (el cuadrado con la flecha) en Safari.', 'Elegí <b>«Agregar a inicio»</b>.', 'Tocá <b>«Agregar»</b>. ¡Listo!']
        : ['Tocá el menú <b>⋮</b> de Chrome (arriba a la derecha).', 'Elegí <b>«Instalar app»</b> o «Agregar a pantalla principal».', 'Confirmá con <b>«Instalar»</b>. ¡Listo!']);
    };
  }
  function hoja(tit, pasos){
    const h = document.createElement('div'); h.className = 'hj';
    h.innerHTML = `<div class="hj-in"><b class="hj-t">${tit}</b><ol>${pasos.map((p, i) => `<li><span>${i + 1}</span><p>${p}</p></li>`).join('')}</ol><button type="button">Entendido</button></div>`;
    document.body.appendChild(h); requestAnimationFrame(() => h.classList.add('in'));
    const cerrar = () => { h.classList.remove('in'); setTimeout(() => h.remove(), 250); };
    h.querySelector('button').onclick = cerrar; h.onclick = e => { if (e.target === h) cerrar(); };
  }

  // ------------------------------------------------------------------
  //  App: encabezado + pestañas
  // ------------------------------------------------------------------
  const XLS_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 13l4 5M13 13l-4 5"/></svg>';
  function pintar(){
    let app = $('app');
    if (!app){
      app = document.createElement('div'); app.id = 'app'; document.body.appendChild(app);
      app.innerHTML = `<header class="top" id="cab"></header><main id="main"></main>
        <nav class="tabbar" id="tabs" aria-label="Secciones">${[['hoy', 'Ruta', ICO.hoy], ['cump', 'Cumplimiento', ICO.cump], ['mapa', 'Mapa', ICO.mapa]].map(([k, t, i]) => `<button type="button" class="tabbar-btn" data-tab="${k}">${i.replace('<svg ', '<svg width="22" height="22" ')}<span>${t}</span></button>`).join('')}</nav>`;
      $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; window.scrollTo(0, 0); pintar(); });
    }
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
    const n = nombreSesion(S), d = deIso(HOY);
    const puedeXls = S.rol === 'sup' || S.rol === 'gen';
    $('cab').innerHTML = `<div class="brand-top"><div class="logo-chip"><img src="imagenes/logo-trentino.png" alt="Trentino S.A." /></div>
        <div class="top-actions"><button type="button" class="cambiar-btn" id="cabSalir">Salir</button><div class="today-badge">${DIA_L[d.getDay()].replace(/^./, c => c.toUpperCase())}, ${d.getDate()} ${MES[d.getMonth()].slice(0, 3)}.</div></div></div>
      <div class="title-row"><h1>Hola, ${esc(String(n).split(' ')[0])}${S.rol === 'gen' ? '' : ` <span>${esc(S.id)}</span>`}</h1>
        <p class="credit">${S.rol === 'sup' ? 'Supervisora · ' + esc(SUPERVISORAS[S.id].zona) + ' · ' + visibles().length + ' repositores' : S.rol === 'rep' ? 'Repositor · Canal Mayorista TM2' : 'Canal Mayorista TM2 · las dos supervisoras'}</p></div>
      ${puedeXls && window.Ficha && Ficha.excelEquipo ? `<button type="button" class="top-xls" id="cabXls">${XLS_I}<span><b>Descargar sugerido de ingreso</b><small>Excel con el sugerido de cada cliente de ${S.rol === 'sup' ? 'tu equipo' : 'todo el canal'}</small></span></button>` : ''}`;
    $('cabSalir').onclick = () => { if (confirmarSalir()) salir(); };
    if ($('cabXls')) $('cabXls').onclick = () => { if (!Ficha.excelEquipo(visibles(), S.rol === 'sup' ? SUPERVISORAS[S.id].nombre : 'TM2')) alert('Falta subir el Excel de Marcas Foco o el de ventas.'); };
    const main = $('main');
    main.className = 'vista-' + ui.tab;
    if (ui.tab === 'hoy') vistaHoy(main); else if (ui.tab === 'cump') vistaCump(main); else vistaMapa(main);
  }
  function confirmarSalir(){ return window.confirm('¿Cerrar sesión en este celular?'); }

  // ------------------------------------------------------------------
  //  Ruta del día
  // ------------------------------------------------------------------
  function anillo(p, tam = 46){
    const r = tam / 2 - 4, c = 2 * Math.PI * r, v = p == null ? 0 : Math.max(0, Math.min(100, p));
    return `<svg class="anillo ${tono(p)}" width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}"><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="a-f"/><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="a-v" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${p == null ? '–' : p + '%'}</text></svg>`;
  }
  // resumen de un día para el selector de fechas: "3/3" con color, o "—" si todavía no hay marcaciones
  function resDia(reps, f){
    let prog = 0, hechas = 0;
    reps.forEach(p => programados(p, f).forEach(c => { prog++; if (estado(p, c, f).ok) hechas++; }));
    if (!prog) return {t: 'libre', txt: 'Libre'};
    if (!(ULT && f <= ULT)) return {t: 'pend', txt: prog + (prog === 1 ? ' visita' : ' visitas')};
    return {t: tono(Math.round(hechas / prog * 100)), txt: hechas + '/' + prog};
  }
  function vistaHoy(main){
    const reps = visibles(), sem = lunesDe(ui.dia);
    const dias = [0, 1, 2, 3, 4, 5].map(i => masDias(sem, i));
    let prog = 0, hechas = 0;
    reps.forEach(p => programados(p, ui.dia).forEach(c => { prog++; if (estado(p, c, ui.dia).ok) hechas++; }));
    const cargado = ULT && ui.dia <= ULT, pct = cargado && prog ? Math.round(hechas / prog * 100) : null;
    const yo = S.rol === 'rep';
    main.innerHTML = `
      <section class="dias">
        <div class="dias-cab">
          <button type="button" class="dias-fl" data-sem="-7" aria-label="Semana anterior">${ICO.chev}</button>
          <div><small>Elegí el día de la ruta</small><b>Semana del ${deIso(sem).getDate()}/${deIso(sem).getMonth() + 1} al ${deIso(masDias(sem, 5)).getDate()}/${deIso(masDias(sem, 5)).getMonth() + 1}</b></div>
          <button type="button" class="dias-fl der" data-sem="7" aria-label="Semana siguiente">${ICO.chev}</button>
        </div>
        <div class="dias-fila">${dias.map(f => { const d = deIso(f), r = resDia(reps, f); return `<button type="button" data-dia="${f}" class="dia ${f === ui.dia ? 'on' : ''} ${r.t}">${f === HOY ? '<span class="dia-hoy">Hoy</span>' : ''}<small>${DIA_C[d.getDay()]}</small><b>${d.getDate()}</b><em>${r.txt}</em></button>`; }).join('')}</div>
        <p class="dias-ley"><span><i class="bien"></i>Cumplió</span><span><i class="medio"></i>Regular</span><span><i class="mal"></i>Faltaron visitas</span><span><i class="pend"></i>Sin marcaciones aún</span></p>
      </section>
      <section class="res ${cargado ? tono(pct) : 'pend'}">
        <div class="res-tx"><small>${ui.dia === HOY ? 'Hoy · ' + largo(ui.dia) : ui.dia === masDias(HOY, -1) ? 'Ayer · ' + largo(ui.dia) : 'Ruta del ' + largo(ui.dia)}</small>
          <b>${prog ? (cargado ? `${hechas} de ${prog} visitas marcadas` : `${prog} ${prog === 1 ? 'visita programada' : 'visitas programadas'}`) : 'Sin ruta este día'}</b>
          <span>${cargado ? (pct >= 90 ? '¡Excelente cumplimiento!' : pct >= 70 ? 'Buen día, se puede mejorar.' : 'Hubo visitas sin marcar.') : ULT ? `Las marcaciones llegan hasta el ${corto(ULT)}.` : 'Todavía no se subieron marcaciones.'}</span></div>
        ${cargado ? anillo(pct, 64) : `<span class="res-ic">${ICO.reloj}</span>`}
      </section>
      ${!cargado && ULT && ui.dia > ULT ? `<button type="button" class="ir-ult" data-dia="${ULT}">Ver el último día con marcaciones · ${corto(ULT)} ${ICO.chev}</button>` : ''}
      <div class="reps">${reps.map(p => tarjetaRep(p, yo)).join('') || '<p class="vacio">No hay repositores para mostrar.</p>'}</div>`;
    main.querySelectorAll('[data-dia]').forEach(b => b.onclick = () => { ui.dia = b.dataset.dia; pintar(); });
    main.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { ui.dia = masDias(ui.dia, +b.dataset.sem); pintar(); });
    main.querySelectorAll('[data-ficha]').forEach(b => b.onclick = () => { const [vc, i] = b.dataset.ficha.split('|'); const p = REP.get(vc); if (window.Ficha) Ficha.abrir(p, p.cl[+i], {sup: S.rol !== 'rep'}); });
    main.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { const k = b.dataset.rep; ui.abiertos.has(k) ? ui.abiertos.delete(k) : ui.abiertos.add(k); b.closest('.rep').classList.toggle('abierto'); });
  }
  function tarjetaRep(p, yo){
    const pr = programados(p, ui.dia), cargado = ULT && ui.dia <= ULT;
    const hechas = pr.filter(c => estado(p, c, ui.dia).ok).length, pct = cargado && pr.length ? Math.round(hechas / pr.length * 100) : null;
    const dm = p.dias.get(ui.dia) || new Map();
    const extra = [...dm.values()].filter(v => !v.c || !v.c.dias.has(deIso(ui.dia).getDay()));
    const abierto = yo || ui.abiertos.has(p.vc);
    const filas = pr.map(c => {
      const e = estado(p, c, ui.dia);
      const st = e.ok ? `<span class="st ok">${ICO.ok}${hora(e.v.e)}${e.v.s != null ? ' → ' + hora(e.v.s) : ''}</span>` : e.pend ? `<span class="st pend">${ICO.reloj}Pendiente</span>` : `<span class="st no">${ICO.x}Sin marcación</span>`;
      const dur = e.ok && e.v.e != null && e.v.s != null && e.v.s > e.v.e ? `<small class="dur">${hm(e.v.s - e.v.e)} en el local</small>` : '';
      const ir = c.gps ? `<a class="ir" href="https://www.google.com/maps/dir/?api=1&destination=${c.gps[0]},${c.gps[1]}" target="_blank" rel="noopener" aria-label="Cómo llegar">${ICO.ir}</a>` : '';
      return `<li class="${e.ok ? 'ok' : e.pend ? 'pend' : 'no'}"><button type="button" class="cl-tx" data-ficha="${p.vc}|${p.cl.indexOf(c)}"><b>${esc(c.nombre)}</b><small>${esc(c.ciudad)}</small>${dur}<em class="cl-fi">★ Ficha del cliente</em></button>${st}${ir}</li>`;
    }).join('');
    const ext = extra.map(v => `<li class="fuera"><div class="cl-tx"><b>${esc(v.nombre)}</b><small>Fuera de ruta</small></div><span class="st ok">${ICO.ok}${hora(v.e)}${v.s != null ? ' → ' + hora(v.s) : ''}</span></li>`).join('');
    const quien = [...new Set([...dm.values()].flatMap(v => [...v.quien]))].filter(q => q && q !== p.nombre);
    return `<article class="rep ${abierto ? 'abierto' : ''}" style="--c:${p.color}">
      <button type="button" class="rep-cab" ${yo ? '' : `data-rep="${p.vc}"`}>
        <span class="av">${esc(iniciales(p.nombre))}</span>
        <span class="rep-tx"><b>${esc(p.nombre)}</b><small>${p.vc}${p.zona ? ' · ' + esc(p.zona) : ''}</small></span>
        ${pr.length ? (cargado ? anillo(pct, 44) : `<span class="rep-n">${pr.length}<small>${pr.length === 1 ? 'local' : 'locales'}</small></span>`) : '<span class="rep-libre">Libre</span>'}
        ${yo ? '' : `<span class="rep-chev">${ICO.chev}</span>`}
      </button>
      <div class="rep-det"><ul>${filas || '<li class="vacio">Sin locales programados este día.</li>'}${ext}</ul>${quien.length ? `<p class="rep-quien">Marcó: ${esc(quien.join(', '))}</p>` : ''}</div>
    </article>`;
  }

  // ------------------------------------------------------------------
  //  Cumplimiento (semana / mes)
  // ------------------------------------------------------------------
  function fechasDe(modo, clave){
    if (!ULT) return [];
    let a, b;
    if (modo === 'semana'){ a = clave; b = masDias(clave, 5); }
    else { a = clave + '-01'; const d = deIso(a); d.setMonth(d.getMonth() + 1); d.setDate(0); b = iso(d); }
    if (b > ULT) b = ULT; if (a < PRIM) a = PRIM;
    const out = []; for (let f = a; f <= b; f = masDias(f, 1)) if (deIso(f).getDay() !== 0) out.push(f);
    return out;
  }
  function vistaCump(main){
    const reps = visibles();
    const sems = []; if (ULT) for (let l = lunesDe(ULT); l >= lunesDe(PRIM); l = masDias(l, -7)) sems.push(l);
    const meses = [...new Set((D.marcas || []).map(m => m.f.slice(0, 7)))].sort().reverse();
    if (!sems.includes(ui.sem)) ui.sem = sems[0] || ''; if (!meses.includes(ui.mes)) ui.mes = meses[0] || '';
    const fechas = fechasDe(ui.modo, ui.modo === 'semana' ? ui.sem : ui.mes);
    const rs = reps.map(p => ({p, r: resumen(p, fechas)})).filter(x => x.r.prog || x.r.jornadas);
    const tot = rs.reduce((a, x) => ({prog: a.prog + x.r.prog, hechas: a.hechas + x.r.hechas, tarde: a.tarde + x.r.tarde, jor: a.jor + x.r.jornadas, min: a.min + (x.r.horasDia || 0) * x.r.jornadas}), {prog: 0, hechas: 0, tarde: 0, jor: 0, min: 0});
    const pct = tot.prog ? Math.round(tot.hechas / tot.prog * 100) : null;
    const rango = fechas.length ? (fechas.length === 1 ? largo(fechas[0]) : `del ${corto(fechas[0])} al ${corto(fechas[fechas.length - 1])}`) : '';
    const yo = S.rol === 'rep';
    rs.sort((a, b) => (b.r.pct ?? -1) - (a.r.pct ?? -1));
    // por supervisora (vista general)
    const porSup = S.rol === 'gen' ? Object.keys(SUPERVISORAS).map(k => { const xs = rs.filter(x => x.p.sup === k), pr = xs.reduce((a, x) => a + x.r.prog, 0), he = xs.reduce((a, x) => a + x.r.hechas, 0); return {k, pct: pr ? Math.round(he / pr * 100) : null, n: xs.length}; }) : [];
    main.innerHTML = `
      <div class="seg"><button type="button" data-modo="semana" class="${ui.modo === 'semana' ? 'on' : ''}">Semana</button><button type="button" data-modo="mes" class="${ui.modo === 'mes' ? 'on' : ''}">Mes</button></div>
      <div class="chips">${ui.modo === 'semana'
        ? sems.slice(0, 8).map(l => `<button type="button" data-semc="${l}" class="${l === ui.sem ? 'on' : ''}">${l === lunesDe(HOY) ? 'Esta semana' : l === masDias(lunesDe(HOY), -7) ? 'Semana pasada' : 'Sem. ' + corto(l).slice(4)}</button>`).join('')
        : meses.map(m => `<button type="button" data-mes="${m}" class="${m === ui.mes ? 'on' : ''}">${mesNom(m)}</button>`).join('')}</div>
      ${!fechas.length ? '<p class="vacio">Todavía no hay marcaciones para este período.</p>' : `
      <section class="kpi ${tono(pct)}">
        <div class="kpi-big">${anillo(pct, 112)}<div><small>${yo ? 'Tu cumplimiento' : 'Cumplimiento del equipo'}</small><b>${tot.hechas} <span>de ${tot.prog} visitas</span></b><em>${esc(rango)}</em></div></div>
        <div class="kpi-mini">
          <div><b>${tot.jor ? hm(tot.min / tot.jor) : '—'}</b><small>promedio por jornada</small></div>
          <div><b>${tot.jor}</b><small>jornadas trabajadas</small></div>
          <div class="${tot.tarde ? 'alerta' : ''}"><b>${tot.tarde}</b><small>llegadas después de las ${HORA_ENTRADA}</small></div>
        </div>
      </section>
      ${porSup.length ? `<div class="sups">${porSup.map(x => `<div class="sup"><b>${esc(SUPERVISORAS[x.k].nombre)}</b><small>${x.k} · ${x.n} repositores</small>${anillo(x.pct, 52)}</div>`).join('')}</div>` : ''}
      <h3 class="sub">${yo ? 'Tus días' : 'Ranking del equipo'}</h3>
      ${yo ? calendario(rs[0] && rs[0].p, fechas) : `<ol class="rank">${rs.map((x, i) => `<li style="--c:${x.p.color}" data-ver="${x.p.vc}">
          <span class="rk-n">${i + 1}</span><span class="av">${esc(iniciales(x.p.nombre))}</span>
          <span class="rk-tx"><b>${esc(x.p.nombre)}</b><small>${x.r.hechas}/${x.r.prog} visitas · ${x.r.horasDia != null ? hm(x.r.horasDia) + ' por día' : 'sin jornadas'}${x.r.entrada != null ? ' · entra ' + hora(x.r.entrada) : ''}</small>
          <i class="bar"><i class="${tono(x.r.pct)}" style="width:${x.r.pct || 0}%"></i></i></span>
          <span class="rk-p ${tono(x.r.pct)}">${x.r.pct == null ? '—' : x.r.pct + '%'}</span></li>`).join('')}</ol>`}`}`;
    main.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { ui.modo = b.dataset.modo; pintar(); });
    main.querySelectorAll('[data-semc]').forEach(b => b.onclick = () => { ui.sem = b.dataset.semc; pintar(); });
    main.querySelectorAll('[data-mes]').forEach(b => b.onclick = () => { ui.mes = b.dataset.mes; pintar(); });
    main.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => detalleRep(REP.get(b.dataset.ver), fechas, rango));
  }
  // Calendario de un repositor: cada día con su resultado
  function calendario(p, fechas){
    if (!p) return '<p class="vacio">Sin datos.</p>';
    return `<div class="cal">${fechas.map(f => {
      const pr = programados(p, f), dm = p.dias.get(f) || new Map(), h = pr.filter(c => dm.has(c.sub)).length;
      let e = null, s = null; dm.forEach(v => { if (v.e != null && (e == null || v.e < e)) e = v.e; if (v.s != null && (s == null || v.s > s)) s = v.s; });
      const t = pr.length ? (h === pr.length ? 'bien' : h ? 'medio' : 'mal') : (dm.size ? 'bien' : 'gris');
      return `<div class="cal-d ${t}"><small>${DIA_C[deIso(f).getDay()]}</small><b>${deIso(f).getDate()}</b><span>${pr.length ? h + '/' + pr.length : dm.size ? 'extra' : 'libre'}</span>${e != null ? `<em>${hora(e)}${s != null ? '–' + hora(s) : ''}</em>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function detalleRep(p, fechas, rango){
    const r = resumen(p, fechas);
    const h = document.createElement('div'); h.className = 'hj det';
    h.innerHTML = `<div class="hj-in" style="--c:${p.color}"><div class="det-cab"><span class="av">${esc(iniciales(p.nombre))}</span><div><b>${esc(p.nombre)}</b><small>${p.vc}${p.zona ? ' · ' + esc(p.zona) : ''} · ${esc(rango)}</small></div>${anillo(r.pct, 56)}</div>
      <div class="det-k"><div><b>${r.hechas}/${r.prog}</b><small>visitas</small></div><div><b>${hm(r.horasDia)}</b><small>por jornada</small></div><div><b>${hora(r.entrada)}</b><small>entrada promedio</small></div><div class="${r.tarde ? 'alerta' : ''}"><b>${r.tarde}</b><small>llegadas tarde</small></div></div>
      ${calendario(p, fechas)}<button type="button">Cerrar</button></div>`;
    document.body.appendChild(h); requestAnimationFrame(() => h.classList.add('in'));
    const cerrar = () => { h.classList.remove('in'); setTimeout(() => h.remove(), 250); };
    h.querySelector('button').onclick = cerrar; h.onclick = e => { if (e.target === h) cerrar(); };
  }

  // ------------------------------------------------------------------
  //  Mapa de locales
  // ------------------------------------------------------------------
  let mapa = null;
  function cargarLeaflet(){
    if (window.L) return Promise.resolve();
    return new Promise((ok, mal) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
    });
  }
  function vistaMapa(main){
    const reps = visibles();
    main.innerHTML = `<div class="chips">${['todos', 1, 2, 3, 4, 5, 6].map(d => `<button type="button" data-md="${d}" class="${String(ui.mapaDia) === String(d) ? 'on' : ''}">${d === 'todos' ? 'Todos' : DIA_C[d]}</button>`).join('')}</div>
      <div class="mapa-caja"><div id="mapa"></div></div>
      <div class="ley">${reps.map(p => `<span style="--c:${p.color}"><i></i>${esc(p.nombre.split(' ')[0])}</span>`).join('')}</div>`;
    main.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { ui.mapaDia = b.dataset.md; pintar(); });
    cargarLeaflet().then(() => {
      if (mapa){ mapa.remove(); mapa = null; }
      mapa = L.map('mapa', {zoomControl: false, attributionControl: true}).setView([-25.34, -57.5], 11);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {maxZoom: 19, attribution: 'Mapa © Esri'}).addTo(mapa);
      L.control.zoom({position: 'bottomright'}).addTo(mapa);
      const pts = [];
      reps.forEach(p => p.cl.forEach(c => {
        if (!c.gps || (ui.mapaDia !== 'todos' && !c.dias.has(+ui.mapaDia))) return;
        const ic = L.divIcon({className: 'pin', html: `<span style="--c:${p.color}"><b>${esc(iniciales(p.nombre))}</b></span>`, iconSize: [30, 36], iconAnchor: [15, 34]});
        L.marker(c.gps, {icon: ic}).addTo(mapa).bindPopup(`<b>${esc(c.nombre)}</b><br>${esc(c.ciudad)}<br><span style="color:${p.color}">${esc(p.nombre)}</span> · ${[...c.dias].sort().map(d => DIA_C[d]).join(' ')}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${c.gps[0]},${c.gps[1]}" target="_blank" rel="noopener">Cómo llegar ›</a>`);
        pts.push(c.gps);
      }));
      if (pts.length) mapa.fitBounds(pts, {padding: [36, 36], maxZoom: 14});
    }).catch(() => { $('mapa').innerHTML = '<p class="vacio">No se pudo cargar el mapa (revisá la conexión).</p>'; });
  }

  // ------------------------------------------------------------------
  //  Arranque
  // ------------------------------------------------------------------
  async function iniciar(){
    const carga = $('carga');
    try {
      const datos = await Datos.cargar(p => { const b = $('cargaBar'); if (b) b.style.width = Math.round(10 + p * 85) + '%'; });
      armar(datos); if (window.Ficha) Ficha.iniciar(datos);
    } catch (e){
      console.error(e);
      carga.innerHTML = `<div class="carga-err"><b>No se pudieron cargar los datos</b><small>${esc(e.message)}</small><button type="button" onclick="location.reload()">Reintentar</button></div>`;
      return;
    }
    carga.classList.add('fuera'); setTimeout(() => carga.remove(), 400);
    portada();
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('DOMContentLoaded', iniciar);
})();
