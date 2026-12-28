// =====================================================================
//  FICHA DEL CLIENTE (canal mayorista) · mismo modelo que la ficha TOP de TR1
//  Ampliación: surtido de las marcas que ya compra (qué artículos le faltan).
//  Reposición: foto de la góndola de cada marca·categoría + control de
//  ubicación y participación (según "Direccionamiento", canal mayoristas).
//  Ingreso: sugerido de las marcas que todavía no compra.
//  Solo las supervisoras (y la vista general) pueden descargar el sugerido en Excel.
// =====================================================================
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const tit = s => String(s || '').toLowerCase().replace(/(^|[\s.(/-])([a-záéíóúñü])/g, (a, b, c) => b + c.toUpperCase());
  const toks = s => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(t => t && !['listo', 'de', 'y', 'la', 'el'].includes(t)).map(t => t.replace(/s$/, '').slice(0, 6));
  const sinMarca = (cat, m) => { const c = String(cat || '').trim(), r = c.replace(new RegExp('^' + String(m).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), ''); return r || c; };
  const mismaMarca = (a, b) => { const x = toks(a), y = toks(b); return x.some(t => y.includes(t)); };
  const sigla = m => String(m).split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase();
  const BC = ['#C8102E', '#0077C8', '#F28C00', '#4C7A2E', '#5B3F99', '#D4371C', '#1F6FB2', '#6B3A1E', '#2E8B57', '#E5007E', '#B5651D', '#7A1F4B'];
  const color = m => { let h = 0; for (const ch of norm(m)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return BC[h % BC.length]; };
  const CAM = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const XLS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 13l4 5M13 13l-4 5"/></svg>';
  let D = null;

  // ------ imágenes de marcas y productos (misma carpeta de Drive que TR1) ------
  const IMG = {marca: {}, prod: {}};
  const urlImg = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w || 300}`;
  function cargarImagenes(){
    const url = typeof FOTOS_URL !== 'undefined' ? String(FOTOS_URL).trim() : '', carpeta = typeof MARCAS_CARPETA !== 'undefined' ? String(MARCAS_CARPETA).trim() : '';
    if (!url || !carpeta || !D || !D.marcasFoco) return;
    const cods = new Set(D.marcasFoco.sug.map(a => a.cod)), marcas = [...new Set(D.marcasFoco.sug.map(a => a.marca))];
    const K = 'tm2_imgMarcas', usar = lista => {
      (lista || []).forEach(f => {
        const n = norm(f.n.replace(/\.[a-z0-9]+$/i, '')), m = n.match(/^(\d{2,6})\b/);
        if (m && cods.has(m[1])){ IMG.prod[m[1]] = f.id; return; }
        const donde = n + ' ' + norm(f.c || '');
        const marca = marcas.find(x => donde.includes(norm(x)) || donde.replace(/ /g, '').includes(norm(x).replace(/ /g, '')));
        if (marca && !IMG.marca[marca]) IMG.marca[marca] = f.id;
      });
    };
    let c = null; try { c = JSON.parse(localStorage.getItem(K) || 'null'); } catch(e){}
    if (c && c.l) usar(c.l);
    if (c && Date.now() - c.t < 6 * 3600e3) return;
    fetch(url + '?' + new URLSearchParams({clave: typeof FOTOS_CLAVE !== 'undefined' ? FOTOS_CLAVE : '', accion: 'marcas', carpeta}), {redirect: 'follow'})
      .then(r => r.json()).then(j => { if (j && j.ok && j.archivos){ IMG.marca = {}; IMG.prod = {}; usar(j.archivos); try { localStorage.setItem(K, JSON.stringify({t: Date.now(), l: j.archivos})); } catch(e){} if (F) pintarCuerpo(); } }).catch(() => {});
  }
  const logo = m => IMG.marca[m]
    ? `<span class="tf-logo img"><img src="${urlImg(IMG.marca[m], 160)}" alt="" loading="lazy" onerror="this.parentNode.classList.remove('img');this.parentNode.style.setProperty('--bc','${color(m)}');this.parentNode.textContent='${esc(sigla(m))}'"></span>`
    : `<span class="tf-logo" style="--bc:${color(m)}">${esc(sigla(m))}</span>`;
  function fotoProd(a, chico){
    const id = IMG.prod[a.cod] || IMG.marca[a.marca];
    if (id) return `<span class="tf-fotop img${chico ? ' chico' : ''}"><img src="${urlImg(id, 300)}" alt="" loading="lazy"></span>`;
    return chico ? '' : `<span class="tf-fotop" style="--bc:${color(a.marca)}">${esc(String(a.marca).toUpperCase())}</span>`;
  }

  // ------ qué le corresponde a este cliente ------
  const ventasDe = c => D && D.ventas ? D.ventas.porCli.find(x => x.k.some(k => c.k.includes(k))) : null;
  const segDe = c => { const v = ventasDe(c); return v && /^12\.1/.test(v.pm) ? 1 : 2; };
  function datosCliente(c){
    const mf = D && D.marcasFoco; if (!mf) return null;
    const v = ventasDe(c), ult = D.ventas ? D.ventas.ult : '';
    const desde = ult ? (() => { const [y, m] = ult.split('-').map(Number); const d = new Date(y, m - 6, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })() : '';
    const compra = new Set(); if (v) v.art.forEach((ym, cod) => { if (ym >= desde) compra.add(cod); });
    const seg = segDe(c), hay = a => a.seg[seg].g || a.seg[seg].co;
    const pm = (v && v.pm) || c.pm || '';
    const nn = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
    const mm = (m1, m2) => mismaMarca(m1, m2) || nn(m1) === nn(m2);

    // === Lo que mostrás sale de lo que ELEGISTE en el árbol de marcas (por cliente o por su PM) ===
    const reglas = D.marcasCliente ? D.marcasCliente(c.cod, pm) : [];
    const acc = r => nn(r.accion);
    const quit = new Set(reglas.filter(r => acc(r).startsWith('QUITAR')).map(r => nn(r.marca) + '|' + nn(r.cat)));

    // Ampliación: marca·categoría elegidas con Acción "Ampliar" (muestra los productos que le faltan del surtido)
    const amp = [];
    reglas.filter(r => acc(r).startsWith('AMPLIAR')).forEach(r => {
      if (quit.has(nn(r.marca) + '|' + nn(r.cat))) return;
      const req = mf.sug.filter(a => mm(a.marca, r.marca) && nn(a.cat) === nn(r.cat) && hay(a));
      if (!req.length) return;
      const falta = req.filter(a => !compra.has(a.cod));
      amp.push({id: 'a' + amp.length, marca: r.marca, nom: tit(r.marca) + ' · ' + tit(sinMarca(r.cat, r.marca)), req, falta});
    });

    // Reposición: marca·categoría elegidas con Acción "Reponer"
    const rep = [];
    reglas.filter(r => acc(r).startsWith('REPONER')).forEach(r => {
      if (quit.has(nn(r.marca) + '|' + nn(r.cat))) return;
      const d = mf.dir.find(d => mm(d.marca, r.marca) && (nn(d.cat) === nn(r.cat) || !r.cat));
      rep.push(Object.assign({id: 'r' + rep.length, marca: r.marca, nom: tit(r.marca) + ' · ' + tit(sinMarca(r.cat, r.marca))},
        d || {marca: r.marca, cat: r.cat, ubic: '', part: '', crit: '', extra: ''}));
    });

    // Ingreso: ya no es una lista; solo se descarga el Excel del surtido eficiente/sugerido. Stock PDV: eliminado.
    return {seg, pm, compra, amp, rep, ing: [], stk: [], ult};
  }

  // ------ script de Google (el mismo de TR1): fotos en Drive, fichas en planilla e IA ------
  const URL_F = typeof FOTOS_URL !== 'undefined' ? String(FOTOS_URL).trim() : '', CLAVE_F = typeof FOTOS_CLAVE !== 'undefined' ? FOTOS_CLAVE : '';
  let scriptInfo = null;
  function script(){
    if (!URL_F) return Promise.resolve({});
    if (!scriptInfo) scriptInfo = fetch(URL_F + '?' + new URLSearchParams({clave: CLAVE_F, accion: 'version'}), {redirect: 'follow'}).then(r => r.json()).catch(() => { scriptInfo = null; return {}; });
    return scriptInfo;
  }
  const post = (cuerpo, ms) => { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 60000);
    return fetch(URL_F, {method: 'POST', redirect: 'follow', signal: ctl.signal, body: JSON.stringify(Object.assign({clave: CLAVE_F}, cuerpo))}).then(r => r.json()).finally(() => clearTimeout(t)); };
  // fichas enviadas (para la foto anterior de cada góndola y para la galería de la supervisora)
  const HIST = new Map();   // clave de consulta -> Promise<[filas]>
  function historial(param){
    const k = JSON.stringify(param);
    if (!HIST.has(k)) HIST.set(k, script().then(i => i.tm2 ? fetch(URL_F + '?' + new URLSearchParams(Object.assign({clave: CLAVE_F, canal: 'TM2', dias: 35}, param)), {redirect: 'follow'}).then(r => r.json()).then(j => j.fichas || []) : []).catch(() => { HIST.delete(k); return []; }));
    return HIST.get(k);
  }
  let PREV = [];   // filas de reposición del repositor de la ficha abierta
  const idDrive = u => (String(u || '').match(/\/d\/([\w-]+)/) || String(u || '').match(/[?&]id=([\w-]+)/) || [])[1] || '';
  const urlFoto = id => window.__fotoPiloto && window.__fotoPiloto(id) || `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w900`;
  const fechaC = s => String(s).slice(8, 10) + '/' + String(s).slice(5, 7);
  function previa(c, x){
    let mejor = null; const hoyS = hoy();
    PREV.forEach(r => {
      if (r['Subcliente'] !== c.sub || r['Acción'] !== 'Reposición' || r['Fecha'] >= hoyS) return;
      if (norm(r['Marca']) !== norm(x.marca) || norm(r['Categoría']) !== norm(x.cat)) return;
      const id = idDrive(r['Enlace foto']); if (!id) return;
      if (!mejor || r['Fecha'] > mejor.fecha) mejor = {id, fecha: r['Fecha'], tenemos: r['Caras tenemos']};
    });
    return mejor;
  }
  const VEREDICTO = {mejoro: ['▲', 'Mejoró la góndola', 'bien'], igual: ['=', 'Se mantiene igual', 'igual'], empeoro: ['▼', 'Empeoró la góndola', 'mal'], cumple: ['✓', 'Cumple el criterio', 'bien'], parcial: ['≈', 'Cumple en parte', 'ojo'], no_cumple: ['✕', 'No cumple el criterio', 'mal'], no_comparable: ['?', 'No se puede analizar', 'ojo']};
  function iaHtml(q, id){
    const ia = q.ia; if (!ia) return '';
    if (ia.cargando) return `<div class="tf-ia carga"><span class="tf-ia-spin"></span><div><b>Analizando con IA…</b><small>${ia.solo ? 'Revisa la foto contra el criterio de exhibición' : 'Compara la foto de hoy con la anterior'} (unos segundos)</small></div></div>`;
    if (ia.error) return `<div class="tf-ia err"><div><b>No se pudo analizar</b><small>${esc(ia.error)}</small></div><button type="button" data-ia="${id}">Reintentar</button></div>`;
    const v = VEREDICTO[ia.veredicto] || VEREDICTO.no_comparable, IC = {bien: '🟢', mal: '🔴', ojo: '🟡'};
    const caras = ia.caras_antes != null && ia.caras_ahora != null ? `<li><span>${ia.caras_ahora > ia.caras_antes ? '🟢' : ia.caras_ahora < ia.caras_antes ? '🔴' : '⚪'}</span>Caras: <b>${ia.caras_antes} → ${ia.caras_ahora}</b></li>` : ia.caras_ahora != null ? `<li><span>⚪</span>Caras que se ven: <b>${ia.caras_ahora}</b></li>` : '';
    return `<div class="tf-ia ${v[2]}"><div class="tf-ia-t"><b>${v[0]} ${esc(ia.titulo || v[1])}</b><span>✨ Análisis IA</span></div>
      <ul>${caras}${(ia.puntos || []).slice(0, 4).map(x => `<li><span>${IC[x.tipo] || '•'}</span>${esc(x.texto)}</li>`).join('')}</ul>
      ${ia.sugerencia ? `<div class="tf-ia-sug">💡 ${esc(ia.sugerencia)}</div>` : ''}
      <div class="tf-ia-nota">${ia.solo ? 'La IA revisó la foto contra el criterio de exhibición.' : 'La IA comparó las dos fotos.'} Revisalo antes de enviar.</div></div>`;
  }
  // ------ hora límite para enviar (repositores) ------
  const LIMITE = typeof HORA_LIMITE_FICHA !== 'undefined' ? String(HORA_LIMITE_FICHA) : '18:00';
  const cerrada = () => { if (!F || F.sup) return false; const [h, m] = LIMITE.split(':').map(Number), d = new Date(); return d.getHours() * 60 + d.getMinutes() >= h * 60 + (m || 0); };
  // ------ fecha guardada adentro de la foto (EXIF de las fotos JPG de la cámara) ------
  function fechaExif(buf){
    try {
      const v = new DataView(buf); if (v.byteLength < 12 || v.getUint16(0) !== 0xFFD8) return null;
      let o = 2;
      while (o + 4 < v.byteLength){
        const m = v.getUint16(o), len = v.getUint16(o + 2); if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) return null;
        if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966){
          const t = o + 10, le = v.getUint16(t) === 0x4949, u16 = x => v.getUint16(x, le), u32 = x => v.getUint32(x, le);
          const ifd = (x, quiero) => { const r = {}, n = u16(x); for (let i = 0; i < n; i++){ const e = x + 2 + i * 12, tag = u16(e); if (quiero.includes(tag)) r[tag] = {n: u32(e + 4), val: e + 8}; } return r; };
          const txt = e => { const off = e.n > 4 ? t + u32(e.val) : e.val; let z = ''; for (let i = 0; i < e.n - 1 && off + i < v.byteLength; i++) z += String.fromCharCode(v.getUint8(off + i)); return z; };
          const i0 = ifd(t + u32(t + 4), [0x8769, 0x0132]); let z = '';
          if (i0[0x8769]){ const ex = ifd(t + u32(i0[0x8769].val), [0x9003, 0x9004]); z = ex[0x9003] ? txt(ex[0x9003]) : ex[0x9004] ? txt(ex[0x9004]) : ''; }
          if (!z && i0[0x0132]) z = txt(i0[0x0132]);
          const k = z.match(/(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/); return k ? new Date(+k[1], +k[2] - 1, +k[3], +k[4], +k[5]) : null;
        }
        o += 2 + len;
      }
    } catch(e){}
    return null;
  }
  // ------ "huella" de la foto para detectar fotos repetidas ------
  function huella(img){
    const c = document.createElement('canvas'); c.width = 9; c.height = 8; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 9, 8);
    const d = x.getImageData(0, 0, 9, 8).data, g = i => d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; let bits = '';
    for (let y = 0; y < 8; y++) for (let k = 0; k < 8; k++) bits += g(y * 9 + k) > g(y * 9 + k + 1) ? '1' : '0';
    let h = ''; for (let i = 0; i < 64; i += 4) h += parseInt(bits.slice(i, i + 4), 2).toString(16); return h;
  }
  const distancia = (a, b) => { if (!a || !b || a.length !== b.length) return 99; let n = 0; for (let i = 0; i < a.length; i++){ let v = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (v){ n += v & 1; v >>= 1; } } return n; };
  function repetida(h, id){
    const hoyS = hoy();
    for (const [k, q] of Object.entries(F.r.rep)) if (k !== id && q.hash && distancia(q.hash, h) <= 5) return 'otra categoría de esta ficha';
    const r = PREV.find(x => x['Hash foto'] && distancia(x['Hash foto'], h) <= 5 && x['Fecha'] < hoyS);
    return r ? 'la foto del ' + fechaC(r['Fecha']) + (r['Cliente'] && r['Subcliente'] !== F.c.sub ? ' (' + r['Cliente'] + ')' : '') : '';
  }
  const CONTROL = {hoy: ['🟢', 'Foto de hoy', 'bien'], 'sin fecha': ['🟡', 'Foto sin fecha (puede haber pasado por WhatsApp)', 'ojo'], repetida: ['🔴', 'Foto repetida', 'mal']};
  const controlHtml = q => { if (!q.control) return ''; const c = CONTROL[q.control] || CONTROL['sin fecha']; return `<div class="tf-ctl ${c[2]}">${c[0]} ${c[1]}${q.control === 'hoy' && q.fechaFoto ? ' · sacada a las ' + esc(q.fechaFoto.slice(11, 16)) : ''}${q.control === 'repetida' && q.igualA ? ': igual a ' + esc(q.igualA) : ''}</div>`; };
  // stock anterior de un producto en este cliente
  function stockAnt(cod){
    let m = null; const hoyS = hoy();
    PREV.forEach(r => { if (r['Acción'] !== 'Stock' || r['Subcliente'] !== F.c.sub || String(r['Cód. artículo']) !== String(cod) || r['Fecha'] >= hoyS || r['Stock PDV'] === '' || r['Stock PDV'] == null || r['Stock PDV'] === 'undefined') return; if (!m || r['Fecha'] > m.fecha) m = {fecha: r['Fecha'], v: +r['Stock PDV']}; });
    return m;
  }
  const iaTexto = ia => ia && !ia.cargando && !ia.error ? JSON.stringify({v: ia.veredicto, t: ia.titulo || '', a: ia.caras_antes, n: ia.caras_ahora, p: (ia.puntos || []).slice(0, 4).map(x => [x.tipo, x.texto]), s: ia.sugerencia || ''}) : '';
  async function analizar(id){
    const f = F; if (!f) return;
    const q = f.r.rep[id], x = f.A.rep.find(y => y.id === id); if (!q || !q.foto || !x) return;
    const info = await script();
    if (!info.ia){ q.ia = {error: info.tm2 === undefined && URL_F ? 'No se pudo conectar con el script de Google.' : 'La IA todavía no está activada en el script de Google.'}; if (F === f) pintarSec(id); return; }
    const pv = previa(f.c, x), solo = !pv || !info.tm2;
    q.ia = {cargando: true, solo}; if (F === f) pintarSec(id);
    try {
      const j = await post({comparar: true, solo: solo || undefined, antes: solo ? undefined : pv.id, imagen: String(q.foto).split(',')[1], marca: tit(x.marca), categoria: tit(x.cat), criterio: [x.ubic, x.part, x.crit].filter(Boolean).join(' · ')}, 90000);
      if (!j.ok) throw new Error(j.error === 'sin-clave' ? 'La IA todavía no está activada en el script de Google' : (j.error || 'La IA no respondió'));
      q.ia = Object.assign(j, {solo});
    } catch (e){ q.ia = {error: e.name === 'AbortError' ? 'La IA tardó demasiado. Probá de nuevo.' : e.message}; }
    guardar(); if (F === f){ pintarSec(id); }
  }

  // ------ estado guardado en el celular (por cliente y día) ------
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const KEY = c => 'tm2_ficha|' + c.sub + '|' + hoy();
  const leer = c => { try { return JSON.parse(localStorage.getItem(KEY(c)) || '{}'); } catch(e){ return {}; } };
  const guardar = () => { if (!F) return; try { const x = JSON.parse(JSON.stringify(F.r)); Object.values(x.rep || {}).forEach(r => { if (r.foto && r.foto.length > 900000) r.foto = ''; if (r.ia && r.ia.cargando) delete r.ia; }); localStorage.setItem(KEY(F.c), JSON.stringify(x)); } catch(e){} };

  let F = null;   // ficha abierta {p, c, A, r, tab, abierto, sup}
  function abrir(p, c, opc){
    const A = datosCliente(c);
    const r = leer(c); r.rep = r.rep || {}; r.amp = r.amp || {}; r.ing = r.ing || {}; r.stk = r.stk || {};
    F = {p, c, A, r, tab: 'amp', abierto: '', sup: !!(opc && opc.sup), cargadoPor: (opc && opc.quien) || ''};
    if (A && !F.sup) A.ing = [];   // el ingreso (sugerido) es solo para las supervisoras
    if (A && !A.amp.length) F.tab = A.rep.length || !F.sup ? 'rep' : 'ing';
    let box = $('tfCapa'); if (!box){ box = document.createElement('div'); box.id = 'tfCapa'; document.body.appendChild(box); enlazar(box); }
    box.innerHTML = `<div class="tf-hoja" role="dialog" aria-modal="true" aria-label="Ficha del cliente">
      <div class="tf-cab"><div class="tf-in">
        <div class="tf-fila"><button type="button" class="tf-x" data-cerrar aria-label="Volver"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><polyline points="15 6 9 12 15 18"/></svg></button>
          <div class="tf-t"><b>${esc(c.nombre)}</b><small>${esc(p.vc)} · ${esc(String(p.nombre).split(' ')[0])} · ${esc(c.ciudad)}${A ? ' · Mayorista ' + A.seg + (A.pm ? ' · PM ' + esc(A.pm.split('-')[0]) : '') : ''}${window.Ultima && window.Ultima.txt(c.k) ? ' · ' + esc(window.Ultima.txt(c.k)) : ''}</small></div><span id="tfAnillo"></span></div>
        <div class="tf-tabs" role="tablist" id="tfTabs"></div>
      </div></div>
      <div class="tf-cuerpo"><div class="tf-in" id="tfCuerpo"></div></div>
      <div class="tf-pie"><div class="tf-in" id="tfPie"></div></div>
    </div>`;
    pintarTabs(); pintarCuerpo(); pintarPie();
    document.body.classList.add('fx-bloq');
    PREV = []; const f0 = F; historial({repositor: p.vc}).then(fs => { PREV = fs; if (F === f0 && (F.tab === 'rep' || F.tab === 'stk')) pintarCuerpo(); });
  }
  function cerrar(){ const b = $('tfCapa'); if (b) b.innerHTML = ''; F = null; document.body.classList.remove('fx-bloq'); }

  const listoRep = q => !!(q && q.foto && q.ubic && q.part && (q.ubic === 'si' && q.part === 'si' || (q.tenemos !== undefined && q.tenemos !== '' && q.faltan !== undefined && q.faltan !== '')));
  function cuenta(){
    const r = F.r, rep = Object.values(r.rep).filter(x => x.ok).length;
    const stk = Object.values(r.stk || {}).filter(v => v !== '' && v != null).length;
    return {n: Object.values(r.amp).filter(x => x.v).length + Object.values(r.ing).filter(x => x.v).length + rep + stk, rep, stk};
  }
  function anillo(p){
    const R = 24, C = 2 * Math.PI * R;
    return `<span class="tf-anillo"><svg viewBox="0 0 56 56"><circle class="b" cx="28" cy="28" r="${R}" fill="none" stroke-width="5"/><circle class="v" cx="28" cy="28" r="${R}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p / 100)}"/></svg><b>${p}%</b></span>`;
  }
  function pintarTabs(){
    const A = F.A; if (!A){ $('tfTabs').innerHTML = ''; return; }
    const nAmp = A.amp.reduce((t, x) => t + x.falta.length, 0), repOk = A.rep.filter(x => (F.r.rep[x.id] || {}).ok).length;
    const TABS = [['amp', 'Ampliación', A.amp.length + ' categ. · ' + nAmp + ' prod.', 'var(--acento)'], ['rep', 'Reposición', repOk + ' de ' + A.rep.length + ' con foto', 'var(--esmeralda)'], ['ing', 'Ingreso', 'Surtido en Excel', 'var(--oro)']].filter(t => t[0] !== 'ing' || F.sup);
    $('tfTabs').innerHTML = TABS.map(t => `<button type="button" role="tab" data-tab="${t[0]}" aria-selected="${F.tab === t[0]}" style="--c:${t[3]}">${t[1]}<small>${t[2]}</small></button>`).join('');
    const tot = A.rep.length + A.amp.reduce((t, x) => t + x.falta.length, 0) + A.ing.reduce((t, x) => t + x.skus.length, 0) + A.stk.reduce((t, x) => t + x.skus.length, 0);
    $('tfAnillo').innerHTML = anillo(tot ? Math.round(cuenta().n / tot * 100) : 0);
  }
  const lista = () => F.tab === 'amp' ? F.A.amp : F.tab === 'rep' ? F.A.rep : F.tab === 'stk' ? F.A.stk : F.A.ing;
  const secHtml = x => F.tab === 'amp' ? secAmp(x) : F.tab === 'rep' ? secRep(x) : F.tab === 'stk' ? secStk(x) : secIng(x);
  function pintarCuerpo(){
    const A = F.A;
    if (!A){ $('tfCuerpo').innerHTML = '<div class="tf-aviso">Falta subir el Excel de <b>Marcas Foco · Sugerido · Direccionamiento</b> a la carpeta datos.</div>'; return; }
    const INTRO = {amp: 'Marcas y categorías que elegiste en el <b>árbol de marcas</b> para este cliente. Ofrecé los productos que le faltan del surtido y marcá si se ofreció.',
      rep: 'Marcas que elegiste para <b>reponer</b> en este cliente: <b>foto de la góndola</b> y dos preguntas. Si alguna es <b>No</b>, anotá cuántas caras tenemos y cuántas faltan.'};
    const VACIO = {amp: '<b>Sin ampliación elegida.</b> En el árbol de marcas poné Acción <b>Ampliar</b> para este cliente (o su PM) y aparece acá.',
      rep: '<b>Sin reposición elegida.</b> En el árbol de marcas poné Acción <b>Reponer</b> para este cliente (o su PM) y aparece acá.'};
    const lim = F.sup ? '' : cerrada() ? `<div class="tf-limite cerr">⏰ Ya pasaron las ${LIMITE}: la ficha de hoy está cerrada.</div>` : `<div class="tf-limite">⏰ Tenés hasta las <b>${LIMITE}</b> para subir las fotos y enviar la ficha.</div>`;
    // Ingreso: ya no es una lista; solo el botón para descargar el surtido eficiente/sugerido en Excel
    if (F.tab === 'ing'){
      const bajar = F.sup ? `<button type="button" class="tf-btn sec tf-xls" data-xls>${XLS}Descargar surtido eficiente / sugerido (Excel)</button>` : '';
      $('tfCuerpo').innerHTML = lim + `<p class="tf-intro">Descargá en Excel el <b>surtido eficiente / sugerido</b> de las marcas foco para este cliente.</p>` + (bajar || `<div class="tf-aviso">La descarga del sugerido está disponible para las supervisoras.</div>`);
      return;
    }
    const xs = lista();
    $('tfCuerpo').innerHTML = lim + (xs.length ? `<p class="tf-intro">${INTRO[F.tab]}</p>` + xs.map(secHtml).join('') : `<div class="tf-aviso">${VACIO[F.tab]}</div>`);
  }
  function pintarSec(id){ const x = lista().find(y => y.id === id), el = $('tfCuerpo').querySelector(`[data-sec="${id}"]`); if (x && el) el.outerHTML = secHtml(x); }
  function pintarPie(){
    if (!F.A){ $('tfPie').innerHTML = ''; return; }
    const n = cuenta(), falta = F.A.rep.length && !n.rep;
    const env = F.r.enviada ? 'Enviada a las ' + new Date(F.r.enviada).toTimeString().slice(0, 5) : '';
    $('tfPie').innerHTML = `<div class="tf-pie-t"><b>${n.n} ${n.n === 1 ? 'respuesta' : 'respuestas'}</b>${env ? '✓ ' + env : falta ? 'Falta al menos una reposición con foto' : n.rep + ' ' + (n.rep === 1 ? 'reposición con foto' : 'reposiciones con foto')}</div><button type="button" class="tf-btn" data-enviar ${n.n && !falta && !cerrada() ? '' : 'disabled'}>${cerrada() ? 'Cerrada ' + LIMITE : env ? 'Enviar de nuevo' : 'Enviar ficha'}</button>`;
  }
  const todo = () => { pintarTabs(); pintarCuerpo(); pintarPie(); };

  const sino = (k, v) => `<div class="tf-sino" role="group"><button type="button" data-k="${k}" data-v="si" aria-pressed="${v === 'si'}">Sí</button><button type="button" data-k="${k}" data-v="no" aria-pressed="${v === 'no'}">No</button></div>`;
  const cabCat = (x, marca, nom, sub, est, ok) => `<button type="button" class="tf-cat-h" data-abrir="${x.id}" aria-expanded="${F.abierto === x.id}">${logo(marca)}
      <span class="tf-cat-i"><b>${esc(nom)}</b>${sub}</span><span class="tf-est ${ok ? 'ok' : ''}">${est}</span></button>`;
  const ref = a => `Cód. ${a.cod}${a.ref ? ' · ' + esc(a.ref) : ''}${a.barra ? ' · Barras ' + esc(a.barra) : ''}`;

  function secAmp(x){
    const ab = F.abierto === x.id, tiene = x.req.length - x.falta.length, cont = x.falta.filter(a => (F.r.amp[a.cod] || {}).v).length, ok = cont === x.falta.length;
    return `<section class="tf-cat ${ok ? 'listo' : ''}" data-sec="${x.id}">
      ${cabCat(x, x.marca, x.nom, `<small>Tiene ${tiene} de ${x.req.length} · faltan ${x.falta.length}</small><span class="tf-mini"><i style="width:${Math.round(tiene / x.req.length * 100)}%"></i></span>`, cont + '/' + x.falta.length, ok)}
      ${ab ? `<div class="tf-cat-b">${x.req.map(a => {
        const ya = !x.falta.includes(a), q = F.r.amp[a.cod] || {};
        return `<div class="tf-sku">${fotoProd(a, true)}<div class="tf-sku-n">${esc(tit(a.desc))}<small>${ref(a)}</small></div>
          ${ya ? `<span class="tf-tiene">✓ Ya lo tiene</span>` : sino('amp:' + a.cod, q.v) + `<span class="tf-lbl">¿Se ofreció?</span>${q.v ? `<input class="tf-com" data-com="amp:${a.cod}" placeholder="Comentario (opcional)" value="${esc(q.com || '')}">` : ''}`}</div>`;
      }).join('')}</div>` : ''}
    </section>`;
  }
  function antStk(cod, v){
    const ant = stockAnt(cod), hay = v !== undefined && v !== '', dif = hay && ant ? +v - ant.v : null;
    return ant ? `Antes: <b>${ant.v}</b> (${esc(fechaC(ant.fecha))})${dif != null ? ` · <span class="${dif > 0 ? 'sube' : dif < 0 ? 'baja' : ''}">${dif > 0 ? '▲ +' + dif : dif < 0 ? '▼ ' + dif : '= igual'}</span>` : ''}` : 'Primera vez que se carga';
  }
  function secStk(x){
    const ab = F.abierto === x.id, n = x.skus.filter(a => F.r.stk[a.cod] !== undefined && F.r.stk[a.cod] !== '').length, ok = n === x.skus.length;
    return `<section class="tf-cat ${ok ? 'listo' : ''}" data-sec="${x.id}">
      ${cabCat(x, x.marca, x.nom, `<small>${x.skus.length} ${x.skus.length === 1 ? 'producto' : 'productos'} que compra</small>`, n + '/' + x.skus.length, ok)}
      ${ab ? `<div class="tf-cat-b">${x.skus.map(a => {
        const v = F.r.stk[a.cod], hay = v !== undefined && v !== '';
        return `<div class="tf-stk">${fotoProd(a, true)}<div class="tf-sku-n">${esc(tit(a.desc))}<small>${ref(a)}</small>
            <small class="tf-stk-ant">${antStk(a.cod, v)}</small></div>
          <label class="tf-stk-in"><input type="number" inputmode="numeric" min="0" data-stock="${a.cod}" value="${hay ? esc(v) : ''}" placeholder="0"><small>unid.</small></label></div>`;
      }).join('')}</div>` : ''}
    </section>`;
  }
  function secIng(x){
    const ab = F.abierto === x.id, seg = F.A.seg, cont = x.skus.filter(a => (F.r.ing[a.cod] || {}).v).length, si = x.skus.filter(a => (F.r.ing[a.cod] || {}).v === 'si').length;
    return `<section class="tf-cat ${si ? 'listo' : ''}" data-sec="${x.id}">
      ${cabCat(x, x.marca, tit(x.nom), `<small>${x.skus.length} productos para ingresar${si ? ' · ' + si + ' aceptados' : ''}</small>`, cont ? cont + '/' + x.skus.length : 'Nuevo', si)}
      ${ab ? `<div class="tf-cat-b">${x.skus.map(a => {
        const q = F.r.ing[a.cod] || {}, s = a.seg[seg];
        return `<div class="tf-prod">${fotoProd(a)}
          <div class="tf-prod-i"><b>${esc(a.desc)}</b><small>${ref(a)}</small>
            <span class="tf-sugs">${s.g ? `<span class="tf-gond">Góndola sugerida: ${s.g} unid.</span>` : ''}${s.co ? `<span class="tf-gond co">Check out: ${s.co} unid.</span>` : ''}</span>
            <div class="tf-pre"><span class="tf-lbl">¿Lo aceptó?</span>${sino('ing:' + a.cod, q.v)}</div>
            ${q.v ? `<input class="tf-com" data-com="ing:${a.cod}" placeholder="${q.v === 'no' ? '¿Por qué no? (precio, espacio, trabaja otra marca…)' : 'Comentario (opcional)'}" value="${esc(q.com || '')}">` : ''}</div></div>`;
      }).join('')}</div>` : ''}
    </section>`;
  }
  function secRep(x){
    const id = x.id, ab = F.abierto === id, q = F.r.rep[id] || {}, ok = !!q.ok;
    return `<section class="tf-cat ${ok ? 'listo' : ''}" data-sec="${id}">
      ${cabCat(x, x.marca, x.nom, `<small>${ok ? (q.ubic === 'si' && q.part === 'si' ? 'Bien ubicada y con su espacio' : `Falta corregir${q.faltan ? ' · faltan ' + esc(q.faltan) + ' caras' : ''}`) : esc(x.ubic || '')}</small>`, ok ? '✓ Listo' : q.foto ? 'Con foto' : 'Sin foto', ok)}
      ${ab ? `<div class="tf-cat-b">
        <div class="tf-paso ${q.foto ? 'ok' : ''}"><i>${q.foto ? '✓' : '1'}</i>Foto de la góndola (obligatoria)</div>
        ${(() => { const pv = previa(F.c, x); if (!pv) return ''; return q.foto
          ? `<div class="tf-ab"><div><img src="${urlFoto(pv.id)}" alt="Antes" loading="lazy"><span>Antes · ${esc(fechaC(pv.fecha))}</span></div><div><img src="${esc(q.foto)}" alt="Hoy"><span class="n">Ahora · hoy</span></div></div>`
          : `<div class="tf-prev"><img src="${urlFoto(pv.id)}" alt="Foto anterior" loading="lazy"><span>Foto anterior · ${esc(fechaC(pv.fecha))}${pv.tenemos !== '' && pv.tenemos != null ? ' · ' + esc(pv.tenemos) + ' caras' : ''}</span></div><p class="tf-tip">📍 Sacá la foto <b>desde el mismo lugar</b> que la vez anterior, así la IA puede comparar.</p>`; })()}
        ${q.foto ? `<div class="tf-fotook${previa(F.c, x) ? ' chica' : ''}">${previa(F.c, x) ? '' : `<img src="${esc(q.foto)}" alt="Foto de la góndola">`}<button type="button" data-galeria="${id}">Otra de la galería</button><button type="button" data-foto="${id}">Sacar otra</button></div>${iaHtml(q, id)}` : `<div class="tf-fotobtns"><button type="button" class="tf-btnfoto" data-foto="${id}">${CAM}Sacar foto</button><button type="button" class="tf-btnfoto gal" data-galeria="${id}">🖼️ Subir de la galería</button></div>`}
        ${q.foto ? controlHtml(q) : ''}${q.err ? `<div class="tf-ctl mal">🔴 ${esc(q.err)}</div>` : ''}
        <div class="tf-paso ${q.ubic && q.part ? 'ok' : ''}"><i>${q.ubic && q.part ? '✓' : '2'}</i>Control</div>
        <div class="tf-preg"><span class="tf-preg-t">Ubicación</span><span class="tf-preg-q">${esc(x.ubic || 'Según direccionamiento')}</span>${sino('ubic:' + id, q.ubic)}</div>
        <div class="tf-preg"><span class="tf-preg-t">Participación (espacio)</span><span class="tf-preg-q">${esc(x.part || 'Según direccionamiento')}</span>${sino('part:' + id, q.part)}</div>
        ${q.ubic === 'no' || q.part === 'no' ? `<div class="tf-caras">
          ${['tenemos', 'faltan'].map(k => `<div class="tf-num"><label for="tf-${k}-${id}">Caras que ${k}</label><div class="tf-step"><button type="button" data-paso="${k}:${id}:-1" aria-label="Menos">−</button><input id="tf-${k}-${id}" type="number" inputmode="numeric" min="0" data-numero="${k}:${id}" value="${esc(q[k] == null ? '' : q[k])}" placeholder="0"><button type="button" data-paso="${k}:${id}:1" aria-label="Más">+</button></div></div>`).join('')}
        </div>` : ''}
        <details class="tf-crit"><summary>Ver criterio de exhibición</summary><p>${esc(x.crit || '—')}${x.extra && !/no participa/i.test(x.extra) ? '\n\nEspacio extra: ' + esc(x.extra) : ''}</p></details>
        <button type="button" class="tf-btn" data-listo="${id}" ${listoRep(q) ? '' : 'disabled'}>Guardar control</button>
      </div>` : ''}
    </section>`;
  }

  // ---------- un solo manejador para toda la ficha ----------
  function enlazar(box){
    box.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.cerrar !== undefined) return cerrar();
      if (!F) return;
      if (t.dataset.tab){ F.tab = t.dataset.tab; F.abierto = ''; todo(); box.querySelector('.tf-hoja').scrollTop = 0; return; }
      if (t.dataset.abrir){ F.abierto = F.abierto === t.dataset.abrir ? '' : t.dataset.abrir; pintarCuerpo(); const s = $('tfCuerpo').querySelector(`[data-sec="${F.abierto}"]`); if (s) s.scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
      if (t.dataset.k){
        const [tipo, id] = t.dataset.k.split(':'), v = t.dataset.v;
        if (tipo === 'amp' || tipo === 'ing'){ const q = F.r[tipo][id] || (F.r[tipo][id] = {}); q.v = q.v === v ? '' : v; }
        else { const q = F.r.rep[id] || (F.r.rep[id] = {}); q[tipo] = v; q.ok = false; }
        guardar(); pintarSec(F.tab === 'rep' ? id : F.abierto); pintarTabs(); pintarPie(); return;
      }
      if (t.dataset.paso){ const [k, id, d] = t.dataset.paso.split(':'), q = F.r.rep[id] || (F.r.rep[id] = {}); q[k] = Math.max(0, (parseInt(q[k]) || 0) + +d); q.ok = false; guardar(); pintarSec(id); pintarTabs(); pintarPie(); return; }
      if (t.dataset.listo){ const q = F.r.rep[t.dataset.listo]; if (listoRep(q)){ q.ok = true; guardar(); F.abierto = ''; todo(); toast('Control guardado'); } return; }
      if (t.dataset.foto) return cerrada() ? toast('Ya pasaron las ' + LIMITE) : sacarFoto(t.dataset.foto);
      if (t.dataset.galeria) return cerrada() ? toast('Ya pasaron las ' + LIMITE) : sacarFoto(t.dataset.galeria, true);
      if (t.dataset.ia) return analizar(t.dataset.ia);
      if (t.dataset.xls !== undefined) return excelCliente();
      if (t.dataset.enviar !== undefined) return enviar();
    });
    box.addEventListener('change', e => {
      const i = e.target; if (!F) return;
      if (i.dataset.com){ const [tipo, id] = i.dataset.com.split(':'); (F.r[tipo][id] || (F.r[tipo][id] = {})).com = i.value; guardar(); }
      if (i.dataset.stock){
        const cod = i.dataset.stock, v = String(i.value).trim(); if (v === '') delete F.r.stk[cod]; else F.r.stk[cod] = String(Math.max(0, Math.round(+v) || 0));
        guardar(); const fila = i.closest('.tf-stk'); if (fila) fila.querySelector('.tf-stk-ant').innerHTML = antStk(cod, F.r.stk[cod]);
        const sec = i.closest('[data-sec]'), x = F.A.stk.find(y => y.id === (sec && sec.dataset.sec));
        if (x){ const n = x.skus.filter(a => F.r.stk[a.cod] !== undefined && F.r.stk[a.cod] !== '').length, est = sec.querySelector('.tf-est'); if (est){ est.textContent = n + '/' + x.skus.length; est.classList.toggle('ok', n === x.skus.length); } sec.classList.toggle('listo', n === x.skus.length); }
        pintarTabs(); pintarPie(); return; }
      if (i.dataset.numero){ const [k, id] = i.dataset.numero.split(':'), q = F.r.rep[id] || (F.r.rep[id] = {}); q[k] = i.value; q.ok = false; guardar(); pintarSec(id); pintarPie(); }
    });
  }
  function sacarFoto(id, galeria){
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (!galeria) inp.capture = 'environment'; inp.hidden = true;
    document.querySelectorAll('input.tf-camara').forEach(x => x.remove()); inp.className = 'tf-camara'; document.body.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f || !F) return;
      const q = F.r.rep[id] || (F.r.rep[id] = {});
      // ¿de qué día es la foto? 1) la fecha que trae adentro  2) si se sacó recién con la cámara
      let fecha = fechaExif(await f.slice(0, 262144).arrayBuffer().catch(() => new ArrayBuffer(0)));
      if (!fecha && !galeria && f.lastModified && Date.now() - f.lastModified < 15 * 60000) fecha = new Date(f.lastModified);
      const p2 = n => String(n).padStart(2, '0'), isoD = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      if (fecha && isoD(fecha) !== hoy()){
        q.err = `Esa foto es del ${p2(fecha.getDate())}/${p2(fecha.getMonth() + 1)}. Tiene que ser una foto de hoy.`;
        guardar(); pintarSec(id); toast('Esa foto no es de hoy'); return;
      }
      const img = new Image(), u = URL.createObjectURL(f);
      img.onload = () => {
        const k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k;
        const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
        const h = huella(cv), igual = repetida(h, id);
        // datos grabados en la foto (como TR1)
        const fs = Math.round(Math.max(cv.width, cv.height) / 44), x = F.A.rep.find(y => y.id === id), d = fecha || new Date();
        const lin = [F.c.nombre, 'REPOSICIÓN · ' + (x ? x.nom : ''), F.p.vc + ' ' + String(F.p.nombre).split(' ')[0] + ' · ' + (fecha ? p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) : 'foto sin fecha · subida ' + p2(new Date().getDate()) + '/' + p2(new Date().getMonth() + 1) + ' ' + p2(new Date().getHours()) + ':' + p2(new Date().getMinutes()))];
        const alto = fs * 1.4 * lin.length + fs * 1.6; ctx.fillStyle = 'rgba(8,16,30,.78)'; ctx.fillRect(0, cv.height - alto, cv.width, alto);
        lin.forEach((l, j) => { ctx.font = `${j ? 500 : 700} ${fs}px Inter, sans-serif`; ctx.fillStyle = j === 1 ? '#7BE3B6' : '#fff'; ctx.fillText(l, fs * .8, cv.height - alto + fs * 1.6 + fs * 1.4 * j); });
        q.foto = cv.toDataURL('image/jpeg', 0.8); q.ok = false; delete q.ia; delete q.enlace; delete q.err;
        q.hash = h; q.fechaFoto = fecha ? isoD(fecha) + ' ' + p2(fecha.getHours()) + ':' + p2(fecha.getMinutes()) : ''; q.control = igual ? 'repetida' : fecha ? 'hoy' : 'sin fecha'; q.igualA = igual;
        guardar(); pintarSec(id); pintarTabs(); pintarPie(); analizar(id);
      };
      img.src = u;
    };
    inp.click();
  }
  function toast(t){ const el = document.createElement('div'); el.className = 'tf-toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }
  // Enviar: primero cada foto a Drive, después la ficha completa a la planilla
  let enviando = false;
  async function enviar(){
    if (!F || enviando) return;
    if (cerrada()){ toast('Ya pasaron las ' + LIMITE + ': la ficha de hoy está cerrada'); return; }
    const f = F, A = f.A, r = f.r;
    if (!URL_F){ toast('Falta configurar el script de Google'); return; }
    const info = await script();
    if (!info.tm2){ toast('Falta actualizar el script de Google para TM2'); return; }
    enviando = true; const btn = document.querySelector('[data-enviar]'); const txt = m => { if (btn) btn.textContent = m; };
    try {
      const base = {canal: 'TM2', sup: f.p.sup || '', repositor: f.p.vc, nomRepositor: f.p.nombre, cliente: f.c.nombre, subcliente: f.c.sub};
      const reps = A.rep.filter(x => (r.rep[x.id] || {}).foto && (r.rep[x.id] || {}).ok);
      for (let i = 0; i < reps.length; i++){
        const x = reps[i], q = r.rep[x.id]; if (q.enlace) continue;
        txt(`Subiendo foto ${i + 1} de ${reps.length}…`);
        const j = await post(Object.assign({foto: true, imagen: String(q.foto).split(',')[1], marca: tit(x.marca), categoria: tit(x.cat)}, base), 90000);
        if (!j.ok) throw new Error(j.error || 'No se pudo subir la foto');
        q.enlace = j.enlace; guardar();
      }
      txt('Guardando la ficha…');
      const filas = [];
      A.amp.forEach(g => g.falta.forEach(a => { const q = r.amp[a.cod]; if (q && q.v) filas.push({accion: 'Ampliación', marca: tit(a.marca), categoria: tit(a.cat), producto: a.desc, art: a.cod, resp: 'Se ofreció: ' + (q.v === 'si' ? 'Sí' : 'No'), com: q.com || ''}); }));
      reps.forEach(x => { const q = r.rep[x.id]; filas.push({accion: 'Reposición', marca: tit(x.marca), categoria: tit(x.cat), resp: 'Ubicación: ' + (q.ubic === 'si' ? 'Sí' : 'No') + ' · Participación: ' + (q.part === 'si' ? 'Sí' : 'No'), tenemos: q.tenemos, faltan: q.faltan, enlace: q.enlace, ia: iaTexto(q.ia), fechaFoto: q.fechaFoto || '', control: q.control === 'repetida' ? 'Repetida: igual a ' + (q.igualA || '') : q.control === 'hoy' ? 'De hoy' : 'Sin fecha', hash: q.hash || ''}); });
      A.stk.forEach(g => g.skus.forEach(a => { const v = r.stk[a.cod]; if (v !== undefined && v !== '') filas.push({accion: 'Stock', marca: tit(a.marca), categoria: tit(a.cat), producto: a.desc + (a.ref ? ' · ' + a.ref : ''), art: a.cod, resp: '', stock: +v}); }));
      if (f.sup) A.ing.forEach(g => g.skus.forEach(a => { const q = r.ing[a.cod]; if (q && q.v) filas.push({accion: 'Ingreso', marca: tit(a.marca), categoria: tit(a.cat), producto: a.desc, art: a.cod, resp: 'Aceptó: ' + (q.v === 'si' ? 'Sí' : 'No'), com: q.com || ''}); }));
      const j = await post(Object.assign({ficha: true, segmento: 'Mayorista ' + A.seg, filas, cargadoPor: f.cargadoPor || ''}, base));
      if (!j.ok) throw new Error(j.error || 'No se pudo guardar la ficha');
      r.enviada = new Date().toISOString(); guardar(); HIST.clear();
      if (F === f) pintarPie();
      toast(`✓ Ficha enviada (${j.filas} respuestas)`);
    } catch (e){
      toast('No se pudo enviar: ' + (e.name === 'AbortError' ? 'tardó demasiado, probá de nuevo' : e.message));
      if (F === f) pintarPie();
    } finally { enviando = false; }
  }

  // ---------- Fotos y stock del equipo (supervisoras y vista general) ----------
  const GAL = {dia: '', reps: [], titulo: '', filas: []};
  const CTL_TXT = t => /^repetida/i.test(t) ? ['mal', '🔴 ' + t] : /sin fecha/i.test(t) ? ['ojo', '🟡 Sin fecha'] : /de hoy/i.test(t) ? ['bien', '🟢 De hoy'] : null;
  // visitas = cliente + día, con sus fotos (reposición) y su stock
  function visitasDe(fs){
    const m = new Map();
    fs.forEach(r => {
      const k = r.Fecha + '|' + r.Subcliente + '|' + r.Repositor;
      if (!m.has(k)) m.set(k, {f: r.Fecha, h: r.Hora, sub: r.Subcliente, cli: r.Cliente, vc: r.Repositor, vn: r['Nombre repositor'], fotos: [], stock: []});
      const v = m.get(k); if (r.Hora && r.Hora > v.h) v.h = r.Hora;
      if (r['Acción'] === 'Reposición' && idDrive(r['Enlace foto'])){ let ia = null; try { ia = r['Análisis IA'] ? JSON.parse(r['Análisis IA']) : null; } catch(e){} v.fotos.push({id: idDrive(r['Enlace foto']), url: r['Enlace foto'], cat: r.Marca + ' · ' + r['Categoría'], ctl: r['Control foto'], ia, faltan: r['Caras faltan']}); }
      if (r['Acción'] === 'Stock' && r['Stock PDV'] !== '' && r['Stock PDV'] != null && r['Stock PDV'] !== 'undefined') v.stock.push({cod: String(r['Cód. artículo']), prod: r.Producto, marca: r.Marca, v: +r['Stock PDV']});
    });
    const vs = [...m.values()];
    // stock anterior de cada producto en ese cliente
    vs.forEach(v => v.stock.forEach(x => { let ant = null; vs.forEach(o => { if (o.sub === v.sub && o.f < v.f) o.stock.forEach(y => { if (y.cod === x.cod && (!ant || o.f > ant.f)) ant = {f: o.f, v: y.v}; }); }); x.ant = ant; }));
    return vs.sort((a, b) => (b.f + b.h).localeCompare(a.f + a.h));
  }
  async function galeria(reps, titulo){
    let box = $('tfCapa'); if (!box){ box = document.createElement('div'); box.id = 'tfCapa'; document.body.appendChild(box); enlazar(box); }
    F = null; GAL.reps = reps; GAL.titulo = titulo;
    const marco = cuerpo => `<div class="tf-hoja" role="dialog" aria-modal="true" aria-label="Fotos y stock del equipo"><div class="tf-cab"><div class="tf-in"><div class="tf-fila"><button type="button" class="tf-x" data-cerrar aria-label="Volver"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><polyline points="15 6 9 12 15 18"/></svg></button><div class="tf-t"><b>Fotos y stock del equipo</b><small>${esc(titulo)} · últimas 5 semanas</small></div></div></div></div><div class="tf-cuerpo"><div class="tf-in" id="tfCuerpo">${cuerpo}</div></div></div>`;
    box.innerHTML = marco('<div class="tf-ia carga"><span class="tf-ia-spin"></span><div><b>Buscando las fichas…</b><small>Fotos y stock que envió tu equipo</small></div></div>');
    document.body.classList.add('fx-bloq');
    const info = await script();
    if (!info.tm2){ box.innerHTML = marco('<div class="tf-aviso">Falta actualizar el <b>script de Google</b> para que las fichas de TM2 se guarden en Drive.</div>'); return; }
    const vcs = new Set(reps.map(p => p.vc));
    GAL.filas = (await historial({sup: 'TODOS'})).filter(r => vcs.has(r['Repositor']));
    const vs = visitasDe(GAL.filas).filter(v => v.fotos.length || v.stock.length);
    if (!vs.length){ box.innerHTML = marco('<div class="tf-aviso">Todavía no hay fichas enviadas con fotos o stock.</div>'); return; }
    const dias = [...new Set(vs.map(v => v.f))];
    if (!GAL.dia || !dias.includes(GAL.dia)) GAL.dia = dias[0];
    const pintar = () => {
      const del = vs.filter(v => v.f === GAL.dia), nF = del.reduce((t, v) => t + v.fotos.length, 0);
      const alertas = del.reduce((t, v) => t.concat(v.fotos.filter(x => /repetida|sin fecha/i.test(x.ctl || ''))), []);
      box.querySelector('#tfCuerpo').innerHTML = `
        <div class="tf-gal-dias">${dias.map(d => `<button type="button" data-gdia="${d}" class="${d === GAL.dia ? 'on' : ''}">${esc(fechaC(d))}</button>`).join('')}</div>
        <div class="tf-gal-res"><span><b>${del.length}</b> ${del.length === 1 ? 'cliente' : 'clientes'}</span><span><b>${nF}</b> ${nF === 1 ? 'foto' : 'fotos'}</span><span><b>${del.filter(v => v.stock.length).length}</b> con stock</span>${alertas.length ? `<span class="mal"><b>${alertas.length}</b> ${alertas.length === 1 ? "foto" : "fotos"} a revisar</span>` : ''}</div>
        <button type="button" class="tf-btn tf-ppt" data-gppt>📊 Exportar PowerPoint del ${esc(fechaC(GAL.dia))}</button>
        ${del.map(v => `<article class="tf-vis">
          <div class="tf-vis-h"><b>${esc(v.cli)}</b><small>${esc(String(v.vn).split(' ').slice(0, 2).join(' '))} · ${esc(v.vc)} · ${esc(v.h)}</small></div>
          ${v.fotos.length ? `<div class="tf-gal">${v.fotos.map(x => { const c = CTL_TXT(x.ctl || ''), V = x.ia ? (VEREDICTO[x.ia.v] || VEREDICTO.no_comparable) : null;
            return `<a class="tf-gal-i" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="${urlFoto(x.id)}" alt="" loading="lazy">${V ? `<span class="tf-gal-v ${V[2]}">${V[0]} ${esc(x.ia.t || V[1])}</span>` : ''}<div><b>${esc(x.cat)}</b>${c ? `<small class="tf-gal-c ${c[0]}">${esc(c[1])}</small>` : ''}${x.faltan ? `<small>faltan ${esc(x.faltan)} caras</small>` : ''}</div></a>`; }).join('')}</div>` : ''}
          ${v.stock.length ? `<div class="tf-vstk"><div class="tf-vstk-h"><span>Stock en el PDV</span><span>Hoy</span><span>Antes</span></div>${v.stock.map(x => { const d = x.ant ? x.v - x.ant.v : null;
            return `<div class="tf-vstk-f"><span>${esc(tit(x.prod || x.cod))}<small>${esc(x.marca)}</small></span><b>${x.v}</b><span>${x.ant ? x.ant.v + ` <em class="${d > 0 ? 'sube' : d < 0 ? 'baja' : ''}">${d > 0 ? '▲+' + d : d < 0 ? '▼' + d : '='}</em>` : '—'}</span></div>`; }).join('')}</div>` : ''}
        </article>`).join('')}`;
      box.querySelectorAll('[data-gdia]').forEach(b => b.onclick = () => { GAL.dia = b.dataset.gdia; pintar(); box.querySelector('.tf-hoja').scrollTop = 0; });
      const bp = box.querySelector('[data-gppt]'); if (bp) bp.onclick = () => pptDia(del, bp);
    };
    pintar();
  }
  // ---------- PowerPoint del día: una diapositiva por cliente (fotos + stock) ----------
  const cargarJs = src => new Promise((ok, no) => { if (window.PptxGenJS) return ok(); const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = () => no(new Error('No se pudo descargar la librería del PowerPoint')); document.head.appendChild(x); });
  const medir = src => new Promise(ok => { const i = new Image(); i.onload = () => ok({w: i.naturalWidth, h: i.naturalHeight}); i.onerror = () => ok({w: 4, h: 3}); i.src = src; });
  async function traer64(ids, avance){
    const out = {};
    for (let i = 0; i < ids.length; i += 6){
      const l = ids.slice(i, i + 6);
      try {
        const j = await fetch(URL_F + '?' + new URLSearchParams({clave: CLAVE_F, accion: 'fotos64', ids: l.join(',')}), {redirect: 'follow'}).then(r => r.json());
        Object.keys((j && j.fotos) || {}).forEach(id => { const x = j.fotos[id]; if (x && x.b64) out[id] = 'data:' + (x.mime || 'image/jpeg') + ';base64,' + x.b64; });
      } catch(e){}
      avance(Math.min(1, (i + 6) / ids.length));
    }
    return out;
  }
  async function pptDia(vs, btn){
    const txt = t => { if (btn) btn.textContent = t; };
    btn.disabled = true;
    try {
      txt('Preparando el PowerPoint…');
      await cargarJs('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js');
      const ids = [...new Set(vs.reduce((a, v) => a.concat(v.fotos.map(x => x.id)), []))];
      const imgs = window.__fotoPiloto ? Object.fromEntries(ids.map(id => [id, window.__fotoPiloto(id)]).filter(x => x[1])) : await traer64(ids, p => txt(`Trayendo fotos… ${Math.round(p * 100)}%`));
      const pres = new window.PptxGenJS(); pres.layout = 'LAYOUT_WIDE'; pres.title = 'Fotos y stock TM2';
      const NAV = '0A2A36', TEAL = '0FA593', ORO = 'FFB627', dia = vs[0] ? vs[0].f : hoy();
      let s = pres.addSlide(); s.background = {color: NAV};
      s.addText('FOTOS Y STOCK DEL PDV', {x: 0.6, y: 2.1, w: 12, h: 0.5, fontFace: 'Arial', fontSize: 16, bold: true, color: ORO, charSpacing: 3});
      s.addText(GAL.titulo, {x: 0.6, y: 2.65, w: 12, h: 1.1, fontFace: 'Arial', fontSize: 40, bold: true, color: 'FFFFFF', fit: 'shrink'});
      s.addText('Canal Mayorista TM2 · ' + fechaC(dia) + '/' + dia.slice(0, 4), {x: 0.6, y: 3.8, w: 12, h: 0.5, fontFace: 'Arial', fontSize: 18, color: 'BFE8DF'});
      [['Clientes', vs.length], ['Fotos', ids.length], ['Con stock', vs.filter(v => v.stock.length).length]].forEach(([t, n], i) => {
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, {x: 0.6 + i * 2.6, y: 4.9, w: 2.3, h: 1.3, fill: {color: '12404E'}, line: {color: '1E5A6B'}, rectRadius: 0.12});
        s.addText([{text: String(n), options: {fontSize: 32, bold: true, color: 'FFFFFF', breakLine: true}}, {text: t, options: {fontSize: 13, color: 'BFE8DF'}}], {x: 0.6 + i * 2.6, y: 4.9, w: 2.3, h: 1.3, align: 'center', valign: 'middle', fontFace: 'Arial'});
      });
      let n = 0;
      for (const v of vs){
        n++; txt(`Armando ${n} de ${vs.length}…`);
        s = pres.addSlide(); s.background = {color: 'FFFFFF'};
        s.addShape(pres.shapes.RECTANGLE, {x: 0, y: 0, w: 13.33, h: 1.0, fill: {color: NAV}, line: {color: NAV}});
        s.addText(v.cli, {x: 0.4, y: 0.1, w: 12.5, h: 0.5, fontFace: 'Arial', fontSize: 22, bold: true, color: 'FFFFFF', fit: 'shrink'});
        s.addText(`${v.vc} · ${String(v.vn).split(' ').slice(0, 2).join(' ')} · ${fechaC(v.f)} · ${v.h}`, {x: 0.4, y: 0.58, w: 12.5, h: 0.32, fontFace: 'Arial', fontSize: 13, color: 'BFE8DF'});
        const conStock = v.stock.length > 0, AW = conStock ? 7.6 : 12.5, fotos = v.fotos.slice(0, 4);
        const cols = fotos.length > 1 ? 2 : 1, filas = fotos.length > 2 ? 2 : 1, cw = (AW - (cols - 1) * 0.15) / cols, ch = (6.1 - (filas - 1) * 0.15) / filas;
        for (let i = 0; i < fotos.length; i++){
          const x = fotos[i], X = 0.4 + (i % cols) * (cw + 0.15), Y = 1.2 + Math.floor(i / cols) * (ch + 0.15), src = imgs[x.id];
          s.addShape(pres.shapes.RECTANGLE, {x: X, y: Y, w: cw, h: ch, fill: {color: 'EEF1F6'}, line: {color: 'E3E8F0'}});
          if (src){ const m = await medir(src), k = Math.min(cw / m.w, (ch - 0.35) / m.h), w = m.w * k, h = m.h * k; s.addImage({data: src, x: X + (cw - w) / 2, y: Y + (ch - 0.35 - h) / 2, w, h}); }
          else s.addText('No se pudo traer la foto', {x: X, y: Y, w: cw, h: ch - 0.35, align: 'center', valign: 'middle', fontFace: 'Arial', fontSize: 12, color: '5B6B85'});
          const c = CTL_TXT(x.ctl || '');
          s.addText(x.cat + (c ? '   ' + c[1].replace(/^\S+\s/, '') : ''), {x: X + 0.1, y: Y + ch - 0.35, w: cw - 0.2, h: 0.33, fontFace: 'Arial', fontSize: 11, bold: true, color: c && c[0] === 'mal' ? 'C92A2A' : c && c[0] === 'ojo' ? 'B7791F' : '1C2A44', fit: 'shrink'});
        }
        if (!fotos.length) s.addText('Sin fotos en esta visita', {x: 0.4, y: 1.2, w: AW, h: 6.1, align: 'center', valign: 'middle', fontFace: 'Arial', fontSize: 14, color: '8090AA'});
        if (conStock){
          const H = ['Stock en el PDV', 'Hoy', 'Antes'].map(t => ({text: t, options: {bold: true, color: 'FFFFFF', fill: {color: TEAL}}}));
          const rows = v.stock.slice(0, 16).map(x => { const d = x.ant ? x.v - x.ant.v : null; return [{text: tit(x.prod || x.cod), options: {fontSize: 10}}, {text: String(x.v), options: {bold: true, align: 'center'}}, {text: x.ant ? x.ant.v + (d ? (d > 0 ? ' ▲+' : ' ▼') + d : ' =') : '—', options: {align: 'center', color: d > 0 ? '0E8A5F' : d < 0 ? 'C92A2A' : '5B6B85', bold: !!d}}]; });
          s.addTable([H].concat(rows), {x: 8.2, y: 1.2, w: 4.75, fontFace: 'Arial', fontSize: 11, color: '1C2A44', border: {type: 'solid', color: 'DDE3EC', pt: 1}, colW: [2.95, 0.8, 1.0], rowH: 0.34});
          if (v.stock.length > 16) s.addText(`+ ${v.stock.length - 16} productos más`, {x: 8.2, y: 7.05, w: 4.75, h: 0.3, fontFace: 'Arial', fontSize: 10, color: '8090AA', align: 'right'});
        }
      }
      txt('Guardando…');
      const blob = await pres.write({outputType: 'blob'}), u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = `Fotos_y_stock_TM2_${dia}.pptx`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
      toast('PowerPoint descargado');
    } catch(e){ toast('No se pudo armar el PowerPoint: ' + e.message); }
    btn.disabled = false; txt('📊 Exportar PowerPoint del ' + fechaC(vs[0] ? vs[0].f : hoy()));
  }

  // ---------- Excel del sugerido (solo supervisoras / vista general) ----------
  const ENC = ['Repositor', 'Nombre repositor', 'Cliente', 'Ciudad', 'Segmento', 'Marca', 'Categoría', 'Código', 'Descripción', 'Referencia', 'Cód. barras', 'Góndola sugerida', 'Check out sugerido'];
  function filasIng(p, c){
    const A = datosCliente(c); if (!A) return [];
    const out = [];
    A.ing.forEach(x => x.skus.forEach(a => { const s = a.seg[A.seg]; out.push([p.vc, p.nombre, c.nombre, c.ciudad, 'Mayorista ' + A.seg, tit(a.marca), tit(a.cat), +a.cod, a.desc, a.ref, a.barra, s.g || 0, s.co || 0]); }));
    return out;
  }
  function libro(nombre, filas){
    const ws = XLSX.utils.aoa_to_sheet([ENC].concat(filas));
    ws['!cols'] = [9, 22, 34, 14, 12, 16, 22, 9, 40, 16, 15, 10, 10].map(w => ({wch: w}));
    ws['!autofilter'] = {ref: 'A1:M' + (filas.length + 1)};
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Sugerido ingreso');
    XLSX.writeFile(wb, nombre);
  }
  const limpio = s => norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
  // Descarga un Excel fijo de la carpeta "descargas" del repositorio (se actualiza subiendo el archivo nuevo con el mismo nombre)
  async function bajarArchivo(ruta, nombre){
    try {
      const r = await fetch(ruta + '?v=' + Date.now(), {cache: 'no-store'}); if (!r.ok) throw new Error('no está');
      const u = URL.createObjectURL(await r.blob()), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
    } catch (e){ alert('Todavía no está subido el archivo ' + nombre + ' en la carpeta descargas.'); return false; }
  }
  const SUGERIDO_MAY = ['descargas/SUGERIDOS_MAYORISTAS.xlsx', 'SUGERIDOS_MAYORISTAS.xlsx'];
  function excelCliente(){ return bajarArchivo(...SUGERIDO_MAY); }

  // Todo el equipo (lo usa la pantalla principal de la supervisora)
  function excelEquipo(reps, nombre){
    const f = []; reps.forEach(p => p.cl.forEach(c => filasIng(p, c).forEach(x => f.push(x))));
    if (!f.length) return false;
    libro('Sugerido_ingreso_' + limpio(nombre) + '_' + hoy() + '.xlsx', f); return true;
  }

  // La pestaña "Sugerido" del Excel de Marcas Foco, solo el bloque MODERNO MAYORISTAS (mismo formato)
  function excelSugerido(){ return bajarArchivo(...SUGERIDO_MAY); }


  window.Ficha = {historial, iniciar: d => { D = d; cargarImagenes(); }, abrir, datosCliente, excelEquipo, excelSugerido, galeria};
})();
