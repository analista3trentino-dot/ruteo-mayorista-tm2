// =====================================================================
//  LISTA DE PRECIOS · Canal Mayorista TM2
// ---------------------------------------------------------------------
//  CÓMO ACTUALIZAR: exportá del sistema el listado de precios y subilo a
//  GitHub, a la carpeta "datos", con el nombre que traiga (ej. "LP ...").
//  La app reconoce sola de qué lista es cada fila (columna cod_lista_precio)
//  y usa el archivo más nuevo de cada lista.
//
//  El Excel tiene que tener estas columnas (como el listado del sistema):
//  cod_articulo, desc_articulo, referencia, cod_lista_precio,
//  precio_unitario, precio_caja (y opcional cod_barra)
// =====================================================================
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const norm = s => String(s == null ? '' : s).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim();
  const normc = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const gs = n => (n == null || isNaN(n)) ? '—' : Math.round(n).toLocaleString('es-PY');
  const num = v => {
    const t = String(v == null ? '' : v).trim(); if (!t) return null;
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    const n = Number(t.replace(/[^\d,-]/g, '').replace(',', '.'));
    return isNaN(n) ? null : n;
  };
  const POR_PAGINA = 60;
  const ES_PRECIO = n => /^lpp?[\s_-]|precio|listado|^lista[\s_-]/.test(String(n || '').toLowerCase());

  // ---- dónde están los archivos (igual que datos.js) ----
  function repo(){
    const h = location.hostname, m = h.match(/^([\w-]+)\.github\.io$/);
    if (m){ const r = location.pathname.split('/').filter(Boolean)[0]; return {owner: m[1], repo: r}; }
    return (window.REPO_LOCAL || null);
  }
  async function listar(){
    const r = repo();
    const deIndice = async () => { const x = await fetch('datos/indice.json', {cache: 'no-cache'}); if (!x.ok) throw new Error('sin índice'); return (await x.json()).map(n => typeof n === 'string' ? {name: n, sha: n} : n); };
    if (!r) return deIndice();
    try {
      const x = await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/datos`, {cache: 'no-cache'});
      if (!x.ok) throw new Error('GitHub ' + x.status);
      return (await x.json()).filter(f => f.type === 'file' && /\.(xlsx|xls)$/i.test(f.name)).map(f => ({name: f.name, sha: f.sha}));
    } catch (e){
      try { const l = JSON.parse(localStorage.getItem('tm2_lista') || 'null'); if (l && l.length) return l; } catch(_){}
      return deIndice();
    }
  }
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
  // Lee un Excel de precios: encuentra la fila de títulos y devuelve {filas, idx}
  async function leer(f){
    let r = await fetch('datos/' + encodeURIComponent(f.name), {cache: 'force-cache'});
    if (!r.ok) r = await fetch('datos/' + encodeURIComponent(f.name), {cache: 'reload'});
    if (!r.ok) throw new Error('No se pudo bajar ' + f.name);
    const buf = new Uint8Array(await r.arrayBuffer());
    const wb = XLSX.read(buf, {type: 'array'});
    const ws = wb.Sheets[wb.SheetNames[0]];
    const filas = XLSX.utils.sheet_to_json(ws, {header: 1, raw: true, defval: null});
    for (let i = 0; i < Math.min(15, filas.length); i++){
      const t = (filas[i] || []).map(normc);
      if (t.some(x => x === 'cod_articulo' || x.replace(/ /g, '_') === 'cod_articulo')){
        const idx = {}; t.forEach((x, j) => { idx[x.replace(/ /g, '_')] = j; });
        return {idx, filas: filas.slice(i + 1).filter(x => x && x.some(v => v != null && v !== ''))};
      }
    }
    const e = new Error('Sin columnas de precios'); e.formato = true; throw e;
  }

  // ---- Stock (lee el reporte de stock de la app TR1, por el mismo origen) ----
  const Stock = (function () {
    const TR1_REPO = 'ruteo-app-mariza';
    const ES_STOCK = n => /stock|existencia/i.test(n) || /\.pdf$/i.test(n);
    const owner = () => { const m = location.hostname.match(/^([\w-]+)\.github\.io$/); return m ? m[1] : (window.TR1_OWNER || 'analista3trentino-dot'); };
    const baseTR1 = () => (/\.github\.io$/i.test(location.hostname)) ? (location.origin + '/' + TR1_REPO) : (window.TR1_BASE || ('/' + TR1_REPO));
    const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    let libPdf = null;
    function cargarPdf(){
      if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
      if (libPdf) return libPdf;
      libPdf = new Promise((ok, mal) => {
        const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js';
        s.onload = () => { if (!window.pdfjsLib) return mal(new Error('pdf')); window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(window.pdfjsLib); };
        s.onerror = () => { libPdf = null; mal(new Error('pdf')); };
        document.head.appendChild(s);
      });
      return libPdf;
    }
    function cant(t){ t = String(t).trim(); if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return +t.replace(/[.,]/g, ''); return +t.replace(/\./g, '').replace(',', '.') || 0; }
    async function leerPdf(buf){
      const pdfjs = await cargarPdf();
      const doc = await pdfjs.getDocument({data: new Uint8Array(buf.slice(0))}).promise;
      const out = {};
      for (let p = 1; p <= doc.numPages; p++){
        const page = await doc.getPage(p), tc = await page.getTextContent();
        const ancho = page.view ? page.view[2] : 600;
        const its = tc.items.map(i => ({s: String(i.str || '').trim(), x: i.transform[4], y: i.transform[5]})).filter(i => i.s);
        const arts = its.filter(i => /^\d+-\S/.test(i.s) && i.x < ancho * 0.6);
        const cants = its.filter(i => /^-?\d[\d.,]*$/.test(i.s) && i.x > ancho * 0.6);
        const usadas = new Set();
        arts.forEach(a => { let mejor = -1, dist = 15; cants.forEach((c, k) => { if (usadas.has(k)) return; const d = Math.abs(c.y - a.y); if (d < dist){ dist = d; mejor = k; } }); if (mejor < 0) return; usadas.add(mejor); const m = a.s.match(/^(\d+)-/); if (!m) return; const cod = m[1]; out[cod] = (out[cod] || 0) + cant(cants[mejor].s); });
      }
      return out;
    }
    function leerExcel(buf){
      const wb = XLSX.read(new Uint8Array(buf), {type: 'array'});
      const nm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
      for (const sn of wb.SheetNames){
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header: 1, raw: true, defval: null, blankrows: false});
        for (let i = 0; i < Math.min(rows.length, 30); i++){
          const h = (rows[i] || []).map(nm);
          const cC = h.findIndex(x => x === 'codigo' || x === 'cod articulo' || x === 'cod'), cQ = h.findIndex(x => /^cant|stock|existencia|saldo/.test(x));
          if (cC < 0 || cQ < 0) continue;
          const out = {};
          for (let k = i + 1; k < rows.length; k++){ const r = rows[k]; if (!r || r[cC] == null) continue; const c = String(r[cC]).trim().replace(/-.*$/, ''); if (!/^\d+$/.test(c)) continue; const q = typeof r[cQ] === 'number' ? r[cQ] : cant(r[cQ]); out[c] = (out[c] || 0) + q; }
          return out;
        }
      }
      return null;
    }
    async function fechaCommit(name){
      const k = 'tm2_stf_' + name; try { const c = localStorage.getItem(k); if (c) return c; } catch(e){}
      try { const x = await fetch(`https://api.github.com/repos/${owner()}/${TR1_REPO}/commits?per_page=1&path=${encodeURIComponent('datos/' + name)}`); const j = await x.json(); const d = (j[0] && j[0].commit && j[0].commit.committer.date) || ''; if (d) try { localStorage.setItem(k, d); } catch(e){} return d; } catch(e){ return ''; }
    }
    const S = { listo: false, cargando: null, minimo: (typeof window.STOCK_MINIMO !== 'undefined' ? +window.STOCK_MINIMO : 1000), actual: null, archivo: '', fecha: '',
      de: cod => S.listo ? (S.actual[String(cod)] || 0) : null,
      cargar(){
        if (S.cargando) return S.cargando;
        S.cargando = (async () => {
          let lista;
          try { const x = await fetch(`https://api.github.com/repos/${owner()}/${TR1_REPO}/contents/datos`, {cache: 'no-cache'}); if (!x.ok) throw 0; lista = (await x.json()).filter(f => f.type === 'file' && ES_STOCK(f.name)).map(f => ({name: f.name, sha: f.sha})); }
          catch(e){ return; }
          if (!lista.length) return;
          for (const f of lista) f.fecha = await fechaCommit(f.name);
          lista.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
          for (const f of lista){
            try {
              const k = 'tm2_stk_' + f.sha; let items = null;
              try { const c = JSON.parse(localStorage.getItem(k) || 'null'); if (c) items = c; } catch(_){}
              if (!items){
                const r = await fetch(baseTR1() + '/datos/' + encodeURIComponent(f.name), {cache: 'force-cache'});
                if (!r.ok) continue;
                const buf = await r.arrayBuffer();
                const esPdf = /\.pdf$/i.test(f.name) || new TextDecoder().decode(new Uint8Array(buf.slice(0, 5))) === '%PDF-';
                items = esPdf ? await leerPdf(buf) : leerExcel(buf);
                if (items && Object.keys(items).length){ try { localStorage.setItem(k, JSON.stringify(items)); } catch(_){} }
              }
              if (items && Object.keys(items).length){ S.actual = items; S.archivo = f.name; S.fecha = f.fecha; S.listo = true; return; }
            } catch(e){ /* probar el siguiente */ }
          }
        })();
        return S.cargando;
      }
    };
    return S;
  })();
  function chipStock(cod){
    if (!Stock.listo) return '';
    const q = Stock.de(cod); if (q == null) return '';
    if (q >= Stock.minimo) return `<span class="lp-stock ok">Stock ${gs(q)}</span>`;
    if (q > 0) return `<span class="lp-stock bajo">Stock bajo · ${gs(q)}</span>`;
    return `<span class="lp-stock no">Sin stock</span>`;
  }
  function pedirStock(){ if (!Stock.listo) Stock.cargar().then(() => { const v = $('lpSheet'); if (v && !v.hidden) pintar(); }); }

  // ---- Datos ----
  let productos = null, cargando = null, error = '', sinRed = false;
  let LISTAS = [];   // [{id, fecha, archivo}]
  let filtro = { q: '' }, mostrados = POR_PAGINA;

  function cargar(){
    if (productos || cargando) return cargando;
    sinRed = false;
    cargando = (async () => {
      let fs;
      try { fs = (await listar()).filter(f => ES_PRECIO(f.name)); }
      catch (e){ sinRed = true; cargando = null; pintar(); return; }
      if (!fs.length){ productos = []; error = ''; cargando = null; pintar(); return; }
      // del más nuevo al más viejo
      for (const f of fs) f.fecha = await fechaDe(f);
      fs.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
      const tomadas = new Map();   // lista -> {filas, fecha, archivo}
      const fallas = [];
      for (const f of fs){
        let d;
        try { d = await leer(f); }
        catch (e){ if (e && e.formato) continue; sinRed = true; fallas.push(f.name); continue; }
        const porLista = new Map();
        d.filas.forEach(row => {
          const lp = String(row[d.idx['cod_lista_precio']] == null ? '' : row[d.idx['cod_lista_precio']]).trim() || 'Lista';
          if (!porLista.has(lp)) porLista.set(lp, []);
          porLista.get(lp).push({
            cod: String(row[d.idx['cod_articulo']] == null ? '' : row[d.idx['cod_articulo']]).trim(),
            desc: row[d.idx['desc_articulo']] || '',
            ref: row[d.idx['referencia']] || '',
            barra: String(row[d.idx['cod_barra']] || '').replace(/[^\d]/g, ''),
            u: num(row[d.idx['precio_unitario']]),
            c: num(row[d.idx['precio_caja']])
          });
        });
        porLista.forEach((rs, lp) => { if (!tomadas.has(lp)) tomadas.set(lp, {filas: rs, fecha: f.fecha ? new Date(f.fecha) : null, archivo: f.name}); });
      }
      LISTAS = [...tomadas.keys()].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b))
        .map(id => ({id, fecha: tomadas.get(id).fecha, archivo: tomadas.get(id).archivo}));
      const map = new Map();
      LISTAS.forEach(L => tomadas.get(L.id).filas.forEach(r => {
        if (!r.cod) return;
        let p = map.get(r.cod);
        if (!p){ p = {cod: r.cod, desc: r.desc, ref: r.ref, barra: r.barra, precios: {}, busca: norm(r.desc + ' ' + r.ref + ' ' + r.cod + ' ' + r.barra)}; map.set(r.cod, p); }
        p.precios[L.id] = {u: r.u, c: r.c};
      }));
      productos = [...map.values()];
      if (!productos.length) error = sinRed ? '' : 'Todavía no se subió una lista de precios.';
      else error = fallas.length ? 'Algunas listas no se pudieron leer.' : '';
      if (!productos.length && sinRed) productos = null;
      cargando = null; pintar();
    })();
    return cargando;
  }

  // ---- Pantalla ----
  let armado = false;
  let modo = { lista: null, cliente: null, scroll: 0 };
  function armar(){
    if (armado) return; armado = true;
    const v = document.createElement('div');
    v.id = 'lpSheet'; v.className = 'lp-sheet'; v.hidden = true;
    v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Lista de precios del cliente');
    document.body.appendChild(v);
    v.innerHTML = `
      <div class="lp-wrap">
        <div class="lp-top">
          <button type="button" class="lp-volver" id="lpVolver" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
          <div class="lp-cli" id="lpCli"></div>
        </div>
        <div class="lp-head"><p id="pvResumen">Cargando precios…</p></div>
        <div class="lp-sticky">
          <div class="lp-search">
            <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input id="pvBuscar" type="text" placeholder="Producto o código" autocomplete="off" aria-label="Buscar producto" enterkeyhint="search" />
            <button class="lp-x" id="pvLimpiar" type="button" aria-label="Borrar búsqueda">✕</button>
          </div>
        </div>
        <div id="pvLista" class="lp-list"></div>
      </div>`;
    let t = null;
    $('pvBuscar').addEventListener('input', e => { clearTimeout(t); const val = e.target.value; t = setTimeout(() => { filtro.q = norm(val); mostrados = POR_PAGINA; pintar(); }, 140); });
    $('pvLimpiar').onclick = () => { $('pvBuscar').value = ''; filtro.q = ''; mostrados = POR_PAGINA; pintar(); $('pvBuscar').focus(); };
    $('lpVolver').onclick = () => history.state && history.state.lp ? history.back() : cerrar();
    window.addEventListener('popstate', () => { if (!$('lpSheet').hidden) cerrar(); });
  }
  function cerrar(){
    const v = $('lpSheet'); if (!v || v.hidden) return;
    v.hidden = true; document.body.classList.remove('lp-abierta');
    window.scrollTo({top: modo.scroll || 0});
  }
  function abrirCliente(cli){
    armar();
    modo = { lista: cli.lp ? String(cli.lp).trim() : null, cliente: cli, scroll: window.scrollY };
    filtro = { q: '' }; mostrados = POR_PAGINA; $('pvBuscar').value = '';
    $('lpCli').innerHTML = `<b>${esc(cli.nombre)}</b><div class="lp-tags">${cli.codigo ? `<span class="lp-cod">${esc(cli.codigo)}</span>` : ''}<span class="lp-tag lp">Usa LP ${esc(cli.lp || '—')}</span><span class="lp-tag pm">PM ${esc(cli.pm || '—')}</span></div>${window.Ultima && cli.codigo ? window.Ultima.html(cli.codigo, cli.alias) : ''}`;
    const v = $('lpSheet'); v.hidden = false; v.scrollTop = 0;
    document.body.classList.add('lp-abierta');
    try { history.pushState({lp: 1}, ''); } catch (e){}
    pintar(); cargar(); pedirStock();
  }

  const listasVis = () => modo.lista ? LISTAS.filter(L => L.id === modo.lista) : LISTAS;
  const conPrecio = () => { const ls = listasVis(); return productos.filter(p => ls.some(L => p.precios[L.id])); };
  function filtrar(){
    const palabras = filtro.q ? filtro.q.split(' ') : [];
    return conPrecio().filter(p => palabras.every(w => p.busca.includes(w)));
  }
  function resaltar(texto){
    const t = String(texto == null ? '' : texto);
    if (!filtro.q) return esc(t);
    const base = t.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const mk = new Array(t.length).fill(false);
    filtro.q.split(' ').forEach(w => { if (!w) return; let i = base.indexOf(w); while (i >= 0){ for (let k = i; k < i + w.length; k++) mk[k] = true; i = base.indexOf(w, i + w.length); } });
    let out = '', dentro = false;
    for (let i = 0; i < t.length; i++){ if (mk[i] && !dentro){ out += '<mark>'; dentro = true; } if (!mk[i] && dentro){ out += '</mark>'; dentro = false; } out += esc(t[i]); }
    return out + (dentro ? '</mark>' : '');
  }
  function filaHtml(p){
    const precios = listasVis().map(L => { const pr = p.precios[L.id]; return pr ? `<div class="lp-price"><b>${gs(pr.u)}</b><span>caja ${gs(pr.c)}</span></div>` : `<div class="lp-price none"><b>—</b><span>sin precio</span></div>`; }).join('');
    return `<article class="lp-item">
      <div class="lp-info"><div class="lp-desc">${resaltar(p.desc)}</div>
        <div class="lp-meta">${chipStock(p.cod)}<span class="lp-ref">${resaltar(p.ref)}</span><span class="lp-pcod">${resaltar(p.cod)}</span></div></div>
      ${precios}</article>`;
  }
  function pintar(){
    if (!armado) return;
    const lista = $('pvLista');
    $('pvLimpiar').classList.toggle('show', !!filtro.q);
    if (!productos && !cargando && sinRed){
      $('pvResumen').textContent = 'No se pudieron descargar los precios.';
      lista.innerHTML = `<div class="lp-state"><b>No se pudo conectar</b><span>Parece que la señal está débil. Revisá la conexión y volvé a intentar.</span><button type="button" class="lp-btn" id="pvReintentar">Reintentar</button></div>`;
      $('pvReintentar').onclick = () => { productos = null; cargando = null; cargar(); pintar(); };
      return;
    }
    if (!productos){ $('pvResumen').textContent = 'Cargando precios…'; lista.innerHTML = `<div class="lp-state"><b>Cargando precios…</b></div>`; return; }
    if (!productos.length){ $('pvResumen').textContent = ''; lista.innerHTML = `<div class="lp-state"><b>No hay lista de precios para mostrar</b><span>Subí a la carpeta datos el listado de precios del sistema.</span></div>`; return; }
    const LV = listasVis();
    if (modo.lista && !LV.length){
      $('pvResumen').textContent = '';
      lista.innerHTML = `<div class="lp-state"><b>La lista LP ${esc(modo.lista)} no está cargada</b><span>Por ahora la app tiene: ${LISTAS.map(L => 'LP ' + esc(L.id)).join(', ') || 'ninguna'}. Para ver esta lista, subí el listado ${esc(modo.lista)}.</span></div>`;
      return;
    }
    const res = filtrar();
    const fTxt = LV.filter(L => L.fecha).map(L => `LP ${esc(L.id)} actualizada el ${L.fecha.toLocaleDateString('es-PY', {day: 'numeric', month: 'short', year: 'numeric'})}`);
    if (Stock.listo && Stock.fecha){ try { fTxt.push(`Stock al ${new Date(Stock.fecha).toLocaleDateString('es-PY', {day: 'numeric', month: 'short', year: 'numeric'})}`); } catch(e){} }
    $('pvResumen').innerHTML = `${conPrecio().length.toLocaleString('es-PY')} productos, en guaraníes por unidad y por caja.${fTxt.length ? `<br><span class="lp-fecha">${fTxt.join(' · ')}</span>` : ''}`;
    if (!res.length){
      lista.innerHTML = `<div class="lp-state"><b>No hay productos con "${esc($('pvBuscar').value.trim())}"</b><span>Probá con otra palabra, el código o el código de barras.</span><button type="button" class="lp-btn" id="pvReset">Ver todos</button></div>`;
      $('pvReset').onclick = () => { $('pvBuscar').value = ''; filtro = {q: ''}; mostrados = POR_PAGINA; pintar(); };
      return;
    }
    const vis = res.slice(0, mostrados);
    lista.innerHTML = vis.map(filaHtml).join('') + (res.length > mostrados ? `<button type="button" class="lp-more" id="pvMas">Mostrar más (${(res.length - mostrados).toLocaleString('es-PY')} restantes)</button>` : '');
    const mas = $('pvMas'); if (mas) mas.onclick = () => { mostrados += POR_PAGINA * 2; pintar(); };
    document.documentElement.style.setProperty('--lp-n', LV.length || 1);
  }

  window.Precios = { asegurar(){ return productos ? Promise.resolve() : (cargar() || Promise.resolve()); }, lista: () => productos, stock: () => Stock, abrirCliente, cerrar, mostrar(){ armar(); pintar(); cargar(); pedirStock(); } };
})();
