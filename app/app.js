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
  function portada(){
    const s = sesion();
    const box = document.createElement('div'); box.id = 'portada'; box.className = 'pt';
    const tel = String(SOPORTE.telefono).replace(/\D/g, '').replace(/^0/, '595');
    box.innerHTML = `
      <div class="pt-cielo">
        <div class="pt-sol"></div><div class="pt-estantes" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
        <div class="pt-top"><img src="imagenes/logo-trentino.png" alt="Trentino" class="pt-logo"><a class="pt-sop" href="https://wa.me/${tel}?text=${encodeURIComponent('Hola ' + SOPORTE.nombre + ', tengo una duda con la app de Ruteo Mayorista TM2')}" target="_blank" rel="noopener">${ICO.wa}<span>Soporte</span></a></div>
        <div class="pt-tit"><span class="pt-canal">Canal Mayorista · TM2</span><h1>Ruteo<br><em>Mayorista</em></h1><p>${saludo()}${s ? ', ' + esc(String(nombreSesion(s)).split(' ')[0]) : ''} · ${largo(HOY)}</p></div>
      </div>
      <div class="pt-hoja">
        ${s ? `<button type="button" class="pt-seguir" id="ptSeguir"><span class="av" style="--c:#0F766E">${esc(iniciales(nombreSesion(s)))}</span><span class="pt-sg"><small>Continuar como</small><b>${esc(nombreSesion(s))}</b><em>${s.rol === 'sup' ? 'Supervisora · ' + s.id : s.rol === 'rep' ? 'Repositor · ' + s.id : 'Las dos supervisoras'}</em></span><span class="pt-ir">${ICO.chev}</span></button>
          <button type="button" class="pt-otro" id="ptOtro">¿No sos vos? <b>Entrar con otro usuario</b></button>` : ''}
        <div class="pt-entrar" id="ptEntrar" ${s ? 'hidden' : ''}>
          <p class="pt-q">¿Cómo entrás?</p>
          <div class="pt-roles" role="tablist">
            <button type="button" data-rol="sup" class="on">Supervisora</button><button type="button" data-rol="rep">Repositor</button><button type="button" data-rol="gen">General</button>
          </div>
          <div class="pt-quien" id="ptQuien"></div>
          <form class="pt-clave" id="ptClave" hidden autocomplete="off">
            <label for="ptIn" id="ptLbl">Contraseña</label>
            <div class="pt-fila"><input id="ptIn" type="password" inputmode="text" autocomplete="current-password" placeholder="••••"><button type="submit">Entrar</button></div>
            <p class="pt-err" id="ptErr" hidden>Contraseña incorrecta. Probá de nuevo.</p>
          </form>
        </div>
        <button type="button" class="pt-inst" id="ptInst" hidden>${ICO.inst}<span><b>Instalar la app</b><small>Queda en tu pantalla de inicio</small></span></button>
        <p class="pt-pie">Trentino S.A. · Canal Mayorista</p>
      </div>`;
    document.body.appendChild(box);
    let rol = 'sup', elegido = null;
    const pintarQuien = () => {
      $('ptClave').hidden = true; elegido = null;
      if (rol === 'gen'){ elegido = 'GENERAL'; $('ptQuien').innerHTML = '<p class="pt-nota">Ves a las dos supervisoras y sus equipos.</p>'; mostrarClave('Contraseña general'); return; }
      const lista = rol === 'sup' ? Object.entries(SUPERVISORAS).map(([k, v]) => ({k, n: v.nombre, s: v.zona})) : REPS.map(p => ({k: p.vc, n: p.nombre, s: p.vc + (p.zona ? ' · ' + p.zona : ''), c: p.color}));
      $('ptQuien').innerHTML = `<div class="pt-lista ${rol}">${lista.map(x => `<button type="button" data-k="${x.k}"><span class="av" style="--c:${x.c || '#0F766E'}">${esc(iniciales(x.n))}</span><span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span></button>`).join('')}</div>`;
      $('ptQuien').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        $('ptQuien').querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b));
        elegido = b.dataset.k; mostrarClave('Contraseña de ' + b.querySelector('b').textContent.split(' ')[0]);
      });
    };
    const mostrarClave = lbl => { $('ptLbl').textContent = lbl; $('ptErr').hidden = true; $('ptClave').hidden = false; $('ptIn').value = ''; setTimeout(() => { $('ptIn').focus(); $('ptClave').scrollIntoView({block: 'nearest', behavior: 'smooth'}); }, 80); };
    box.querySelectorAll('[data-rol]').forEach(b => b.onclick = () => { rol = b.dataset.rol; box.querySelectorAll('[data-rol]').forEach(x => x.classList.toggle('on', x === b)); pintarQuien(); });
    $('ptClave').onsubmit = e => {
      e.preventDefault(); if (!elegido) return;
      const g = rol === 'sup' ? SUPERVISORAS[elegido].clave : rol === 'rep' ? CLAVES_REPOSITOR[elegido] : CLAVE_GENERAL;
      if (g && coincide($('ptIn').value, g)){ guardarSesion(rol === 'gen' ? 'gen' : rol, elegido); entrar(); }
      else { $('ptErr').hidden = false; const f = $('ptClave'); f.classList.remove('tiembla'); void f.offsetWidth; f.classList.add('tiembla'); }
    };
    if ($('ptSeguir')) $('ptSeguir').onclick = entrar;
    if ($('ptOtro')) $('ptOtro').onclick = () => { $('ptOtro').hidden = true; $('ptEntrar').hidden = false; pintarQuien(); };
    if (!s) pintarQuien();
    instalarBoton();
  }
  function entrar(){
    S = sesion(); if (!S) return;
    const po = $('portada'); if (po){ po.classList.add('sale'); setTimeout(() => po.remove(), 380); }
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
  function pintar(){
    let app = $('app');
    if (!app){
      app = document.createElement('div'); app.id = 'app'; document.body.appendChild(app);
      app.innerHTML = `<header class="cab" id="cab"></header><main id="main"></main>
        <nav class="tabs" id="tabs">${[['hoy', 'Ruta', ICO.hoy], ['cump', 'Cumplimiento', ICO.cump], ['mapa', 'Mapa', ICO.mapa]].map(([k, t, i]) => `<button type="button" data-tab="${k}">${i}<span>${t}</span></button>`).join('')}</nav>`;
      $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; window.scrollTo(0, 0); pintar(); });
    }
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
    const n = nombreSesion(S);
    $('cab').innerHTML = `<div class="cab-in"><div><small>${S.rol === 'sup' ? 'Supervisora ' + S.id + ' · ' + esc(SUPERVISORAS[S.id].zona) : S.rol === 'rep' ? 'Repositor · ' + S.id : 'Canal Mayorista · TM2'}</small><h2>${saludo()}, ${esc(String(n).split(' ')[0])}</h2></div>
      <button type="button" class="cab-av" id="cabAv" aria-label="Salir"><span class="av" style="--c:${S.rol === 'rep' ? (REP.get(S.id) || {}).color : '#0F766E'}">${esc(iniciales(n))}</span></button></div>`;
    $('cabAv').onclick = () => { if (confirmarSalir()) salir(); };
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
  function vistaHoy(main){
    const reps = visibles(), sem = lunesDe(ui.dia);
    const dias = [0, 1, 2, 3, 4, 5].map(i => masDias(sem, i));
    let prog = 0, hechas = 0;
    reps.forEach(p => programados(p, ui.dia).forEach(c => { prog++; if (estado(p, c, ui.dia).ok) hechas++; }));
    const cargado = ULT && ui.dia <= ULT, pct = cargado && prog ? Math.round(hechas / prog * 100) : null;
    const yo = S.rol === 'rep';
    main.innerHTML = `
      <div class="sem">
        <button type="button" class="sem-fl" data-sem="-7" aria-label="Semana anterior">${ICO.chev}</button>
        <div class="sem-dias">${dias.map(f => { const d = deIso(f); return `<button type="button" data-dia="${f}" class="${f === ui.dia ? 'on' : ''} ${f === HOY ? 'hoy' : ''} ${ULT && f <= ULT ? 'carg' : ''}"><small>${DIA_C[d.getDay()]}</small><b>${d.getDate()}</b><i></i></button>`; }).join('')}</div>
        <button type="button" class="sem-fl der" data-sem="7" aria-label="Semana siguiente">${ICO.chev}</button>
      </div>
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
      return `<li class="${e.ok ? 'ok' : e.pend ? 'pend' : 'no'}"><div class="cl-tx"><b>${esc(c.nombre)}</b><small>${esc(c.ciudad)}</small>${dur}</div>${st}${ir}</li>`;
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
      armar(datos);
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
