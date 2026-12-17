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
  const hm = m => m == null ? '—' : m < 60 ? Math.round(m) + ' min' : Math.floor(m / 60) + ' h ' + p2(Math.round(m % 60));
  const hora = m => m == null ? '—' : p2(Math.floor(m / 60)) + ':' + p2(Math.round(m % 60));
  const huella = s => { let h = 5381; for (const ch of String(s)) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return 'k' + (h >>> 0).toString(36); };
  const coincide = (txt, guardada) => { const g = String(guardada || ''); return g.startsWith('h:') ? huella(String(txt).trim()) === g.slice(2) : String(txt).trim() === g; };
  const VACANTES_SET = new Set((typeof VACANTES !== 'undefined' ? VACANTES : []).map(String));
  const esVacante = p => !!p && (VACANTES_SET.has(p.vc) || /vacante/i.test(p.nombre || ''));
  const REPN = typeof REPOSITORES !== 'undefined' ? REPOSITORES : {};   // nombres por cartera (vendedores.js)
  if (typeof SUP_NOMBRES !== 'undefined') Object.keys(SUP_NOMBRES).forEach(k => { if (SUPERVISORAS[k]) SUPERVISORAS[k].nombre = SUP_NOMBRES[k]; });   // nombres de supervisoras (vendedores.js)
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
      if (s.rol === 'rep' && s.h === 'VAC') return s;
      const g = s.rol === 'sup' ? (SUPERVISORAS[s.id] || {}).clave : s.rol === 'rep' ? CLAVES_REPOSITOR[s.id] : CLAVE_GENERAL;
      return g && s.h === huella(g) ? s : null;   // si cambió la contraseña, vuelve a pedirla
    } catch(e){ return null; }
  }
  function guardarSesion(rol, id){
    if (rol === 'rep' && esVacante(REP.get(id))){ try { localStorage.setItem(SES_K, JSON.stringify({rol, id, h: 'VAC'})); } catch(e){} return; }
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
      if (!c){
        c = {sub: r.sub, nombre: titulo(r.nombre), ciudad: titulo(r.ciudad), k: r.k, dias: new Set(), gps: null, cod: '', pm: '', lp: ''}; p.cl.push(c);
        const mc = datos.clientes && r.k.map(k => datos.clientes.get(k)).find(Boolean);   // código, PM y listado del maestro de clientes
        if (mc){ c.cod = mc.cod; c.pm = mc.pm; c.lp = mc.lp; }
      }
      if (r.dia >= 0) c.dias.add(r.dia);
      if (!c.gps) for (const k of r.k){ if (datos.gps.has(k)){ c.gps = datos.gps.get(k); break; } }
    });
    // repositores que marcan pero no están en el ruteo
    datos.marcas.forEach(m => { if (!REP.has(m.vc)) REP.set(m.vc, {vc: m.vc, nombre: titulo(m.quien), zona: '', sup: supDe.get(m.vc) || m.spv, cl: [], dias: new Map(), color: ''}); });
    // nombres definidos a mano en vendedores.js (y carteras listadas aunque no tengan datos aún)
    Object.keys(REPN).forEach(vc => {
      if (!REP.has(vc)) REP.set(vc, {vc, nombre: '', zona: '', sup: supDe.get(vc) || '', cl: [], dias: new Map(), color: ''});
      const p = REP.get(vc); p.nombre = titulo(REPN[vc]); if (!p.sup) p.sup = supDe.get(vc) || '';
    });
    REPS = [...REP.values()].sort((a, b) => a.sup === b.sup ? a.vc.localeCompare(b.vc) : a.sup.localeCompare(b.sup));
    REPS.forEach(p => { if (esVacante(p)) p.nombre = 'Cartera vacante'; });   // nombre uniforme para las carteras sin repositor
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
    const nom = s && !(s.rol === 'rep' && s.h === 'VAC') ? String(nombreSesion(s)).split(' ')[0] : '';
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
    const persona = x => `<button type="button" class="po-btn${x.vac ? ' vac' : ''}" data-k="${x.k}"${x.vac ? ' data-vac="1"' : ''}><span class="po-av" style="--c:${x.vac ? '#8894A8' : (x.c || '#2E5BFF')}">${x.vac ? '—' : esc(iniciales(x.n))}</span><span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span></button>`;
    const elegirRol = r => {
      rol = r; elegido = null; $('ptClave').hidden = true;
      if (r === 'gen'){ elegido = 'GENERAL'; pedirClave('Contraseña de la vista general'); return; }
      const volver = `<button type="button" class="po-volver" id="ptVolver">${ICO_P.volver}Volver</button>`;
      if (r === 'sup') opc.innerHTML = volver + `<p class="po-grupo">Elegí tu nombre</p>` + Object.entries(SUPERVISORAS).map(([k, v]) => persona({k, n: v.nombre, s: k + ' · ' + v.zona, c: '#0EA371'})).join('');
      else opc.innerHTML = volver + Object.keys(SUPERVISORAS).concat(['']).map(sk => { const ps = REPS.filter(p => (p.sup || '') === sk); if (!ps.length) return ''; return `<p class="po-grupo">${sk ? 'Equipo de ' + esc(SUPERVISORAS[sk].nombre) : 'Otros'}</p>` + ps.map(p => persona({k: p.vc, n: p.nombre, s: p.vc + (p.zona ? ' · ' + p.zona : ''), c: p.color, vac: esVacante(p)})).join(''); }).join('');
      $('ptVolver').onclick = roles;
      opc.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        opc.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b));
        elegido = b.dataset.k;
        if (b.dataset.vac){ guardarSesion('rep', elegido); entrar(); return; }
        pedirClave('Contraseña de ' + b.querySelector('b').textContent.split(' ').slice(0, 2).join(' '));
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
        <nav class="tabbar" id="tabs" aria-label="Secciones">${[['hoy', 'Ruta', ICO.hoy], ['vis', 'Visitas', ICO.cump], ['mapa', 'Mapa', ICO.mapa]].map(([k, t, i]) => `<button type="button" class="tabbar-btn" data-tab="${k}">${i.replace('<svg ', '<svg width="22" height="22" ')}<span>${t}</span></button>`).join('')}</nav>`;
      $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; window.scrollTo(0, 0); pintar(); });
    }
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
    const n = nombreSesion(S), d = deIso(HOY);
    const puedeXls = S.rol === 'sup' || S.rol === 'gen';
    $('cab').innerHTML = `<div class="brand-top"><div class="logo-chip"><img src="imagenes/logo-trentino.png" alt="Trentino S.A." /></div>
        <div class="top-actions"><button type="button" class="cambiar-btn" id="cabSalir">Salir</button><div class="today-badge">${DIA_L[d.getDay()].replace(/^./, c => c.toUpperCase())}, ${d.getDate()} ${MES[d.getMonth()].slice(0, 3)}.</div></div></div>
      <div class="title-row"><h1>${(S.rol === 'rep' && esVacante(REP.get(S.id))) ? `Cartera vacante <span>${esc(S.id)}</span>` : `Hola, ${esc(String(n).split(' ')[0])}${S.rol === 'gen' ? '' : ` <span>${esc(S.id)}</span>`}`}</h1>
        <p class="credit">${(S.rol === 'rep' && esVacante(REP.get(S.id))) ? 'Sin repositor asignado · Canal Mayorista TM2' : S.rol === 'sup' ? 'Supervisora · ' + esc(SUPERVISORAS[S.id].zona) + ' · ' + visibles().length + ' repositores' : S.rol === 'rep' ? 'Repositor · Canal Mayorista TM2' : 'Canal Mayorista TM2 · las dos supervisoras'}</p></div>
      ${puedeXls && window.Ficha && Ficha.excelSugerido ? `<button type="button" class="top-xls" id="cabXls">${XLS_I}<span><b>Descargar sugerido Mayoristas</b><small>Marcas prioritarias y sugerido del canal Mayorista (Excel)</small></span></button>` : ''}`;
    $('cabSalir').onclick = () => { if (confirmarSalir()) salir(); };
    if ($('cabXls')) $('cabXls').onclick = () => Ficha.excelSugerido();
    const main = $('main');
    main.className = 'vista-' + ui.tab;
    if (ui.tab === 'hoy') vistaRuta(main); else if (ui.tab === 'vis') vistaVisitas(main); else vistaMapa(main);
  }
  function confirmarSalir(){ return window.confirm('¿Cerrar sesión en este celular?'); }

  // ------------------------------------------------------------------
  //  Ruta del día
  // ------------------------------------------------------------------
  function anillo(p, tam = 46){
    const r = tam / 2 - 4, c = 2 * Math.PI * r, v = p == null ? 0 : Math.max(0, Math.min(100, p));
    return `<svg class="anillo ${tono(p)}" width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}"><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="a-f"/><circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="a-v" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${p == null ? '–' : p + '%'}</text></svg>`;
  }
  // ==================================================================
  //  RUTA (como en TR1): día de la semana, buscador y tarjeta por repositor
  // ==================================================================
  const ICO_BUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const DIAS_RUTA = [1, 2, 3, 4, 5, 6];
  // fecha (de esta semana) que corresponde a un día de la semana
  const fechaDe = wd => masDias(lunesDe(deIso(HOY).getDay() === 0 ? masDias(HOY, 1) : HOY), wd - 1);
  const normq = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function vistaRuta(main){
    const reps = visibles(), yo = S.rol === 'rep';
    if (ui.rDia == null) ui.rDia = deIso(HOY).getDay() === 0 ? 1 : deIso(HOY).getDay();
    const TODOS = ui.rDia === 0;   // "Todos": la cartera completa de cada repositor, sin filtrar por día
    const f = TODOS ? HOY : fechaDe(ui.rDia), q = normq(ui.q);
    const cuenta = wd => reps.reduce((t, p) => t + p.cl.filter(c => wd === 0 || c.dias.has(wd)).length, 0);
    const lista = reps.map(p => ({p, cl: p.cl.filter(c => (TODOS || c.dias.has(ui.rDia)) && (!q || normq(c.nombre + ' ' + c.ciudad + ' ' + c.sub + ' ' + c.cod).includes(q)))}))
      .filter(x => x.cl.length || (!q && yo));
    const tot = lista.reduce((t, x) => t + x.cl.length, 0);
    const marcado = (p, c) => { const v = (p.dias.get(f) || new Map()).get(c.sub); return v || null; };
    main.innerHTML = `
      <div class="rt-bus"><span>${ICO_BUS}</span><input id="rtQ" type="search" placeholder="Cliente o ciudad" value="${esc(ui.q || '')}" autocomplete="off"></div>
      <div class="rt-pills">${[0].concat(DIAS_RUTA).map(wd => wd === 0 ? `<button type="button" data-wd="0" class="${TODOS ? 'on' : ''}">Todos<em>${cuenta(0)}</em></button>` : `<button type="button" data-wd="${wd}" class="${wd === ui.rDia ? 'on' : ''}">${fechaDe(wd) === HOY ? '<i></i>Hoy' : DIA_C[wd]}<em>${cuenta(wd)}</em></button>`).join('')}</div>
      <p class="rt-tot">${TODOS ? 'Todos los clientes' : fechaDe(ui.rDia) === HOY ? 'Hoy' : DIA_L[ui.rDia].replace(/^./, x => x.toUpperCase()) + ' ' + deIso(f).getDate()}: <b>${tot}</b> ${tot === 1 ? 'local' : 'locales'}${yo ? '' : ` en <b>${lista.length}</b> ${lista.length === 1 ? 'repositor' : 'repositores'}`}</p>
      ${yo || !window.Ficha || !Ficha.galeria ? '' : `<button type="button" class="rt-fotos" id="rtFotos"><span>📷</span><span><b>Fotos y stock del equipo</b><small>Góndolas, control de fecha de cada foto, stock en el PDV y PowerPoint</small></span><i>›</i></button>`}
      <div class="rt-lista">${lista.map((x, k) => {
        const p = x.p, ab = yo || !!q || ui.abiertos.has(p.vc);
        const hechos = x.cl.filter(c => marcado(p, c)).length;
        return `<article class="rt-card ${ab ? 'open' : ''}" style="--c:${p.color}; animation-delay:${Math.min(k, 12) * 25}ms">
          <button type="button" class="rt-head" ${yo ? '' : `data-rep="${p.vc}"`}>
            <span class="rt-av">${esc(iniciales(p.nombre))}</span>
            <span class="rt-info"><small>${p.vc}${S.rol === 'gen' && p.sup ? ' · ' + esc(SUPERVISORAS[p.sup] ? SUPERVISORAS[p.sup].nombre.split(' ')[0] : p.sup) : ''}</small><b>${esc(p.nombre)}${esVacante(p) ? ' <i class="rt-vac">Sin repositor</i>' : ''}</b><span>${esc(p.zona || '')}</span></span>
            <span class="rt-n"><b>${x.cl.length}</b><small>${x.cl.length === 1 ? 'local' : 'locales'}</small>${!TODOS && f <= (ULT || '') && hechos ? `<em>${hechos} marcados</em>` : ''}</span>
            ${yo ? '' : `<span class="rt-chev">${ICO.chev}</span>`}
          </button>
          ${ab ? `<div class="rt-body">${x.cl.map(c => {
            const v = TODOS ? null : marcado(p, c), dd = DIAS_RUTA.filter(d => c.dias.has(d)).map(d => d === ui.rDia ? `<b>${DIA_C[d]}</b>` : DIA_C[d]).join(', ');
            const ir = c.gps ? `<a class="rt-go" href="https://www.google.com/maps/dir/?api=1&destination=${c.gps[0]},${c.gps[1]}" target="_blank" rel="noopener">${ICO.ir}<span>Ir</span></a>` : '<span class="rt-nogps">Sin GPS</span>';
            return `<div class="rt-cli ${v ? 'hecho' : ''}"><div class="rt-cb"><b>${esc(c.nombre)}${c.cod ? ` <span class="rt-cod">${esc(c.cod)}</span>` : ''}</b><small>${esc(c.ciudad)} · ${dd}${c.pm ? ` · <span class="rt-pm">PM ${esc(c.pm)}</span>` : ''}${v ? ` · <span class="rt-ok">✓ marcado ${hora(v.e)}${v.s != null ? '–' + hora(v.s) : ''}</span>` : ''}</small></div>
              <div class="rt-acts"><button type="button" class="rt-lp ${c.lp ? '' : 'nolp'}"${c.lp ? ` data-lp="${p.vc}|${p.cl.indexOf(c)}"` : ' disabled'} title="Ver lista de precios"><b>LP</b><span>${esc(c.lp || '—')}</span></button><button type="button" class="rt-fi" data-ficha="${p.vc}|${p.cl.indexOf(c)}">★<span>Ficha</span></button>${ir}</div>${window.Ultima ? window.Ultima.html(c.k) : ''}</div>`;
          }).join('') || `<p class="vacio">${TODOS ? 'Sin locales en la cartera.' : 'Sin locales este día.'}</p>`}${yo ? '' : `<button type="button" class="rt-cerrar" data-rep="${p.vc}">Cerrar</button>`}</div>` : ''}
        </article>`;
      }).join('') || `<div class="vacio">${q ? 'Ningún local coincide con la búsqueda.' : TODOS ? 'No hay clientes cargados.' : 'Nadie tiene ruta este día.'}</div>`}</div>`;
    if ($('rtFotos')) $('rtFotos').onclick = () => Ficha.galeria(reps, S.rol === 'sup' ? 'Equipo de ' + SUPERVISORAS[S.id].nombre : 'Canal Mayorista TM2');
    const inp = $('rtQ');
    inp.oninput = () => { ui.q = inp.value; const pos = inp.selectionStart; pintar(); const n = $('rtQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch(e){} };
    main.querySelectorAll('[data-wd]').forEach(b => b.onclick = () => { ui.rDia = +b.dataset.wd; pintar(); });
    main.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { const k = b.dataset.rep; ui.abiertos.has(k) ? ui.abiertos.delete(k) : ui.abiertos.add(k); pintar(); });
    main.querySelectorAll('[data-ficha]').forEach(b => b.onclick = () => { const [vc, i] = b.dataset.ficha.split('|'); const p = REP.get(vc); if (window.Ficha) Ficha.abrir(p, p.cl[+i], {sup: S.rol !== 'rep', quien: nombreSesion(S)}); });
    main.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { const [vc, i] = b.dataset.lp.split('|'); const p = REP.get(vc); const c = p.cl[+i]; if (window.Precios) Precios.abrirCliente({nombre: c.nombre, codigo: c.cod, alias: c.k, lp: c.lp, pm: c.pm}); });
  }

  // ==================================================================
  //  VISITAS (control, como en TR1): Día / Semana / Mes
  // ==================================================================
  const H_SALIDA = typeof HORA_SALIDA !== 'undefined' ? HORA_SALIDA : '16:00';
  const enCurso = d => d === HOY && new Date().getHours() < 17;
  const pctN = (a, b) => b ? Math.round(a / b * 100) : null;
  const tonoV = p => p == null ? '' : p >= 90 ? 'bien' : p >= 70 ? 'medio' : 'mal';
  const dmC = s => +s.slice(8) + '/' + +s.slice(5, 7);
  const DATES = () => [...new Set((D.marcas || []).map(m => m.f))].sort();
  // un repositor en un día: visitados, no visitados, fuera de ruta y horas
  function delDia(p, f){
    const dm = p.dias.get(f) || new Map(), wd = deIso(f).getDay();
    const pr = p.cl.filter(c => c.dias.has(wd));
    const si = pr.filter(c => dm.has(c.sub)).map(c => ({c, v: dm.get(c.sub)}));
    const no = pr.filter(c => !dm.has(c.sub)).map(c => ({c}));
    const fuera = [...dm.values()].filter(v => !v.c || !v.c.dias.has(wd)).map(v => ({nombre: v.nombre, v}));
    let ini = null, fin = null, enCli = 0;
    dm.forEach(v => { if (v.e != null && (ini == null || v.e < ini)) ini = v.e; const x = v.s != null ? v.s : v.e; if (x != null && (fin == null || x > fin)) fin = x; if (v.e != null && v.s != null && v.s > v.e) enCli += v.s - v.e; });
    return {toca: pr.length, si, no, fuera, horas: {visitas: dm.size, ini, fin, jornada: ini != null && fin != null && fin > ini ? fin - ini : 0, enCli}};
  }
  function delRango(p, fs){
    const porCli = new Map(); let prog = 0, hechas = 0, dias = 0, jor = 0, en = 0, sinMarcar = 0, fuera = 0;
    fs.forEach(f => {
      const x = delDia(p, f);
      if (enCurso(f)) return;   // el día de hoy todavía no terminó: no cuenta
      if (!x.horas.visitas){ if (x.toca) sinMarcar++; return; }   // no marcó nada ese día: va aparte, no baja el %
      dias++; jor += x.horas.jornada; en += x.horas.enCli; fuera += x.fuera.length;
      x.si.forEach(o => { const r = porCli.get(o.c.sub) || {c: o.c, p: 0, h: 0}; r.p++; r.h++; porCli.set(o.c.sub, r); });
      x.no.forEach(o => { const r = porCli.get(o.c.sub) || {c: o.c, p: 0, h: 0}; r.p++; porCli.set(o.c.sub, r); });
      prog += x.toca; hechas += x.si.length;
    });
    const lista = [...porCli.values()];
    return {prog, hechas, sinMarcar, fuera, cli: lista.length, cliVis: lista.filter(r => r.h).length, lista, horasMes: {dias, jor, en}};
  }
  const conUlt = c => [c.ciudad, window.Ultima ? window.Ultima.txt(c.k) : ''].filter(Boolean).join(' · ');
  const filaC = (nom, der, cls, sub) => `<div class="vs-cli"><div class="vs-cli-n">${esc(nom)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>${der ? `<span class="vs-h ${cls || ''}">${esc(der)}</span>` : ''}</div>`;
  function horasHtml(h){
    if (!h || !h.visitas) return '';
    return `<div class="vs-horas"><span><b>${hora(h.ini)} a ${hora(h.fin)}</b><small>jornada</small></span><span><b>${hm(h.jornada)}</b><small>trabajadas</small></span><span><b>${hm(h.enCli)}</b><small>en los locales</small></span></div>`;
  }
  function detDia(x){
    let h = horasHtml(x.horas);
    h += `<div class="vs-sec no">No visitados <b>${x.no.length}</b></div>`;
    h += x.no.length ? x.no.map(o => filaC(o.c.nombre, '', '', conUlt(o.c))).join('') : '<p class="vs-nada">Visitó todos los locales que le tocaban.</p>';
    h += `<div class="vs-sec si">Visitados <b>${x.si.length}</b><small>Hora</small></div>`;
    const ord = (a, b) => (a.v.e ?? 9999) - (b.v.e ?? 9999);
    h += x.si.length ? x.si.slice().sort(ord).map(o => filaC(o.c.nombre, hora(o.v.e) + (o.v.s != null ? '–' + hora(o.v.s) : ''), 'ok', conUlt(o.c))).join('') : '<p class="vs-nada">Ninguno.</p>';
    if (x.fuera.length) h += `<div class="vs-sec fu">Fuera de su ruta <b>${x.fuera.length}</b><small>Hora</small></div>` + x.fuera.slice().sort(ord).map(o => filaC(o.nombre, hora(o.v.e), '')).join('');
    return h;
  }
  function detRango(x, esSem){
    const hm_ = x.horasMes;
    let h = hm_.dias ? `<div class="vs-horas"><span><b>${hm_.dias}</b><small>días trabajados</small></span><span><b>${hm(hm_.jor / hm_.dias)}</b><small>por día</small></span><span><b>${hm(hm_.en / hm_.dias)}</b><small>en locales por día</small></span></div>` : '';
    const porN = (a, b) => a.c.nombre.localeCompare(b.c.nombre, 'es');
    const nunca = x.lista.filter(r => !r.h).sort(porN), faltan = x.lista.filter(r => r.h && r.h < r.p).sort((a, b) => (b.p - b.h) - (a.p - a.h) || porN(a, b));
    const ok = x.lista.filter(r => r.h >= r.p).length;
    h += `<div class="vs-sec no">Sin ninguna visita <b>${nunca.length}</b></div>`;
    h += nunca.length ? nunca.map(r => filaC(r.c.nombre, `0 de ${r.p}`, 'mal', conUlt(r.c))).join('') : `<p class="vs-nada">Todos sus locales tuvieron al menos una visita ${esSem ? 'en la semana' : 'en el mes'}.</p>`;
    if (faltan.length) h += `<div class="vs-sec ot">Con visitas de menos <b>${faltan.length}</b><small>Hechas</small></div>` + faltan.map(r => filaC(r.c.nombre, `${r.h} de ${r.p}`, 'medio', conUlt(r.c))).join('');
    h += `<p class="vs-nada">${ok} ${ok === 1 ? 'local tuvo' : 'locales tuvieron'} todas sus visitas.</p>`;
    return h;
  }
  // Resumen del equipo: llegadas tarde, salidas temprano, rutas incompletas, sin marcar, fuera de ruta
  function resumenEquipo(reps, fs){
    reps = reps.filter(p => !esVacante(p));
    const lim = min(HORA_ENTRADA), sal = min(H_SALIDA), dias = fs.filter(f => !enCurso(f));
    const g = {tarde: new Map(), temprano: new Map(), incompleta: new Map(), sinMarcar: new Map(), fuera: new Map()};
    const suma = (m, p, n) => m.set(p, (m.get(p) || 0) + (n || 1));
    reps.forEach(p => dias.forEach(f => {
      const x = delDia(p, f);
      if (!x.toca && !x.horas.visitas) return;
      if (x.toca && !x.horas.visitas){ suma(g.sinMarcar, p); return; }
      if (lim != null && x.horas.ini != null && x.horas.ini > lim + 5) suma(g.tarde, p);
      if (sal != null && x.horas.fin != null && x.horas.fin < sal) suma(g.temprano, p);
      if (x.toca && x.si.length / x.toca < 0.8) suma(g.incompleta, p);
      if (x.fuera.length) suma(g.fuera, p, x.fuera.length);
    }));
    const uno = dias.length === 1;
    const nombres = (m, unidad) => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => esc(String(p.nombre).split(' ').slice(0, 2).join(' ')) + (uno && unidad !== 'loc' ? '' : ` (${n}${unidad === 'loc' ? '' : n === 1 ? ' día' : ' días'})`)).join(', ');
    const fila = (ic, tit, m, bien, unidad) => {
      const n = m.size;
      return `<details class="vs-rf ${n ? 'hay' : ''}" ${n ? '' : 'data-vacio'}><summary><span class="vs-rf-ic">${ic}</span><span class="vs-rf-t"><b>${tit}</b><small>${n ? nombres(m, unidad) : bien}</small></span><span class="vs-rf-n">${n}</span></summary></details>`;
    };
    return `<section class="vs-resumen"><div class="vs-rt"><span class="vs-dot"></span><div><b>Resumen ${uno ? 'del ' + largo(dias[0]) : dias.length ? 'del período' : ''}</b><small>${reps.length} repositores${uno ? '' : ' · cantidad de días entre paréntesis'}</small></div></div>
      ${fila('⏰', `Llegaron tarde (después de las ${HORA_ENTRADA})`, g.tarde, 'Todos llegaron a horario')}
      ${fila('🏃', `Salieron temprano (antes de las ${H_SALIDA})`, g.temprano, 'Nadie salió temprano')}
      ${fila('🚶', 'No completaron la ruta (menos del 80%)', g.incompleta, 'Todos completaron la ruta')}
      ${fila('📵', 'No marcaron visitas', g.sinMarcar, 'Todos marcaron')}
      ${fila('📍', 'Visitaron locales fuera de su ruta', g.fuera, 'Nadie visitó fuera de ruta', 'loc')}
      <p class="vs-nota">Llegada = primera marcación del día · salida = última marcación.</p></section>`;
  }
  function vistaVisitas(main){
    const reps = visibles(), yo = S.rol === 'rep', DS = DATES();
    if (!DS.length){ main.innerHTML = '<div class="vacio"><b>Todavía no hay marcaciones para mostrar.</b></div>'; return; }
    const ult = DS[DS.length - 1], ultOk = enCurso(ult) && DS.length > 1 ? DS[DS.length - 2] : ult;
    if (!ui.vDia || !DS.includes(ui.vDia)) ui.vDia = ultOk;
    if (!ui.vMes) ui.vMes = ui.vDia.slice(0, 7);
    const SEMS = [...new Set(DS.map(lunesDe))].slice(-10);
    if (!SEMS.includes(ui.vSem)) ui.vSem = lunesDe(ui.vDia);
    const modo = ui.vModo || 'dia', esDia = modo === 'dia', esSem = modo === 'semana', esMes = modo === 'mes';
    const fs = esDia ? [ui.vDia] : esSem ? DS.filter(d => lunesDe(d) === ui.vSem) : DS.filter(d => d.startsWith(ui.vMes));
    const filas = (yo ? reps : reps.filter(p => !esVacante(p))).map(p => {
      if (esDia){ const x = delDia(p, ui.vDia), marco = x.horas.visitas > 0; return {p, x, a: marco ? x.si.length : 0, b: marco ? x.toca : 0, sinMarcar: !marco && x.toca ? 1 : 0, fuera: x.fuera.length}; }
      const x = delRango(p, fs); return {p, x, a: x.hechas, b: x.prog, sinMarcar: x.sinMarcar, fuera: x.fuera};
    }).filter(f => f.b || f.sinMarcar || (esDia && f.x.horas.visitas));
    const FU = filas.reduce((t, f) => t + f.fuera, 0), SM = filas.reduce((t, f) => t + f.sinMarcar, 0);
    const A = filas.reduce((t, f) => t + f.a, 0), B = filas.reduce((t, f) => t + f.b, 0), P = pctN(A, B);
    const ms = [...new Set(DS.map(d => d.slice(0, 7)))];
    const finSem = l => masDias(l, 5);
    const titulo = esDia ? largo(ui.vDia).replace(/^./, x => x.toUpperCase()) + (enCurso(ui.vDia) ? ' (en curso)' : '')
      : esSem ? `Semana del ${dmC(ui.vSem)} al ${dmC(finSem(ui.vSem))}` : `${mesNom(ui.vMes)}, hasta el ${dmC(fs[fs.length - 1] || ui.vDia)}`;
    const chips = esDia ? DS.filter(d => d.startsWith(ui.vMes)).slice().reverse().map(d => `<button type="button" class="vs-chip ${d === ui.vDia ? 'on' : ''} ${enCurso(d) ? 'curso' : ''}" data-vdia="${d}"><small>${enCurso(d) ? 'en curso' : DIA_C[deIso(d).getDay()]}</small><b>${+d.slice(8)}</b></button>`).join('')
      : esSem ? SEMS.slice().reverse().map(l => `<button type="button" class="vs-chip sem ${l === ui.vSem ? 'on' : ''}" data-vsem="${l}"><small>${l === lunesDe(HOY) ? 'Esta semana' : 'Semana'}</small><b>${dmC(l)} – ${dmC(finSem(l))}</b></button>`).join('') : '';
    // supervisoras (vista general)
    const supHtml = S.rol === 'gen' ? `<div class="vs-sups">${Object.keys(SUPERVISORAS).map(k => { const xs = filas.filter(f => f.p.sup === k), q = pctN(xs.reduce((t, f) => t + f.a, 0), xs.reduce((t, f) => t + f.b, 0)); return `<div class="vs-sup"><span>${esc(SUPERVISORAS[k].nombre)} <small>${k}</small></span><span class="vs-bar"><i class="${tonoV(q)}" style="width:${q || 0}%"></i></span><b class="${tonoV(q)}">${q == null ? '—' : q + '%'}</b></div>`; }).join('')}</div>` : '';
    const ord = filas.slice().sort((x, y) => (pctN(x.a, x.b) ?? -1) - (pctN(y.a, y.b) ?? -1) || x.p.vc.localeCompare(y.p.vc));
    const lista = ord.map(f => {
      const q = pctN(f.a, f.b), ab = ui.abiertos.has('v' + f.p.vc);
      const extra = (f.fuera ? ` · ${f.fuera} fuera de ruta` : '') + (!esDia && f.sinMarcar ? ` · ${f.sinMarcar} ${f.sinMarcar === 1 ? 'día' : 'días'} sin marcar` : '');
      const sub = esDia ? (f.sinMarcar ? `No marcó visitas · tenía ${f.x.toca} ${f.x.toca === 1 ? 'local' : 'locales'}` : `${f.a} de ${f.b} locales de su ruta${f.x.horas.jornada ? ' · ' + hm(f.x.horas.jornada) + ' trabajadas' : ''}${extra}`)
        : `${f.a} de ${f.b} visitas de su ruta${f.x.horasMes.dias ? ` en ${f.x.horasMes.dias} ${f.x.horasMes.dias === 1 ? 'día' : 'días'}` : ''}${extra}`;
      return `<article class="vs-v ${ab ? 'open' : ''}" style="--c:${f.p.color}"><button type="button" class="vs-v-head" data-vrep="${f.p.vc}">
          <span class="vs-v-av">${esc(iniciales(f.p.nombre))}</span>
          <span class="vs-v-info"><b>${esc(f.p.nombre)}</b><small>${f.p.vc} · ${sub}</small>${esDia && window.Anomalias ? window.Anomalias.etiqueta(f.p.vc, ui.vDia) : ''}</span>
          <b class="vs-v-p ${tonoV(q)}">${q == null ? (f.sinMarcar ? '<small>sin marcar</small>' : '—') : q + '%'}</b></button>
        ${ab ? `<div class="vs-v-body">${esDia ? detDia(f.x) : detRango(f.x, esSem)}</div>` : ''}</article>`;
    }).join('');
    main.innerHTML = `<div class="vs-wrap">
      <div class="vs-head"><div><h2>${yo ? 'Tus visitas' : 'Visitas'}</h2><p>Datos hasta el ${largo(ultOk)}</p></div>
        <div class="vs-seg">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, t]) => `<button type="button" data-vmodo="${k}" class="${modo === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      ${ms.length > 1 && !esSem ? `<div class="vs-meses">${ms.map(m => `<button type="button" data-vmes="${m}" class="${m === ui.vMes ? 'on' : ''}">${mesNom(m)}</button>`).join('')}</div>` : ''}
      ${chips ? `<div class="vs-chips">${chips}</div>` : ''}
      <section class="vs-res ${tonoV(P)}"><div class="vs-res-t">${esc(titulo)}</div>
        <div class="vs-big"><b>${P == null ? '—' : P + '%'}</b><span>${esDia ? 'cumplimiento del día' : esSem ? 'cumplimiento de la semana' : 'cumplimiento del mes'}</span></div>
        <div class="vs-bar big"><i class="${tonoV(P)}" style="width:${P || 0}%"></i></div>
        <p class="vs-linea"><b>${A} de ${B}</b> ${esDia ? 'locales de la ruta visitados' : 'visitas de la ruta hechas'}</p></section>
      ${yo ? '' : resumenEquipo(reps, fs)}
      ${yo || !window.Anomalias ? '' : '<div id="anVis"></div>'}
      ${supHtml}
      ${yo ? (filas[0] ? `<div class="vs-mis">${esDia ? detDia(filas[0].x) : detRango(filas[0].x, esSem)}</div>` : `<div class="vacio"><b>${esDia ? 'No tenías locales de ruta este día' : 'Todavía no hay visitas tuyas en este período'}</b></div>`)
        : `<p class="vs-lista-h">${esDia ? 'Tocá un repositor para ver a quién no visitó' : 'Tocá un repositor para ver qué locales le faltan'}</p>${lista || '<div class="vacio">Ningún repositor tenía ruta en este período.</div>'}`}
    </div>`;
    main.querySelectorAll('[data-vmodo]').forEach(b => b.onclick = () => { ui.vModo = b.dataset.vmodo; ui.abiertos.clear(); pintar(); });
    main.querySelectorAll('[data-vdia]').forEach(b => b.onclick = () => { ui.vDia = b.dataset.vdia; ui.abiertos.clear(); pintar(); });
    main.querySelectorAll('[data-vsem]').forEach(b => b.onclick = () => { ui.vSem = b.dataset.vsem; ui.abiertos.clear(); pintar(); });
    main.querySelectorAll('[data-vmes]').forEach(b => b.onclick = () => { ui.vMes = b.dataset.vmes; const ds = DS.filter(d => d.startsWith(ui.vMes) && !enCurso(d)); ui.vDia = ds[ds.length - 1] || ui.vDia; ui.abiertos.clear(); pintar(); });
    if (window.Anomalias && $('anVis')) window.Anomalias.en($('anVis'));
    main.querySelectorAll('[data-vrep]').forEach(b => b.onclick = () => { const k = 'v' + b.dataset.vrep; ui.abiertos.has(k) ? ui.abiertos.delete(k) : ui.abiertos.add(k); pintar(); });
    const on = main.querySelector('.vs-chip.on'); if (on) on.scrollIntoView({inline: 'center', block: 'nearest'});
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
        L.marker(c.gps, {icon: ic}).addTo(mapa).bindPopup(`<b>${esc(c.nombre)}</b>${c.cod ? ` <small>${esc(c.cod)}</small>` : ''}<br>${esc(c.ciudad)}${c.lp || c.pm ? `<br>LP ${esc(c.lp || '—')} · PM ${esc(c.pm || '—')}` : ''}${window.Ultima && window.Ultima.txt(c.k) ? '<br><b>' + esc(window.Ultima.txt(c.k).replace('últ.', 'Última')) + '</b>' : ''}<br><span style="color:${p.color}">${esc(p.nombre)}</span> · ${[...c.dias].sort().map(d => DIA_C[d]).join(' ')}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${c.gps[0]},${c.gps[1]}" target="_blank" rel="noopener">Cómo llegar ›</a>`);
        pts.push(c.gps);
      }));
      if (pts.length) mapa.fitBounds(pts, {padding: [36, 36], maxZoom: 14});
    }).catch(() => { $('mapa').innerHTML = '<p class="vacio">No se pudo cargar el mapa (revisá la conexión).</p>'; });
  }

  // Datos para la IA de clientes (app/ia-datos.js): cada uno ve solo lo suyo
  window.TM2 = {datos: () => D, sesion: () => S, visibles, nombre: () => nombreSesion(S)};

  // ------------------------------------------------------------------
  //  Arranque
  // ------------------------------------------------------------------
  // ---- Anomalías (mismo módulo que TR1): se le pasa el equipo y cómo leer y guardar en el script de Google ----
  const ANOM = {lista: [], listo: false, prom: null};
  function puenteAnomalias(){
    const url = typeof FOTOS_URL !== 'undefined' ? String(FOTOS_URL).trim() : '', clave = typeof FOTOS_CLAVE !== 'undefined' ? FOTOS_CLAVE : '';
    const ahora = () => { const d = new Date(); return iso(d) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
    window.RUTEO = {
      get modo(){ const s = S; return s && s.rol === 'sup' ? 'supervisor' : s && s.rol === 'gen' ? 'jefatura' : 'vendedor'; },
      get miSup(){ const s = S; return s && s.rol === 'sup' ? s.id : ''; },
      get carteras(){ return REPS.map(p => ({vc: p.vc, vn: p.nombre, sup: p.sup})); },
      getSpv: () => 'TODOS', isVacante: () => false,
      supLabel: Object.fromEntries(Object.entries(SUPERVISORAS).map(([k, v]) => [k, v.nombre])),
      nombreSup: k => SUPERVISORAS[k] ? SUPERVISORAS[k].nombre : k
    };
    window.Fotos = {
      anomalias: () => ANOM.lista, listo: () => ANOM.listo,
      cargar(){
        if (!url) { ANOM.listo = true; return Promise.resolve(); }
        if (!ANOM.prom) ANOM.prom = fetch(url + '?' + new URLSearchParams({clave, canal: 'TM2', accion: 'anomalias'}), {redirect: 'follow'}).then(r => r.json())
          .then(j => { ANOM.lista = (j && j.anomalias) || []; ANOM.listo = true; }).catch(() => { ANOM.listo = true; ANOM.prom = null; });
        return ANOM.prom;
      },
      async enviarAnomalia(m){
        const j = await fetch(url, {method: 'POST', redirect: 'follow', body: JSON.stringify(Object.assign({clave, canal: 'TM2', anomalia: true}, m))}).then(r => r.json());
        if (!j || !j.ok) throw new Error((j && j.error) || 'No se pudo guardar');
        const t = ahora(), fila = {Fecha: m.dia, Supervisor: m.sup, Vendedor: m.vendedor, 'Nombre vendedor': m.nomVendedor, 'Anomalía': m.tipo, Motivo: m.motivo, 'Justificó': m.justifico, Comentario: m.comentario, 'Enlace adjunto': j.enlace || m.enlaceAnterior || '', ID: j.id, Registrado: m.registrado || t, Actualizado: t, 'Cargado por': m.cargadoPor, _local: m._local};
        ANOM.lista = [fila].concat(ANOM.lista.filter(r => r.ID !== j.id)); return j;
      },
      base64: b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.readAsDataURL(b); })
    };
    window.Visitas = {refrescar: () => { if (ui.tab === 'vis') pintar(); }};
  }

  async function iniciar(){
    const carga = $('carga'); puenteAnomalias();
    try {
      const datos = await Datos.cargar(p => { const b = $('cargaBar'); if (b) b.style.width = Math.round(10 + p * 85) + '%'; });
      armar(datos); if (window.Ficha) Ficha.iniciar(datos); if (window.Ultima) window.Ultima.cargar().then(ok => { if (ok && S) pintar(); });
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
