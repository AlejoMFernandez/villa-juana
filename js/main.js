const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esDesk = () => matchMedia('(min-width: 900px)').matches;

// La línea del logo: un solo trazo, de la puerta (abajo a la derecha) hasta el centro de la espiral.
const P = [[251,272],[251,96],[138,17],[19,94],[19,262],[212,262],[224,116],[51,113],[65,230],[194,223],[187,157],[108,153],[119,182]];
const D = 'M' + P.map(p => p.join(' ')).join(' L');
$$('.linea-logo').forEach(p => p.setAttribute('d', D));

/* ---------- HERO: la casa ventana ---------- */
const ven = $('.ha-ventana');
$$('.ha-fondo .ha-foto').forEach(f => { const c = f.cloneNode(true); ven.append(c); f.querySelector('img').alt = ''; f.setAttribute('aria-hidden', 'true'); });
let rotT;
function rotarFotos() {
  clearInterval(rotT); if (reduce) return;
  rotT = setInterval(() => {
    if (document.hidden) return;
    [$$('.ha-fondo .ha-foto'), $$('.ha-ventana .ha-foto')].forEach(fs => { const i = fs.findIndex(f => f.classList.contains('on')); fs[i]?.classList.remove('on'); fs[(i + 1) % fs.length].classList.add('on'); });
  }, 5200);
}
// las fotos siguientes del hero se piden recién después de la primera
addEventListener('load', () => $$('.ha-foto img[loading="lazy"]').forEach(i => i.loading = 'eager'));

