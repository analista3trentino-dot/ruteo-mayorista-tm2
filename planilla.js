// =====================================================================
//  PLANILLA EN VIVO · Canal Mayorista TM2  (versión BETA de prueba)
// ---------------------------------------------------------------------
//  Esta capa hace que la app lea sus PARÁMETROS directo de tu
//  "Base de Datos Seguimiento FDV" (Google Sheets). Cualquier cambio
//  que hagas en la planilla aparece en la app al abrir / refrescar.
//
//  Lee estas pestañas (solo lo del canal TM2 y lo marcado "Ambos"):
//    · 2. SPV            → nombres y zonas de las supervisoras
//    · 3. Vendedor       → nombres de repositores y carteras vacantes
//    · 4. Padron         → PM y listado de precios (LP) de cada cliente
//    · 8. Ruteo Vendedor → qué cliente visita cada repositor y qué día
//    · 5. Arbol de Marca → marcas con su Acción (Reponer / Ampliar…)
//
//  NO toca: contraseñas, marcaciones, ventas ni el motor de la IA
//  (esos siguen saliendo de los Excel que subís a la carpeta "datos").
//  Si la planilla no se pudiera leer, la app sigue andando con los
//  Excel como siempre (no se rompe nada).
// =====================================================================
(function () {
  'use strict';

  // ---- ID de tu planilla (la nativa de Google Sheets) ----
  const SHEET_ID = '14C7k6tSy0is3Nnj9yk7q8NsTs6_16uFj64vZwPpzoJQ';
  const CANAL = 'TM2';                       // este app = canal TM2
  const ACEPTA = new Set([CANAL, 'Ambos']);  // filas que le tocan a este app

  const gurl = tab => `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

  // ---- lector de CSV (maneja comillas, "" y comas dentro de celdas) ----
  function parseCSV(t) {
    const R = []; let r = [], f = '', i = 0, q = false;
    while (i < t.length) {
      const c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { f += '"'; i += 2; continue; } q = false; i++; }
        else { f += c; i++; }
      } else {
        if (c === '"') { q = true; i++; }
        else if (c === ',') { r.push(f); f = ''; i++; }
        else if (c === '\r') { i++; }
        else if (c === '\n') { r.push(f); R.push(r); r = []; f = ''; i++; }
        else { f += c; i++; }
      }
    }
    if (f !== '' || r.length) { r.push(f); R.push(r); }
    return R;
  }

  // ---- baja una pestaña: devuelve {head, rows} ya filtrado por canal ----
  async function pestania(tab) {
    const res = await fetch(gurl(tab), { cache: 'no-cache', credentials: 'omit' });
    if (!res.ok) throw new Error('No se pudo leer "' + tab + '" (' + res.status + ')');
    const rows = parseCSV(await res.text());
    const head = (rows[0] || []).map(s => String(s || '').trim());
    const cuerpo = rows.slice(1)
      .filter(x => x.some(c => c && String(c).trim()))      // filas con algo
      .filter(x => !String(x[0]).startsWith('\u2139'))      // saca la fila de la "ℹ" nota
      .filter(x => ACEPTA.has(String(x[0]).trim()));        // solo TM2 / Ambos
    return { head, rows: cuerpo };
  }

  const idx = (head, ...nombres) => {
    for (const n of nombres) {
      const k = head.findIndex(h => h.toLowerCase().startsWith(n.toLowerCase()));
      if (k >= 0) return k;
    }
    return -1;
  };

  const DIAS = { lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, domingo: 0 };
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  // =====================================================================
  //  Baja las 5 pestañas y arma los datos que la app necesita
  // =====================================================================
  async function bajarTodo() {
    const [spv, vend, pad, rut, arb] = await Promise.all([
      pestania('2. SPV'),
      pestania('3. Vendedor'),
      pestania('4. Padron'),
      pestania('8. Ruteo Vendedor'),
      pestania('5. Arbol de Marca'),
    ]);

    // --- 2. SPV: código → {nombre, zona} ---
    const supervisoras = {};
    {
      const iC = idx(spv.head, 'código', 'codigo'), iN = idx(spv.head, 'supervisor'), iZ = idx(spv.head, 'zona');
      spv.rows.forEach(f => {
        const cod = String(f[iC] || '').trim(); if (!cod) return;
        supervisoras[cod] = { nombre: String(f[iN] || '').trim(), zona: String(f[iZ] || '').trim() };
      });
    }

    // --- 3. Vendedor: código → {nombre, spv, vacante} ---
    const repositores = {};
    {
      const iC = idx(vend.head, 'código', 'codigo'), iN = idx(vend.head, 'vendedor', 'repositor'),
            iS = idx(vend.head, 'spv', 'supervisor'), iE = idx(vend.head, 'estado');
      vend.rows.forEach(f => {
        const cod = String(f[iC] || '').trim(); if (!cod) return;
        const nombre = String(f[iN] || '').trim();
        const estado = norm(f[iE]);
        const vacante = /vacante/.test(norm(nombre)) || /vacante|inactiv|baja/.test(estado) || !nombre;
        repositores[cod] = { nombre: vacante ? 'VACANTE' : nombre, spv: String(f[iS] || '').trim(), vacante };
      });
    }

    // --- 4. Padron: Map clave → {cod, pm, lp} (igual que datos.clientes) ---
    const clientes = new Map();
    {
      const iCod = idx(pad.head, 'cod. subcliente', 'cod subcliente', 'codigo'),
            iSub = idx(pad.head, 'subcliente (completo)', 'subcliente'),
            iPM = idx(pad.head, 'pm'), iLP = idx(pad.head, 'lp'),
            iLa = idx(pad.head, 'latitud'), iLo = idx(pad.head, 'longitud');
      pad.rows.forEach(f => {
        const sub = String(f[iSub] || '').trim();
        const cl = window.Datos.claves(sub);
        const cod = cl.cod || String(f[iCod] || '').trim();
        if (!cod) return;
        const la = parseFloat(String(f[iLa] || '').replace(',', '.')), lo = parseFloat(String(f[iLo] || '').replace(',', '.'));
        const d = { cod, pm: String(f[iPM] || '').trim(), lp: String(f[iLP] || '').trim(),
                    gps: (isFinite(la) && isFinite(lo) && la && lo) ? [la, lo] : null };
        cl.k.forEach(k => { if (!clientes.has(k)) clientes.set(k, d); });
      });
    }

    // --- 8. Ruteo: lista con la forma que produce leerRuteo() ---
    const ruteo = [];
    {
      const iV = idx(rut.head, 'vendedor'), iS = idx(rut.head, 'subcliente'),
            iD = idx(rut.head, 'día', 'dia'), iCi = idx(rut.head, 'ciudad');
      rut.rows.forEach(f => {
        const vc = String(f[iV] || '').trim(); if (!vc) return;
        const sub = String(f[iS] || '').trim();
        const cl = window.Datos.claves(sub);
        const dtxt = norm(f[iD]); const dia = Object.keys(DIAS).find(d => dtxt.startsWith(d));
        const rep = repositores[vc];
        ruteo.push({
          vc, vn: rep ? (rep.vacante ? 'VACANTE' : rep.nombre) : '', zona: '',
          dia: dia ? DIAS[dia] : -1, ciudad: String(f[iCi] || '').trim(),
          sub, cod: cl.cod, nombre: cl.nombre, k: cl.k,
        });
      });
    }

    // --- 5. Arbol de Marca: reglas por marca·categoría con Acción, PM y clientes ---
    const arbol = []; const reglas = [];
    {
      const iU = idx(arb.head, 'unidad'), iM = idx(arb.head, 'marca'), iC = idx(arb.head, 'categoría', 'categoria'),
            iAc = idx(arb.head, 'acción', 'accion'), iPM = idx(arb.head, 'pm');
      // columnas "Cliente 1", "Cliente 2", … (las que haya)
      const iCli = []; arb.head.forEach((h, i) => { if (/^cliente/i.test(h)) iCli.push(i); });
      const codCli = s => { const t = String(s || '').trim(); if (!t) return ''; return t.split('—')[0].split(' - ')[0].trim(); };
      arb.rows.forEach(f => {
        const marca = String(f[iM] || '').trim(), cat = String(f[iC] || '').trim(), accion = String(f[iAc] || '').trim();
        const pm = String(f[iPM] || '').trim();
        const clientes = iCli.map(i => codCli(f[i])).filter(Boolean);
        const row = { unidad: String(f[iU] || '').trim(), marca, cat, accion, pm, clientes };
        arbol.push(row);
        if (marca && accion) reglas.push(row);   // solo las filas con Acción elegida
      });
    }

    return { supervisoras, repositores, clientes, ruteo, arbol, reglas,
             conteo: { spv: Object.keys(supervisoras).length, vend: Object.keys(repositores).length,
                       pad: clientes.size, rut: ruteo.length, arb: arbol.length, reglas: reglas.length } };
  }

  // =====================================================================
  //  Mete los datos de la planilla dentro de la app
  // =====================================================================
  function aplicarEstructura(P) {
    // Supervisoras: nombre y zona (muta los objetos que ya existen)
    if (typeof SUPERVISORAS !== 'undefined') {
      Object.entries(P.supervisoras).forEach(([k, v]) => {
        if (!SUPERVISORAS[k]) SUPERVISORAS[k] = { nombre: v.nombre, zona: v.zona, clave: '' };
        else { SUPERVISORAS[k].nombre = v.nombre; SUPERVISORAS[k].zona = v.zona; }
      });
    }
    if (typeof SUP_NOMBRES !== 'undefined') Object.entries(P.supervisoras).forEach(([k, v]) => { SUP_NOMBRES[k] = v.nombre; });

    // Repositores: nombres y vacantes (muta REPOSITORES en su lugar → lo usa la app)
    if (typeof REPOSITORES !== 'undefined') {
      Object.keys(REPOSITORES).forEach(k => { delete REPOSITORES[k]; });
      Object.entries(P.repositores).forEach(([k, v]) => { REPOSITORES[k] = v.nombre; });
    }

    // Equipos: a qué supervisora pertenece cada cartera (según la columna SPV de la planilla)
    if (typeof EQUIPOS !== 'undefined') {
      Object.keys(EQUIPOS).forEach(k => { delete EQUIPOS[k]; });
      Object.entries(P.repositores).forEach(([vc, v]) => {
        const s = v.spv; if (!s) return;
        (EQUIPOS[s] = EQUIPOS[s] || []).push(vc);
      });
    }

    // Lista de vacantes (por las dudas, además del nombre "VACANTE")
    if (typeof VACANTES !== 'undefined' && Array.isArray(VACANTES)) {
      VACANTES.length = 0;
      Object.entries(P.repositores).forEach(([vc, v]) => { if (v.vacante) VACANTES.push(vc); });
    }
  }

  // Overlay sobre el objeto que devuelve Datos.cargar (ruteo, clientes, arbol)
  function aplicarDatos(datos, P) {
    // Ruteo: la planilla manda. Si por algo viene vacía, deja el de los Excel.
    if (P.ruteo.length) datos.ruteo = P.ruteo;
    // Clientes (PM / LP): combina — la planilla pisa, el Excel completa lo que falte
    if (P.clientes.size) {
      const comb = new Map(datos.clientes || []);
      P.clientes.forEach((v, k) => comb.set(k, { cod: v.cod, pm: v.pm, lp: v.lp }));
      datos.clientes = comb;
      // GPS extra que venga en el padrón (hoy TM2 no trae, pero queda listo)
      if (datos.gps) P.clientes.forEach((v, k) => { if (v.gps && !datos.gps.has(k)) datos.gps.set(k, v.gps); });
    }
    // Árbol de marcas: reglas (marca·categoría + Acción + PM + clientes) para la ficha
    datos.arbol = P.arbol;
    datos.arbolReglas = P.reglas;
    // Devuelve las reglas del árbol que le tocan a un cliente (por cliente puntual, por su PM, o "todos")
    datos.marcasCliente = function (cod, pm) {
      cod = String(cod || '').trim();
      const pmKey = s => String(s || '').trim().split('-')[0].trim();   // "11.2-MOD…" → "11.2"
      const pmc = pmKey(pm);
      return (P.reglas || []).filter(r => {
        if (r.clientes && r.clientes.length) return r.clientes.includes(cod);  // clientes puntuales
        if (r.pm) return pmKey(r.pm) === pmc;                                   // por perfil (PM)
        return true;                                                           // sin cliente ni PM = todos
      });
    };
    return datos;
  }

  // ---- Cartelito "En vivo" para que se vea que está conectado ----
  function badge(txt, ok) {
    let b = document.getElementById('plan-badge');
    if (!b) {
      b = document.createElement('div'); b.id = 'plan-badge';
      b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:600 11px/1.3 Inter,system-ui,sans-serif;' +
        'padding:6px 10px;border-radius:999px;background:#0B5C55;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);opacity:.92;max-width:70vw;';
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent = txt;
    b.style.background = ok ? '#0B5C55' : '#9A3412';
    clearTimeout(badge._t); badge._t = setTimeout(() => { if (b) b.style.opacity = '0', b.style.transition = 'opacity .6s'; }, ok ? 6000 : 12000);
  }

  // =====================================================================
  //  Enganche: envuelve Datos.cargar para inyectar la planilla
  // =====================================================================
  function enganchar() {
    if (!window.Datos || !window.Datos.cargar) return false;
    const original = window.Datos.cargar;

    // Empieza a bajar la planilla ya mismo (en paralelo con los Excel)
    const prom = bajarTodo()
      .then(P => { window.Planilla = Object.assign(window.Planilla || {}, { ok: true, data: P }); return P; })
      .catch(e => { console.warn('[Planilla] no se pudo leer la planilla:', e); window.Planilla = { ok: false, error: String(e) }; return null; });

    window.Datos.cargar = async function (progreso) {
      const datos = await original(progreso);  // Excel de siempre
      try {
        const P = await prom;
        if (P) {
          aplicarEstructura(P);
          aplicarDatos(datos, P);
          console.log('[Planilla] en vivo:', P.conteo);
          try { badge('🟢 En vivo desde la planilla · ' + P.conteo.vend + ' repositores, ' + P.conteo.rut + ' visitas', true); } catch (_) {}
        } else {
          try { badge('⚠ Sin conexión a la planilla · usando los Excel', false); } catch (_) {}
        }
      } catch (e) { console.warn('[Planilla] error al aplicar:', e); }
      return datos;
    };
    window.Planilla = Object.assign(window.Planilla || {}, { version: 'beta', sheetId: SHEET_ID });
    return true;
  }

  if (!enganchar()) {
    // Si datos.js todavía no cargó, reintenta en cuanto esté
    let n = 0; const t = setInterval(() => { if (enganchar() || ++n > 40) clearInterval(t); }, 50);
  }
})();
// =====================================================================
//  PLANILLA EN VIVO · Canal Mayorista TM2  (versión BETA de prueba)
// ---------------------------------------------------------------------
//  Esta capa hace que la app lea sus PARÁMETROS directo de tu
//  "Base de Datos Seguimiento FDV" (Google Sheets). Cualquier cambio
//  que hagas en la planilla aparece en la app al abrir / refrescar.
//
//  Lee estas pestañas (solo lo del canal TM2 y lo marcado "Ambos"):
//    · 2. SPV            → nombres y zonas de las supervisoras
//    · 3. Vendedor       → nombres de repositores y carteras vacantes
//    · 4. Padron         → PM y listado de precios (LP) de cada cliente
//    · 8. Ruteo Vendedor → qué cliente visita cada repositor y qué día
//    · 5. Arbol de Marca → marcas con su Acción (Reponer / Ampliar…)
//
//  NO toca: contraseñas, marcaciones, ventas ni el motor de la IA
//  (esos siguen saliendo de los Excel que subís a la carpeta "datos").
//  Si la planilla no se pudiera leer, la app sigue andando con los
//  Excel como siempre (no se rompe nada).
// =====================================================================
(function () {
  'use strict';

  // ---- ID de tu planilla (la nativa de Google Sheets) ----
  const SHEET_ID = '14C7k6tSy0is3Nnj9yk7q8NsTs6_16uFj64vZwPpzoJQ';
  const CANAL = 'TM2';                       // este app = canal TM2
  const ACEPTA = new Set([CANAL, 'Ambos']);  // filas que le tocan a este app

  const gurl = tab => `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

  // ---- lector de CSV (maneja comillas, "" y comas dentro de celdas) ----
  function parseCSV(t) {
    const R = []; let r = [], f = '', i = 0, q = false;
    while (i < t.length) {
      const c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { f += '"'; i += 2; continue; } q = false; i++; }
        else { f += c; i++; }
      } else {
        if (c === '"') { q = true; i++; }
        else if (c === ',') { r.push(f); f = ''; i++; }
        else if (c === '\r') { i++; }
        else if (c === '\n') { r.push(f); R.push(r); r = []; f = ''; i++; }
        else { f += c; i++; }
      }
    }
    if (f !== '' || r.length) { r.push(f); R.push(r); }
    return R;
  }

  // ---- baja una pestaña: devuelve {head, rows} ya filtrado por canal ----
  async function pestania(tab) {
    const res = await fetch(gurl(tab), { cache: 'no-cache', credentials: 'omit' });
    if (!res.ok) throw new Error('No se pudo leer "' + tab + '" (' + res.status + ')');
    const rows = parseCSV(await res.text());
    const head = (rows[0] || []).map(s => String(s || '').trim());
    const cuerpo = rows.slice(1)
      .filter(x => x.some(c => c && String(c).trim()))      // filas con algo
      .filter(x => !String(x[0]).startsWith('\u2139'))      // saca la fila de la "ℹ" nota
      .filter(x => ACEPTA.has(String(x[0]).trim()));        // solo TM2 / Ambos
    return { head, rows: cuerpo };
  }

  const idx = (head, ...nombres) => {
    for (const n of nombres) {
      const k = head.findIndex(h => h.toLowerCase().startsWith(n.toLowerCase()));
      if (k >= 0) return k;
    }
    return -1;
  };

  const DIAS = { lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, domingo: 0 };
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  // =====================================================================
  //  Baja las 5 pestañas y arma los datos que la app necesita
  // =====================================================================
  async function bajarTodo() {
    const [spv, vend, pad, rut, arb] = await Promise.all([
      pestania('2. SPV'),
      pestania('3. Vendedor'),
      pestania('4. Padron'),
      pestania('8. Ruteo Vendedor'),
      pestania('5. Arbol de Marca'),
    ]);

    // --- 2. SPV: código → {nombre, zona} ---
    const supervisoras = {};
    {
      const iC = idx(spv.head, 'código', 'codigo'), iN = idx(spv.head, 'supervisor'), iZ = idx(spv.head, 'zona');
      spv.rows.forEach(f => {
        const cod = String(f[iC] || '').trim(); if (!cod) return;
        supervisoras[cod] = { nombre: String(f[iN] || '').trim(), zona: String(f[iZ] || '').trim() };
      });
    }

    // --- 3. Vendedor: código → {nombre, spv, vacante} ---
    const repositores = {};
    {
      const iC = idx(vend.head, 'código', 'codigo'), iN = idx(vend.head, 'vendedor', 'repositor'),
            iS = idx(vend.head, 'spv', 'supervisor'), iE = idx(vend.head, 'estado');
      vend.rows.forEach(f => {
        const cod = String(f[iC] || '').trim(); if (!cod) return;
        const nombre = String(f[iN] || '').trim();
        const estado = norm(f[iE]);
        const vacante = /vacante/.test(norm(nombre)) || /vacante|inactiv|baja/.test(estado) || !nombre;
        repositores[cod] = { nombre: vacante ? 'VACANTE' : nombre, spv: String(f[iS] || '').trim(), vacante };
      });
    }

    // --- 4. Padron: Map clave → {cod, pm, lp} (igual que datos.clientes) ---
    const clientes = new Map();
    {
      const iCod = idx(pad.head, 'cod. subcliente', 'cod subcliente', 'codigo'),
            iSub = idx(pad.head, 'subcliente (completo)', 'subcliente'),
            iPM = idx(pad.head, 'pm'), iLP = idx(pad.head, 'lp'),
            iLa = idx(pad.head, 'latitud'), iLo = idx(pad.head, 'longitud');
      pad.rows.forEach(f => {
        const sub = String(f[iSub] || '').trim();
        const cl = window.Datos.claves(sub);
        const cod = cl.cod || String(f[iCod] || '').trim();
        if (!cod) return;
        const la = parseFloat(String(f[iLa] || '').replace(',', '.')), lo = parseFloat(String(f[iLo] || '').replace(',', '.'));
        const d = { cod, pm: String(f[iPM] || '').trim(), lp: String(f[iLP] || '').trim(),
                    gps: (isFinite(la) && isFinite(lo) && la && lo) ? [la, lo] : null };
        cl.k.forEach(k => { if (!clientes.has(k)) clientes.set(k, d); });
      });
    }

    // --- 8. Ruteo: lista con la forma que produce leerRuteo() ---
    const ruteo = [];
    {
      const iV = idx(rut.head, 'vendedor'), iS = idx(rut.head, 'subcliente'),
            iD = idx(rut.head, 'día', 'dia'), iCi = idx(rut.head, 'ciudad');
      rut.rows.forEach(f => {
        const vc = String(f[iV] || '').trim(); if (!vc) return;
        const sub = String(f[iS] || '').trim();
        const cl = window.Datos.claves(sub);
        const dtxt = norm(f[iD]); const dia = Object.keys(DIAS).find(d => dtxt.startsWith(d));
        const rep = repositores[vc];
        ruteo.push({
          vc, vn: rep ? (rep.vacante ? 'VACANTE' : rep.nombre) : '', zona: '',
          dia: dia ? DIAS[dia] : -1, ciudad: String(f[iCi] || '').trim(),
          sub, cod: cl.cod, nombre: cl.nombre, k: cl.k,
        });
      });
    }

    // --- 5. Arbol de Marca: lista + Map marca → acción ---
    const arbol = []; const accionDeMarca = new Map();
    {
      const iU = idx(arb.head, 'unidad'), iM = idx(arb.head, 'marca'), iC = idx(arb.head, 'categoría', 'categoria'),
            iSe = idx(arb.head, 'segmento'), iA = idx(arb.head, 'artículo', 'articulo'), iAc = idx(arb.head, 'acción', 'accion');
      arb.rows.forEach(f => {
        const marca = String(f[iM] || '').trim(), accion = String(f[iAc] || '').trim();
        arbol.push({ unidad: String(f[iU] || '').trim(), marca, cat: String(f[iC] || '').trim(),
                     seg: String(f[iSe] || '').trim(), art: String(f[iA] || '').trim(), accion });
        if (marca && accion && !accionDeMarca.has(norm(marca))) accionDeMarca.set(norm(marca), accion);
      });
    }

    return { supervisoras, repositores, clientes, ruteo, arbol, accionDeMarca,
             conteo: { spv: Object.keys(supervisoras).length, vend: Object.keys(repositores).length,
                       pad: clientes.size, rut: ruteo.length, arb: arbol.length } };
  }

  // =====================================================================
  //  Mete los datos de la planilla dentro de la app
  // =====================================================================
  function aplicarEstructura(P) {
    // Supervisoras: nombre y zona (muta los objetos que ya existen)
    if (typeof SUPERVISORAS !== 'undefined') {
      Object.entries(P.supervisoras).forEach(([k, v]) => {
        if (!SUPERVISORAS[k]) SUPERVISORAS[k] = { nombre: v.nombre, zona: v.zona, clave: '' };
        else { SUPERVISORAS[k].nombre = v.nombre; SUPERVISORAS[k].zona = v.zona; }
      });
    }
    if (typeof SUP_NOMBRES !== 'undefined') Object.entries(P.supervisoras).forEach(([k, v]) => { SUP_NOMBRES[k] = v.nombre; });

    // Repositores: nombres y vacantes (muta REPOSITORES en su lugar → lo usa la app)
    if (typeof REPOSITORES !== 'undefined') {
      Object.keys(REPOSITORES).forEach(k => { delete REPOSITORES[k]; });
      Object.entries(P.repositores).forEach(([k, v]) => { REPOSITORES[k] = v.nombre; });
    }

    // Equipos: a qué supervisora pertenece cada cartera (según la columna SPV de la planilla)
    if (typeof EQUIPOS !== 'undefined') {
      Object.keys(EQUIPOS).forEach(k => { delete EQUIPOS[k]; });
      Object.entries(P.repositores).forEach(([vc, v]) => {
        const s = v.spv; if (!s) return;
        (EQUIPOS[s] = EQUIPOS[s] || []).push(vc);
      });
    }

    // Lista de vacantes (por las dudas, además del nombre "VACANTE")
    if (typeof VACANTES !== 'undefined' && Array.isArray(VACANTES)) {
      VACANTES.length = 0;
      Object.entries(P.repositores).forEach(([vc, v]) => { if (v.vacante) VACANTES.push(vc); });
    }
  }

  // Overlay sobre el objeto que devuelve Datos.cargar (ruteo, clientes, arbol)
  function aplicarDatos(datos, P) {
    // Ruteo: la planilla manda. Si por algo viene vacía, deja el de los Excel.
    if (P.ruteo.length) datos.ruteo = P.ruteo;
    // Clientes (PM / LP): combina — la planilla pisa, el Excel completa lo que falte
    if (P.clientes.size) {
      const comb = new Map(datos.clientes || []);
      P.clientes.forEach((v, k) => comb.set(k, { cod: v.cod, pm: v.pm, lp: v.lp }));
      datos.clientes = comb;
      // GPS extra que venga en el padrón (hoy TM2 no trae, pero queda listo)
      if (datos.gps) P.clientes.forEach((v, k) => { if (v.gps && !datos.gps.has(k)) datos.gps.set(k, v.gps); });
    }
    // Árbol de marcas + acción: disponible para la ficha / IA
    datos.arbol = P.arbol;
    datos.accionDeMarca = P.accionDeMarca;
    return datos;
  }

  // ---- Cartelito "En vivo" para que se vea que está conectado ----
  function badge(txt, ok) {
    let b = document.getElementById('plan-badge');
    if (!b) {
      b = document.createElement('div'); b.id = 'plan-badge';
      b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:600 11px/1.3 Inter,system-ui,sans-serif;' +
        'padding:6px 10px;border-radius:999px;background:#0B5C55;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);opacity:.92;max-width:70vw;';
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent = txt;
    b.style.background = ok ? '#0B5C55' : '#9A3412';
    clearTimeout(badge._t); badge._t = setTimeout(() => { if (b) b.style.opacity = '0', b.style.transition = 'opacity .6s'; }, ok ? 6000 : 12000);
  }

  // =====================================================================
  //  Enganche: envuelve Datos.cargar para inyectar la planilla
  // =====================================================================
  function enganchar() {
    if (!window.Datos || !window.Datos.cargar) return false;
    const original = window.Datos.cargar;

    // Empieza a bajar la planilla ya mismo (en paralelo con los Excel)
    const prom = bajarTodo()
      .then(P => { window.Planilla = Object.assign(window.Planilla || {}, { ok: true, data: P }); return P; })
      .catch(e => { console.warn('[Planilla] no se pudo leer la planilla:', e); window.Planilla = { ok: false, error: String(e) }; return null; });

    window.Datos.cargar = async function (progreso) {
      const datos = await original(progreso);  // Excel de siempre
      try {
        const P = await prom;
        if (P) {
          aplicarEstructura(P);
          aplicarDatos(datos, P);
          console.log('[Planilla] en vivo:', P.conteo);
          try { badge('🟢 En vivo desde la planilla · ' + P.conteo.vend + ' repositores, ' + P.conteo.rut + ' visitas', true); } catch (_) {}
        } else {
          try { badge('⚠ Sin conexión a la planilla · usando los Excel', false); } catch (_) {}
        }
      } catch (e) { console.warn('[Planilla] error al aplicar:', e); }
      return datos;
    };
    window.Planilla = Object.assign(window.Planilla || {}, { version: 'beta', sheetId: SHEET_ID });
    return true;
  }

  if (!enganchar()) {
    // Si datos.js todavía no cargó, reintenta en cuanto esté
    let n = 0; const t = setInterval(() => { if (enganchar() || ++n > 40) clearInterval(t); }, 50);
  }
})();
