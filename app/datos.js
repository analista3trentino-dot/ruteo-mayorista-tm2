// =====================================================================
//  DATOS · lee los Excel de la carpeta "datos" del repositorio
// ---------------------------------------------------------------------
//  Se suben a GitHub con el nombre que traigan del sistema. La app mira
//  qué hay adentro de cada Excel y reconoce solo qué es:
//    · Ruteo      (columnas Vendedor, Desc visita, Subcliente)
//    · GPS        (columnas latitud y longitud)
//    · Marcaciones(columnas Cartera, Subcliente, Date, Tipo)
//    · Clientes   (columnas Subcliente, PM y LP): código, PM y listado
//  Marcaciones de varios meses: cada mes sale del Excel más nuevo que lo trae.
// =====================================================================
(function () {
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const p2 = n => String(n).padStart(2, '0');
  const DIAS = {lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, domingo: 0};

  // ---- dónde están los archivos ----
  function repo(){
    const h = location.hostname, m = h.match(/^([\w-]+)\.github\.io$/);
    if (m){ const r = location.pathname.split('/').filter(Boolean)[0]; return {owner: m[1], repo: r}; }
    return (window.REPO_LOCAL || null);
  }
  async function listar(){
    const r = repo();
    // Respaldo / pruebas: datos/indice.json con la lista de archivos
    const deIndice = async () => { const x = await fetch('datos/indice.json', {cache: 'no-cache'}); if (!x.ok) throw new Error('sin índice'); return (await x.json()).map(n => typeof n === 'string' ? {name: n, sha: n} : n); };
    if (!r) return deIndice();
    try {
      const x = await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/datos`, {cache: 'no-cache'});
      if (!x.ok) throw new Error('GitHub ' + x.status);
      const j = await x.json();
      const lista = j.filter(f => f.type === 'file' && /\.(xlsx|xls)$/i.test(f.name)).map(f => ({name: f.name, sha: f.sha}));
      try { localStorage.setItem('tm2_lista', JSON.stringify(lista)); } catch(e){}
      return lista;
    } catch (e){
      try { const l = JSON.parse(localStorage.getItem('tm2_lista') || 'null'); if (l && l.length) return l; } catch(_){}
      return deIndice();
    }
  }
  // Fecha de subida de un archivo (para elegir el ruteo y el GPS más nuevos)
  async function fechaDe(f){
    const k = 'tm2_f_' + f.sha; try { const c = localStorage.getItem(k); if (c) return c; } catch(e){}
    const r = repo(); if (!r) return '';
    try {
      const x = await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/commits?per_page=1&path=${encodeURIComponent('datos/' + f.name)}`);
      const j = await x.json(); const d = (j[0] && j[0].commit && j[0].commit.committer.date) || '';
      if (d) try { localStorage.setItem(k, d); } catch(e){}
      return d;
    } catch(e){ return ''; }
  }

  // ---- lectura de un Excel: filas como listas, y la fila de títulos ----
  // filas de una hoja como listas, desde la fila de títulos (la primera con 3 o más textos)
  function filasDe(ws, req){
    const filas = XLSX.utils.sheet_to_json(ws, {header: 1, raw: true, defval: null});
    for (let i = 0; i < Math.min(15, filas.length); i++){
      const t = (filas[i] || []).map(norm);
      if (req ? req.every(q => t.some(x => x === q || x.startsWith(q))) : t.filter(Boolean).length >= 3) return {tit: t, filas: filas.slice(i + 1).filter(x => x && x.some(v => v != null && v !== '')), arriba: filas.slice(0, i)};
    }
    return {tit: [], filas: [], arriba: []};
  }
  async function hoja(f){
    let r = await fetch('datos/' + encodeURIComponent(f.name), {cache: 'force-cache'});
    // si quedó guardado un "no encontrado" (Excel recién subido), se vuelve a pedir al servidor
    if (!r.ok) r = await fetch('datos/' + encodeURIComponent(f.name), {cache: 'reload'});
    if (!r.ok) throw new Error('No se pudo bajar ' + f.name);
    const buf = new Uint8Array(await r.arrayBuffer());
    // Excel de marcas foco (varias hojas): se leen solo las hojas que usa la app
    const nombres = XLSX.read(buf, {type: 'array', bookSheets: true}).SheetNames || [];
    const hSug = nombres.find(n => /sugerido/i.test(n)), hDir = nombres.find(n => /direccionamiento/i.test(n));
    if (hSug && hDir){
      const wb = XLSX.read(buf, {type: 'array', sheets: [hSug, hDir]});
      return {tit: ['marcasfoco'], mf: {sug: filasDe(wb.Sheets[hSug], ['cod_articulo']), dir: filasDe(wb.Sheets[hDir], ['marcas / categorias'])}};
    }
    const wb = XLSX.read(buf, {type: 'array'});
    const ws = wb.Sheets[wb.SheetNames[0]];
    const filas = XLSX.utils.sheet_to_json(ws, {header: 1, raw: true, defval: null});
    for (let i = 0; i < Math.min(15, filas.length); i++){
      const t = (filas[i] || []).map(norm);
      if (t.filter(Boolean).length >= 3) return {tit: t, filas: filas.slice(i + 1).filter(x => x && x.some(v => v != null && v !== ''))};
    }
    return {tit: [], filas: []};
  }
  const col = (tit, ...nombres) => { for (const n of nombres){ const i = tit.findIndex(t => t === n || t.startsWith(n)); if (i >= 0) return i; } return -1; };
  function tipo(tit){
    if (tit[0] === 'marcasfoco') return 'marcasfoco';
    if (col(tit, 'articulo c/ referencia', 'articulo') >= 0 && col(tit, 'ventas') >= 0 && col(tit, 'subcliente') >= 0) return 'ventas';
    if (col(tit, 'latitud') >= 0 && col(tit, 'longitud') >= 0) return 'gps';
    if (col(tit, 'cartera') >= 0 && col(tit, 'subcliente') >= 0 && col(tit, 'date', 'fecha') >= 0 && col(tit, 'tipo') >= 0) return 'marcaciones';
    if (col(tit, 'vendedor') >= 0 && col(tit, 'desc visita') >= 0 && col(tit, 'subcliente') >= 0) return 'ruteo';
    if (col(tit, 'subcliente') >= 0 && col(tit, 'pm') >= 0 && col(tit, 'lp') >= 0) return 'clientes';
    return 'otro';
  }

  // ---- fechas de Excel (número de serie) → 'AAAA-MM-DD' y 'HH:MM' ----
  function fechaHora(v){
    if (v == null || v === '') return null;
    if (typeof v === 'number'){
      const ms = Math.round((v - 25569) * 864e5), d = new Date(ms);
      return {f: d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()), h: p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes())};
    }
    if (v instanceof Date) return {f: v.getFullYear() + '-' + p2(v.getMonth() + 1) + '-' + p2(v.getDate()), h: p2(v.getHours()) + ':' + p2(v.getMinutes())};
    const s = String(v).trim();
    let m = s.match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
    if (m) return {f: `${m[1]}-${m[2]}-${m[3]}`, h: m[4] ? p2(m[4]) + ':' + m[5] : ''};
    m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
    if (m) return {f: `${m[3]}-${p2(m[2])}-${p2(m[1])}`, h: m[4] ? p2(m[4]) + ':' + m[5] : ''};
    return null;
  }

  // ---- claves de un cliente para cruzar ruteo, GPS y marcaciones ----
  // "12485-309-COMERCIAL EL CACIQUE - LUQUE (4317-1)" → código 12485-309, código del cliente 4317-1 y nombre
  function claves(sub){
    const s = String(sub || '').trim(), k = [];
    const m = s.match(/^(\d+-\d+)-(.*)$/); const cod = m ? m[1] : '', resto = m ? m[2] : s;
    const par = resto.match(/\((\d+-\d+)\)\s*$/);
    const nombre = norm(resto.replace(/\(\d+-\d+\)\s*$/, '')).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (cod) k.push('c:' + cod); if (par) k.push('c:' + par[1]); if (nombre) k.push('n:' + nombre);
    return {cod, nombre: resto.replace(/\(\d+-\d+\)\s*$/, '').trim(), k};
  }

  function leerRuteo(h){
    const t = h.tit, iV = col(t, 'vendedor'), iD = col(t, 'desc visita'), iC = col(t, 'ciudad'), iS = col(t, 'subcliente'), iN = col(t, 'desc vendedor'), iX = col(t, 'excluir');
    const out = [];
    h.filas.forEach(f => {
      const vc = String(f[iV] || '').trim(); if (!vc) return;
      if (iX >= 0 && /^s/i.test(String(f[iX] || ''))) return;
      const dtxt = norm(f[iD]); const dia = Object.keys(DIAS).find(d => dtxt.startsWith(d));
      const desc = String(f[iN] || ''), mm = desc.match(/^[A-Z]{2}\d+-(.*?)\s*(?:\((.*)\))?\s*$/i);
      const cl = claves(f[iS]);
      out.push({vc, vn: mm ? mm[1].trim() : desc, zona: mm && mm[2] ? mm[2].trim() : '', dia: dia ? DIAS[dia] : -1, ciudad: String(f[iC] || '').trim(), sub: String(f[iS] || '').trim(), cod: cl.cod, nombre: cl.nombre, k: cl.k});
    });
    return out;
  }
  function leerGps(h){
    const t = h.tit, iS = col(t, 'primera fecha', 'subcliente', 'cod_desc'), iLa = col(t, 'latitud'), iLo = col(t, 'longitud');
    const m = new Map();
    h.filas.forEach(f => {
      const la = parseFloat(String(f[iLa] || '').trim()), lo = parseFloat(String(f[iLo] || '').trim());
      if (!isFinite(la) || !isFinite(lo) || !la || !lo) return;
      claves(f[iS]).k.forEach(k => { if (!m.has(k)) m.set(k, [la, lo]); });
    });
    return m;
  }
  function leerMarcas(h){
    const t = h.tit, iC = col(t, 'cartera'), iN = col(t, 'nombre'), iD = col(t, 'date', 'fecha'), iS = col(t, 'subcliente'), iP = col(t, 'spv', 'supervisor'), iT = col(t, 'tipo'), iA = col(t, 'fec_asistencia'), iH = col(t, 'primera fecha');
    const out = [];
    h.filas.forEach(f => {
      const vc = String(f[iC] || '').trim(); if (!vc) return;
      const d = fechaHora(f[iD]); if (!d) return;
      const a = fechaHora(f[iA]); let hora = a && a.f === d.f ? a.h : '';
      if (!hora && iH >= 0 && typeof f[iH] === 'number') { const x = fechaHora(f[iH] % 1); hora = x ? x.h : ''; }
      const cl = claves(f[iS]);
      out.push({vc, quien: String(f[iN] || '').trim(), f: d.f, sub: String(f[iS] || '').trim(), nombre: cl.nombre, k: cl.k, spv: String(f[iP] || '').trim(), tipo: String(f[iT] || '').trim().toUpperCase().charAt(0), h: hora});
    });
    return out;
  }

  // ---- Maestro de clientes: código, PM (perfil del cliente) y LP (listado de precios) ----
  function leerClientes(h){
    const t = h.tit, iS = col(t, 'subcliente'), iP = col(t, 'pm'), iL = col(t, 'lp');
    const txt = v => v == null ? '' : String(v).trim();
    const m = new Map();
    h.filas.forEach(f => {
      const cl = claves(f[iS]); if (!cl.cod) return;
      const d = {cod: cl.cod, pm: txt(f[iP]), lp: txt(f[iL])};
      cl.k.forEach(k => { if (!m.has(k)) m.set(k, d); });
    });
    return m;
  }

  // ---- Marcas foco (Excel "Marcas Focos - Sugerido - Direccionamiento"): canal MAYORISTAS ----
  function leerMarcasFoco(mf){
    // Sugerido: columnas del bloque "MODERNO MAYORISTAS" (segmento 1 y 2: pedido por check out y góndola)
    const S = mf.sug, t = S.tit, arriba = S.arriba || [];
    let iMay = -1; arriba.forEach(f => (f || []).forEach((v, i) => { if (iMay < 0 && /mayorista/i.test(String(v || ''))) iMay = i; }));
    const iM = col(t, 'marca'), iC = col(t, 'categoria'), iA = col(t, 'cod_articulo'), iB = col(t, 'cod_barra'), iD = col(t, 'desc_articulo'), iR = col(t, 'referencia');
    const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
    const sug = [];
    S.filas.forEach(f => {
      const cod = String(f[iA] == null ? '' : f[iA]).trim(); if (!/^\d+$/.test(cod)) return;
      const crudo = iMay >= 0 ? [0, 1, 2, 3].map(j => { const v = f[iMay + j]; return v === '' || v == null ? '' : isFinite(parseFloat(v)) ? parseFloat(v) : v; }) : ['', '', '', ''];
      const q = crudo.map(num);
      sug.push({orig: [f[iM], f[iC], f[iA], f[iB], f[iD], f[iR]].map(v => v == null ? '' : v).concat(crudo), marca: String(f[iM] || '').replace(/^\d+\s*-\s*/, '').trim(), cat: String(f[iC] || '').replace(/^\d+\s*-\s*/, '').trim(), cod, barra: String(f[iB] || ''), desc: String(f[iD] || '').trim(), ref: String(f[iR] || '').trim(), seg: {1: {co: q[0], g: q[1]}, 2: {co: q[2], g: q[3]}}});
    });
    // Direccionamiento: marca (fila sin datos) y sus categorías con ubicación, participación, criterio y espacio extra
    const T = mf.dir.tit, iN = col(T, 'marcas / categorias'), iU = col(T, 'ubicacion'), iP = col(T, 'participacion'), iK = col(T, 'criterio'), iE = col(T, 'espacio extra');
    const dir = []; let marca = '';
    mf.dir.filas.forEach(f => {
      const n = String(f[iN] || '').trim(); if (!n) return;
      const u = String(f[iU] || '').trim();
      if (!u){ if (!/^(menoyo aderezos)$/i.test(n)) marca = n; return; }
      dir.push({marca, cat: n, ubic: u, part: String(f[iP] || '').trim(), crit: String(f[iK] || '').trim(), extra: String(f[iE] || '').trim()});
    });
    return {sug, dir};
  }
  // ---- Ventas por cliente y artículo (para saber qué marcas y artículos ya compra) ----
  const MESES_V = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function leerVentas(h){
    const t = h.tit, iS = col(t, 'subcliente'), iA = col(t, 'articulo c/ referencia', 'articulo'), iY = col(t, 'ano', 'año'), iM = col(t, 'desc_mes', 'mes'), iV = col(t, 'ventas'), iP = col(t, 'pm');
    const porCli = new Map(); let ult = '';
    h.filas.forEach(f => {
      const y = parseInt(f[iY]), m = MESES_V.indexOf(norm(f[iM]).replace('setiembre', 'septiembre')); if (!y || m < 0) return;
      const ym = y + '-' + String(m + 1).padStart(2, '0'); if (ym > ult) ult = ym;
      const cl = claves(f[iS]), cod = (String(f[iA] || '').match(/^\s*(\d+)/) || [])[1]; if (!cod) return;
      const k = cl.k[0]; if (!porCli.has(k)) porCli.set(k, {k: cl.k, pm: String(f[iP] || ''), art: new Map()});
      const c = porCli.get(k), v = parseFloat(f[iV]) || 0;
      if (v > 0) c.art.set(cod, (c.art.get(cod) || '') > ym ? c.art.get(cod) : ym);
    });
    return {porCli: [...porCli.values()], ult};
  }

  // ---- todo junto ----
  let cache = null;
  async function cargar(progreso){
    if (cache) return cache;
    cache = (async () => {
      const lista = await listar();
      const leidos = [];
      let n = 0;
      for (const f of lista){
        try { const h = await hoja(f); leidos.push({f, h, t: tipo(h.tit)}); } catch(e){ console.warn(e); }
        progreso && progreso(++n / lista.length);
      }
      const masNuevo = async t => {
        const xs = leidos.filter(x => x.t === t); if (xs.length < 2) return xs[0] || null;
        const fs = await Promise.all(xs.map(x => fechaDe(x.f)));
        let mejor = 0; fs.forEach((d, i) => { if ((d || x0(xs[i].f.name)) > (fs[mejor] || x0(xs[mejor].f.name))) mejor = i; });
        return xs[mejor];
      };
      const x0 = n => n;   // sin fecha: se compara por nombre
      const rx = await masNuevo('ruteo'), gx = await masNuevo('gps'), cx = await masNuevo('clientes');
      const clientes = cx ? leerClientes(cx.h) : new Map();
      const ruteo = rx ? leerRuteo(rx.h) : [];
      const gps = gx ? leerGps(gx.h) : new Map();
      // marcaciones: por cada mes, el Excel que trae la fecha más nueva de ese mes
      const porMes = new Map();
      leidos.filter(x => x.t === 'marcaciones').forEach(x => {
        const regs = leerMarcas(x.h), meses = new Map();
        regs.forEach(r => { const m = r.f.slice(0, 7); if (!meses.has(m)) meses.set(m, []); meses.get(m).push(r); });
        meses.forEach((rs, m) => { const max = rs.reduce((a, r) => r.f > a ? r.f : a, ''); const ya = porMes.get(m); if (!ya || max > ya.max || (max === ya.max && rs.length > ya.rs.length)) porMes.set(m, {max, rs, de: x.f.name}); });
      });
      const marcas = [...porMes.values()].reduce((a, v) => a.concat(v.rs), []);
      const mfx = leidos.filter(x => x.t === 'marcasfoco').pop(), vx = await masNuevo('ventas');
      const marcasFoco = mfx ? leerMarcasFoco(mfx.h.mf) : null, ventas = vx ? leerVentas(vx.h) : null;
      return {ruteo, gps, marcas, marcasFoco, ventas, clientes, archivos: {clientes: cx && cx.f.name, ruteo: rx && rx.f.name, gps: gx && gx.f.name, marcas: [...porMes.entries()].map(([m, v]) => m + ': ' + v.de), marcasFoco: mfx && mfx.f.name, ventas: vx && vx.f.name}};
    })();
    cache.catch(() => { cache = null; });
    return cache;
  }
  window.Datos = {cargar, claves, norm};
})();