function trazar(path, ms, delay = 0) {
  if (!path || reduce) return;
  const L = path.getTotalLength();
  path.style.strokeDasharray = L; path.style.strokeDashoffset = L; path.getBoundingClientRect();
  path.style.transition = `stroke-dashoffset ${ms}ms cubic-bezier(.65,0,.25,1) ${delay}ms`; path.style.strokeDashoffset = 0;
  setTimeout(() => { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; path.style.transition = ''; }, ms + delay + 50);
}
function entradaHero() {
  const els = [$('.ha-v'), $('.ha-j'), $('.ha-pie')];
  els.forEach((el, i) => el.animate([{ opacity: 0, transform: `translate(${i === 0 ? -30 : i === 1 ? 30 : 0}px, ${i === 2 ? 18 : 0}px)` }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 80 * i, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  $('.ha-ventana').animate([{ clipPath: 'polygon(7.2% 97.1%,52.3% 97.1%,95.1% 97.1%,95.1% 97.1%,7.2% 97.1%)' }, { clipPath: 'polygon(7.2% 33.8%,52.3% 6.1%,95.1% 34.5%,95.1% 97.1%,7.2% 97.1%)' }], { duration: 900, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'backwards' });
}
async function intro() {
  const html = document.documentElement, box = $('.intro');
  if (!html.classList.contains('con-intro')) { entradaHero(); return; }
  const desk = esDesk(), logo = $('.intro__logo'), path = $('path', logo);
  const foto = $('.ha-fondo .ha-foto.on img');
  const fotoOk = foto && !foto.complete ? new Promise(r => { foto.onload = foto.onerror = r; }) : Promise.resolve();
  trazar(path, desk ? 1100 : 900);
  setTimeout(() => box.classList.add('nombre'), desk ? 380 : 300);
  await Promise.race([Promise.all([document.fonts?.ready, fotoOk, new Promise(r => setTimeout(r, desk ? 1250 : 1000))]), new Promise(r => setTimeout(r, 2200))]);
  const target = $('.ha-casa svg'), a = logo.getBoundingClientRect(), b = target.getBoundingClientRect();
  box.classList.add('sale');
  const dur = desk ? 650 : 520, k = b.width / a.width;
  logo.style.transformOrigin = '0 0'; target.style.opacity = 0;
  logo.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${k})` }], { duration: dur, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }).finished.then(() => {
    target.style.opacity = ''; box.classList.add('fin'); html.classList.remove('con-intro');
  });
  setTimeout(entradaHero, dur * .55);
}

/* ---------- barra y botón fijo: aparecen al dejar el hero ---------- */
const barra = $('[data-barra]'), fijo = $('[data-fijo]');
new IntersectionObserver(([en]) => { const fuera = !en.isIntersecting; barra.classList.toggle('on', fuera); fijo.classList.toggle('on', fuera); document.documentElement.classList.toggle('en-hero', !fuera); }, { threshold: 0, rootMargin: '-64px 0px 0px 0px' }).observe($('.hero'));
const menu = $('#menu'), bMenu = $('.barra__menu');
function menuAbre(si) { menu.hidden = !si; bMenu.setAttribute('aria-expanded', si); bMenu.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú'); document.body.classList.toggle('menu-abierto', si); }
bMenu.addEventListener('click', () => menuAbre(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) menuAbre(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) menuAbre(false); });

/* ---------- carruseles: dedo nativo + arrastre fluido con el mouse ---------- */
function carrusel(car) {
  const pista = $('.car__pista', car), sl = $$('.car__sl', car), dots = $$('.car__dots i', car), n = $('[data-i]', car);
  const idx = () => Math.round(pista.scrollLeft / pista.clientWidth);
  let ult = -1;
  const marcar = () => { const i = idx(); if (i === ult) return; ult = i; n.textContent = i + 1; dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
  pista.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true }); marcar();
  const ir = (i) => pista.scrollTo({ left: Math.max(0, Math.min(sl.length - 1, i)) * pista.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  $('.car__fl--l', car).addEventListener('click', () => ir(idx() - 1));
  $('.car__fl--r', car).addEventListener('click', () => ir(idx() + 1));
  pista.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); ir(idx() - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); ir(idx() + 1); } });
  // mouse: arrastrar desde cualquier punto (sin agarrar la foto ni seleccionar texto)
  let x0 = 0, s0 = 0, v = 0, lx = 0, lt = 0, mov = false, activo = false;
  pista.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    activo = true; mov = false; x0 = lx = e.clientX; s0 = pista.scrollLeft; lt = performance.now(); v = 0;
    pista.setPointerCapture(e.pointerId); pista.classList.add('arr'); e.preventDefault();
  });
  pista.addEventListener('pointermove', e => {
    if (!activo) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) mov = true;
    const t = performance.now(); v = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t;
    pista.scrollLeft = s0 - dx;
  });
  const soltar = () => {
    if (!activo) return; activo = false;
    const w = pista.clientWidth, base = pista.scrollLeft / w;
    let i = Math.round(base); if (Math.abs(v) > .35) i = v < 0 ? Math.ceil(base) : Math.floor(base);
    pista.classList.remove('arr'); ir(i);
  };
  pista.addEventListener('pointerup', soltar); pista.addEventListener('pointercancel', soltar);
  pista.addEventListener('click', e => { if (mov) { e.preventDefault(); e.stopPropagation(); mov = false; return; } const im = e.target.closest('.car__sl'); if (im) abrirVisor('u', car.closest('.casa').dataset.id, sl.indexOf(im)); }, true);
}
$$('[data-car]').forEach(carrusel);

/* ---------- "Cómo es por dentro": el texto aparece sobre las fotos (no empuja nada) ---------- */
$$('[data-dentro]').forEach(b => b.addEventListener('click', () => {
  const d = document.getElementById('dentro-' + b.dataset.dentro), abre = d.hidden;
  d.hidden = !abre; b.setAttribute('aria-expanded', abre);
}));
$$('[data-dentro-x]').forEach(x => x.addEventListener('click', () => $(`[data-dentro="${x.dataset.dentroX}"]`).click()));
$$('[data-ver]').forEach(b => b.addEventListener('click', () => { const d = document.getElementById('dentro-' + b.dataset.ver); if (d && !d.hidden) $(`[data-dentro="${b.dataset.ver}"]`).click(); }, true));

/* ---------- filtro "¿Cuántos son?" ---------- */
$$('.filtro .chip').forEach(b => b.addEventListener('click', () => {
  $$('.filtro .chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  const p = +b.dataset.p; $$('.casa').forEach(c => c.classList.toggle('no', p > 0 && +c.dataset.cap < p));
}));

/* ---------- datos de fotos ---------- */
let FOTOS = null;
const fotosListos = fetch('js/fotos.json?v=1').then(r => r.json()).then(d => (FOTOS = d));

/* ---------- visor: la foto entra completa, se pasa con el dedo, flechas o teclado ---------- */
const visor = $('[data-visor]'), vImg = $('[data-v-img]'), vEsc = $('[data-v-esc]');
let vLista = [], vI = 0, vTipo = '', vId = '', vVolver = null;
function vPintar() {
  const f = vLista[vI]; vImg.classList.add('cargando');
  const im = new Image(); im.decoding = 'async'; im.src = f.b;
  const listo = () => { if (vLista[vI] !== f) return; vImg.src = f.b; vImg.width = f.w; vImg.height = f.h; vImg.classList.remove('cargando'); };
  im.complete ? listo() : (im.onload = listo);
  $('[data-v-n]').textContent = `${vI + 1} / ${vLista.length}`;
  // precarga la siguiente
  const sig = vLista[(vI + 1) % vLista.length]; if (sig) { const p = new Image(); p.src = sig.b; }
}
function abrirVisor(tipo, id, i = 0) {
  if (!FOTOS) return;
  vTipo = tipo; vId = id; vLista = tipo === 'u' ? FOTOS.u[id] : FOTOS.g[id]; vI = i; vVolver = document.activeElement;
  vImg.alt = tipo === 'u' ? `Fotos de ${FOTOS.un[id]}` : FOTOS.gn[id][0];
  $('[data-v-tit]').textContent = tipo === 'u' ? FOTOS.un[id] : FOTOS.gn[id][0];
  const bf = $('[data-v-fechas]'); bf.hidden = tipo !== 'u'; if (tipo === 'u') { bf.dataset.kitOpen = 'estadias'; bf.dataset.kitHab = id; }
  visor.hidden = false; document.body.classList.add('visor-abierto'); vPintar(); $('[data-v-cerrar]').focus();
}
function cerrarVisor() { visor.hidden = true; document.body.classList.remove('visor-abierto'); vImg.removeAttribute('src'); vVolver?.focus?.(); }
const vMover = (d) => { vI = (vI + d + vLista.length) % vLista.length; vPintar(); };
$('[data-v-cerrar]').addEventListener('click', cerrarVisor);
$$('[data-v-dir]').forEach(b => b.addEventListener('click', () => vMover(+b.dataset.vDir)));
$('[data-v-fechas]').addEventListener('click', () => cerrarVisor());
visor.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarVisor(); if (e.key === 'ArrowLeft') vMover(-1); if (e.key === 'ArrowRight') vMover(1); });
vEsc.addEventListener('click', e => { if (e.target === vEsc) cerrarVisor(); });
let vx = null, vy = 0;
vEsc.addEventListener('pointerdown', e => { vx = e.clientX; vy = e.clientY; });
vEsc.addEventListener('pointerup', e => { if (vx == null) return; const dx = e.clientX - vx, dy = e.clientY - vy; vx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) vMover(dx < 0 ? 1 : -1); });
$$('[data-ver]').forEach(b => b.addEventListener('click', () => abrirVisor('u', b.dataset.ver, 0)));

/* ---------- galería por lugares ---------- */
const mos = $('[data-mosaico]'); let gAct = 'pileta';
function pintarGaleria(k, animar) {
  gAct = k; const L = FOTOS.g[k], max = esDesk() ? 5 : L.length;
  mos.innerHTML = L.slice(0, max).map((f, i) => `<button type="button" class="mos__f${animar ? ' entra' : ''}" style="animation-delay:${i * 60}ms" data-gi="${i}" aria-label="Ver foto ${i + 1} de ${esc(FOTOS.gn[k][0])}"><img src="${i === 0 && esDesk() ? f.b : f.s}" width="${f.w}" height="${f.h}" alt="" loading="lazy" decoding="async" draggable="false">${esDesk() && i === max - 1 && L.length > max ? `<span class="mos__mas">+ ${L.length - max + 1} fotos</span>` : ''}</button>`).join('');
  $('[data-ver-g]').textContent = `Ver las ${L.length} fotos de ${FOTOS.gn[k][0].toLowerCase()}`;
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
mos.addEventListener('click', e => { const b = e.target.closest('[data-gi]'); if (b) abrirVisor('g', gAct, +b.dataset.gi); });
$('[data-ver-g]').addEventListener('click', () => abrirVisor('g', gAct, 0));
$$('.chips .chip').forEach(b => b.addEventListener('click', () => { $$('.chips .chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); pintarGaleria(b.dataset.g, true); }));
fotosListos.then(() => pintarGaleria('pileta', false));
let dPrev = esDesk(); addEventListener('resize', () => { if (esDesk() !== dPrev) { dPrev = esDesk(); pintarGaleria(gAct, false); } }, { passive: true });

/* ---------- mapa (Leaflet + OpenStreetMap, se carga al acercarse) ---------- */
const LAT = -34.0400092, LNG = -53.5447222;
function cargarMapa() {
  const el = $('[data-mapa]');
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.append(css);
  const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  sc.onload = () => {
    const L = window.L;
    const map = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView([LAT, LNG], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const pin = L.divIcon({ className: 'pin-vj', iconSize: [56, 64], iconAnchor: [28, 62], html: `<div class="pin-vj__in"><svg viewBox="-24 -24 312 340" aria-hidden="true"><path d="M-6 290 L-6 88 L138 -8 L270 88 L270 290 Z" fill="#F4F1E8" stroke="#263126" stroke-width="8"/><path d="${D}" fill="none" stroke="#55543A" stroke-width="22"/><path d="M118 290 L138 330 L158 290" fill="#263126"/></svg></div>` });
    L.marker([LAT, LNG], { icon: pin, title: 'Villa Juana', keyboard: false }).addTo(map);
  };
  sc.onerror = () => { el.innerHTML = `<div class="mapa__falla"><p>Tiburón y Medusa, Punta del Diablo</p><a class="btn-linea" href="https://www.google.com/maps/search/?api=1&query=Villa%20Juana%20bungalows%20%26%20suites&query_place_id=ChIJ23OW4Z4tc5UR72Rva4o01rQ" target="_blank" rel="noopener"><span>Ver en Google Maps</span></a></div>`; };
  document.head.append(sc);
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); cargarMapa(); } }, { rootMargin: '600px' }).observe($('[data-mapa]'));

  /* ---------- WOW: un día en Villa Juana (la línea del logo se dibuja con el scroll) ---------- */
  function dia() {
    const track = $('.dia__track'); if (!track) return;
    const base = $('.dia__base'), trazo = $('.dia__trazo'), svg = $('.dia__linea');
    let L = 0, Lpre = 0, S = [], casaTop = 0, casaH = 1;
    function armar() {
      const tr = track.getBoundingClientRect();
      const rel = r => ({ l: r.left - tr.left, r: r.right - tr.left, t: r.top - tr.top, b: r.bottom - tr.top, w: r.width, h: r.height });
      const arts = $$('.dia__p').map(p => rel(p.getBoundingClientRect()));
      const fotos = $$('.dia__p .dia__foto').map(f => rel(f.getBoundingClientRect()));
      const lados = $$('.dia__p').map(p => p.classList.contains('dia__p--izq') ? 'izq' : 'der');
      const g = esDesk() ? 34 : 15;
      // celu: la línea va por el costado libre de toda la parada; desktop: pegada al borde de la foto
      const xs = arts.map((a, i) => esDesk() ? (lados[i] === 'izq' ? fotos[i].r + g : fotos[i].l - g) : (lados[i] === 'izq' ? a.r + g : a.l - g));
      let d = `M${xs[0]} ${arts[0].t - 70}`;
      arts.forEach((r, i) => {
        d += ` L${xs[i]} ${r.b}`;
        if (i < arts.length - 1) { const ym = (r.b + arts[i + 1].t) / 2; d += ` L${xs[i]} ${ym} L${xs[i + 1]} ${ym} L${xs[i + 1]} ${arts[i + 1].t}`; }
      });
      const c = rel($('.dia__casa').getBoundingClientRect()), k = c.w / 264;
      const pt = ([x, y]) => [c.l + x * k, c.t + y * k];
      const [x0, y0] = pt(P[0]); const yLow = y0 + 18;
      const last = xs[xs.length - 1], lb = arts[arts.length - 1].b;
      const ymF = (lb + c.t) / 2, xR = Math.min(tr.width - 4, c.l + 264 * k + (esDesk() ? 60 : 22));
      d += ` L${last} ${ymF} L${xR} ${ymF} L${xR} ${yLow} L${x0} ${yLow}`;
      const dPre = d + ` L${x0} ${y0}`;
      d = dPre;
      svg.setAttribute('viewBox', `0 0 ${tr.width} ${tr.height}`);
      base.setAttribute('d', d); trazo.setAttribute('d', d);
      base.style.strokeWidth = trazo.style.strokeWidth = '';
      // tramo de la casa con el grosor del logo
      L = trazo.getTotalLength();
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); tmp.setAttribute('d', dPre); svg.append(tmp); Lpre = tmp.getTotalLength(); tmp.remove();
      S = []; for (let l = 0; l <= Lpre; l += 6) S.push([l, trazo.getPointAtLength(l).y]);
      casaTop = c.t; casaH = c.h;
      trazo.style.strokeDasharray = `0 ${L + 10}`;
      pintar();
    }
    let rq = 0;
    function pintar() {
      rq = 0; if (!S.length) return;
      const tr = track.getBoundingClientRect();
      const tY = innerHeight * .62 - tr.top;
      let drawn = 0;
      for (const [l, y] of S) { if (y <= tY) drawn = l; else break; }
      trazo.style.strokeDasharray = `${drawn} ${L + 10}`;
    }
    addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(pintar); }, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(armar), { passive: true });
    $$('.dia__p img, .dia__fin img').forEach(im => { if (!im.complete) im.addEventListener('load', () => requestAnimationFrame(armar), { once: true }); });
    document.fonts?.ready.then(armar);
    armar();
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } }), { threshold: .22 });
    $$('.dia__p, .dia__fin').forEach(el => io.observe(el));
    if (reduce) { $$('.dia__p, .dia__fin').forEach(el => el.classList.add('visto')); }
  }


/* ---------- entradas al scroll ---------- */
const ioRv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); ioRv.unobserve(en.target); } }), { threshold: .14 });
$$('.rv').forEach(el => ioRv.observe(el));

rotarFotos(); dia(); intro();

/* ---------- kit: estadías por WhatsApp + panel del dueño (se carga después de la primera pantalla) ---------- */
let kit = null, pedido = null;
// si tocan "Ver fechas" antes de que el kit termine de cargar, se abre apenas esté
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kit-open="estadias"]'); if (!b || kit) return;
  e.preventDefault(); e.stopImmediatePropagation(); pedido = { habitacion: b.dataset.kitHab }; cargarKit();
}, true);
let kitP = null;
function cargarKit() {
  kitP ||= import('../kit/kit.js?v=1').then(({ initKit }) => initKit({ config: 'cliente.json', badge: true, imagenes: { lqip: 'img/lqip.json' } })).then(k => {
    kit = k;
    const tar = kit.estadias?.config?.tarifas;
    if (tar) $$('[data-desde]').forEach(b => { const id = b.dataset.desde; const vals = [tar.base?.[id], ...(tar.temporadas || []).map(t => t.precios?.[id])].filter(v => v != null); if (vals.length) b.innerHTML = `<small>desde</small>U$S ${Math.min(...vals)}`; });
    if (pedido) { kit.estadias.abrir(pedido); pedido = null; }
    return kit;
  });
  return kitP;
}
if (document.readyState === 'complete') setTimeout(cargarKit, 300); else addEventListener('load', () => setTimeout(cargarKit, 300));

/* ---------- final del día: la línea gruesa arma la casa con su espiral ---------- */
const logoFin = $('.dia__logo path'); logoFin.setAttribute('d', D);
if (!reduce) { const L = logoFin.getTotalLength(); logoFin.style.strokeDasharray = L; logoFin.style.strokeDashoffset = L; }
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); logoFin.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(.65,0,.25,1)'; logoFin.style.strokeDashoffset = 0; }, { threshold: .45 }).observe($('.dia__casa'));

/* ---------- fotos del día: vista previa borrosa + se descubren recién cargadas ---------- */
const figsDia = $$('.dia__foto');
figsDia.forEach(f => { const im = $('img', f); im.addEventListener('load', () => f.classList.add('ok'), { once: true }); });
// se piden con anticipación (1,5 pantallas antes) para que la foto ya esté lista cuando se descubre
const ioPide = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const im = $('img', e.target); if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } ioPide.unobserve(e.target); }), { rootMargin: '150% 0px' });
figsDia.forEach(f => ioPide.observe(f));
fetch('img/lqip.json').then(r => r.json()).then(m => figsDia.forEach(f => { const im = $('img', f); const k = im.dataset.src || im.getAttribute('src'); if (m[k]) f.style.setProperty('--ph', `url("${m[k]}")`); })).catch(() => {});

/* ---------- botón fijo: se esconde donde ya hay un "Ver fechas" a la vista y al llegar al pie ---------- */
const tapan = new Set();
new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)); document.documentElement.classList.toggle('en-pie', tapan.size > 0); }, { threshold: .2 }).observe($('.pie'));
const ioTapa = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)); document.documentElement.classList.toggle('en-pie', tapan.size > 0); }, { threshold: .5 });
[$('.reserva__cab .btn-linea'), $('.dia__fin .btn-linea')].forEach(el => el && ioTapa.observe(el));

/* ---------- la píldora del panel no tapa el WOW en el celu ---------- */
new IntersectionObserver(([e]) => document.documentElement.classList.toggle('en-wow', e.isIntersecting), { threshold: 0, rootMargin: '-20% 0px -20% 0px' }).observe($('.dia'));
