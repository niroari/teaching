/* atlas.js: the behaviour of the borders atlas. Texts are in content.js, geometry in data/geo.js. */
(function () {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])).replace(/\d+–\d+/g, '\u2066$&\u2069'); // keep ranges like 5–10 in reading order
  const GEO = Object.fromEntries(window.GEO.features.map(f => [f.properties.id, f]));
  const ST = C.stations, byId = Object.fromEntries(ST.map(s => [s.id, s]));
  const yr = s => s.year || s.id;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => window.innerWidth <= 760;
  const KINDS = { ...C.kinds, quiz: { name: '?', color: '#FFFFFF', dash: null } };
  let projector = false;
  try { projector = localStorage.getItem('projector') === '1'; } catch (e) {}

  // ---------------- The map itself: satellite image, relief, then our areas and lines ----------------
  const here = new URL('.', location.href).href;
  const WIDE = [24, 21, 46, 41], MID = [31.65, 27.1, 36.55, 33.95], NEAR = [34.15, 29.4, 36.1, 33.7];
  const sat = (minzoom, maxzoom, bounds) => ({ type: 'raster', tiles: [here + 'tiles/sat/{z}/{x}/{y}.jpg'], tileSize: 256, minzoom, maxzoom, bounds });
  const dem = () => ({ type: 'raster-dem', encoding: 'terrarium', tiles: [here + 'tiles/dem/{z}/{x}/{y}.png'], tileSize: 256, minzoom: 4, maxzoom: 9, bounds: MID });
  const look = { 'raster-saturation': -0.22, 'raster-contrast': 0.08, 'raster-brightness-max': 0.64, 'raster-fade-duration': 150 };
  const match = (get, prop, other) => ['match', ['get', 'k'], ...Object.entries(get).flatMap(([k, v]) => [k, prop(v)]), other];

  function hatch(color) {
    const n = 16, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.strokeStyle = color; x.lineWidth = 3.4;
    x.beginPath(); for (const o of [-n, 0, n]) { x.moveTo(o, n); x.lineTo(o + n, 0); } x.stroke();
    return x.getImageData(0, 0, n, n);
  }
  // White dots: tells "Israeli law applied" from the blue stripes of "held by the army", by shape and not only by colour
  function dots() {
    const n = 14, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(n / 2, n / 2, 2.3, 0, 7); x.fill();
    return x.getImageData(0, 0, n, n);
  }
  function style() {
    const layers = [
      { id: 'bg', type: 'background', paint: { 'background-color': '#0A1420' } },
      { id: 'sat1', type: 'raster', source: 'sat1', paint: look }, { id: 'sat2', type: 'raster', source: 'sat2', paint: look }, { id: 'sat3', type: 'raster', source: 'sat3', paint: look },
      { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': 0.42, 'hillshade-shadow-color': '#05070B', 'hillshade-highlight-color': '#FFE9C4', 'hillshade-accent-color': '#0B0E13' } },
    ];
    const empty = { type: 'FeatureCollection', features: [] };
    const sources = { sat1: sat(4, 8, WIDE), sat2: sat(9, 10, MID), sat3: sat(11, 11, NEAR), shade: dem(), dem: dem(), arrows: { type: 'geojson', data: empty } };
    for (const s of ['areas', 'areasNew']) {
      sources[s] = { type: 'geojson', data: empty };
      layers.push(
        { id: s + '-fill', type: 'fill', source: s, paint: { 'fill-color': match(C.fills, f => f.color, '#888'), 'fill-opacity': match(C.fills, f => f.hatch ? f.base || 0.1 : f.op, 0.4) } },
        { id: s + '-hatch', type: 'fill', source: s, filter: ['in', ['get', 'k'], ['literal', Object.keys(C.fills).filter(k => C.fills[k].hatch)]], paint: { 'fill-pattern': match(C.fills, f => f.dots ? 'dots' : 'hatch', 'hatch'), 'fill-opacity': 0.9 } },
        { id: s + '-edge', type: 'line', source: s, paint: { 'line-color': match(C.fills, f => f.color, '#888'), 'line-width': 1.2, 'line-opacity': 0.75 } });
    }
    layers.push({ id: 'arrows', type: 'fill', source: 'arrows', paint: { 'fill-color': '#FF7A4D', 'fill-opacity': 0.88, 'fill-outline-color': '#05070B' } });
    for (const s of ['lines', 'linesNew']) {
      sources[s] = { type: 'geojson', data: empty };
      layers.push({ id: s + '-case', type: 'line', source: s, layout: { 'line-join': 'round', 'line-cap': 'butt' }, paint: { 'line-color': '#05070B', 'line-opacity': 0.6, 'line-width': 6 } });
      for (const k in KINDS) layers.push({ id: `${s}-${k}`, type: 'line', source: s, filter: ['==', ['get', 'k'], k], layout: { 'line-join': 'round', 'line-cap': 'butt' }, paint: { 'line-color': KINDS[k].color, 'line-width': 3, ...(KINDS[k].dash ? { 'line-dasharray': KINDS[k].dash } : {}) } });
    }
    return { version: 8, sources, layers, terrain: { source: 'dem', exaggeration: 1.7 },
      sky: { 'sky-color': '#0A1420', 'horizon-color': '#24374F', 'fog-color': '#0A1420', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.85 } };
  }

  // A line cut to its first part, so it can be "drawn" on the map
  const partsOf = g => g.type === 'MultiPolygon' ? g.coordinates.flat() : g.type === 'LineString' ? [g.coordinates] : g.coordinates; // an area's outline can be drawn too
  const lengths = {};
  function cutLine(id, t) {
    const parts = partsOf(GEO[id].geometry);
    lengths[id] ??= parts.map(p => { let s = 0; return p.map((c, i) => s += i ? Math.hypot((c[0] - p[i - 1][0]) * 0.85, c[1] - p[i - 1][1]) : 0); });
    return parts.map((p, n) => {
      const L = lengths[id][n], goal = L[L.length - 1] * t;
      let i = 1; while (i < L.length - 1 && L[i] < goal) i++;
      const f = Math.min(1, (goal - L[i - 1]) / (L[i] - L[i - 1] || 1));
      return [...p.slice(0, i), [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]];
    });
  }
  function arrow([a, b]) {
    const k = 0.85, dx = (b[0] - a[0]) * k, dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], v = [-u[1], u[0]];
    const at = (along, side) => [a[0] + (u[0] * along + v[0] * side) / k, a[1] + u[1] * along + v[1] * side];
    const w = 0.035, h = 0.15, ring = [at(0, w * 0.4), at(L - h, w), at(L - h, w * 2.6), at(L, 0), at(L - h, -w * 2.6), at(L - h, -w), at(0, -w * 0.4)];
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } };
  }

  /* One scene = one map that can show a state: { a: areas, l: lines, fresh, tags, pins, arrows } */
  function makeScene(el) {
    const map = new maplibregl.Map({
      container: el, style: style(), center: [34.9, 31.4], zoom: 5.6, pitch: 20, minZoom: 4.8, maxZoom: 12.4, maxPitch: 70,
      maxBounds: [[27, 24.5], [42.5, 38]], attributionControl: false, fadeDuration: 0, dragRotate: true,
    });
    map.keyboard.disable();
    map.on('styleimagemissing', e => { if (e.id === 'hatch' && !map.hasImage('hatch')) map.addImage('hatch', hatch(C.fills.hold.color), { pixelRatio: 1.6 }); if (e.id === 'dots' && !map.hasImage('dots')) map.addImage('dots', dots(), { pixelRatio: 1.6 }); });
    let markers = [], run = 0, current = null;
    const loaded = new Promise(res => map.once('style.load', res));
    const label = (cls, text, lng, lat, color) => {
      const d = document.createElement('div'); d.className = cls;
      const inner = document.createElement(cls === 'pin' ? 'span' : 'b'); inner.textContent = text; if (cls !== 'pin') inner.style.font = 'inherit'; d.append(inner);
      if (color) d.style.setProperty('--c', color);
      return new maplibregl.Marker({ element: d, anchor: cls === 'pin' ? 'bottom' : 'center', opacityWhenCovered: '0.35' }).setLngLat([lng, lat]);
    };
    const places = [...C.places.map(([t, x, y, z]) => ({ m: label('pl', t, x, y), z })), ...C.waters.map(([t, x, y, z]) => ({ m: label('pl water', t, x, y), z: z || 5 }))];
    places.forEach(p => p.m.addTo(map));
    // Names appear by zoom, and step aside when they would cover each other or a tag
    function declutter() {
      const z = map.getZoom() + (projector ? -0.4 : 0), taken = [];
      // Tags that would cover each other are pushed down, one under the other
      for (const m of markers) {
        const b = m.getElement().getBoundingClientRect(), was = m.getOffset().y, r = { left: b.left, right: b.right, top: b.top - was, bottom: b.bottom - was };
        let dy = 0;
        for (let hit, n = 0; n < 6 && (hit = taken.find(q => r.left < q.right && r.right > q.left && r.top + dy < q.bottom + 2 && r.bottom + dy > q.top - 2)); n++) dy = hit.bottom + 3 - r.top;
        if (dy !== was) m.setOffset([0, dy]);
        taken.push({ left: r.left, right: r.right, top: r.top + dy, bottom: r.bottom + dy });
      }
      for (const p of places) {
        const e = p.m.getElement(); e.style.visibility = 'hidden';
        if (z < p.z) continue;
        const r = e.getBoundingClientRect();
        if (taken.some(q => r.left < q.right + 3 && r.right > q.left - 3 && r.top < q.bottom + 2 && r.bottom > q.top - 2)) continue;
        taken.push(r); e.style.visibility = '';
      }
    }
    map.on('moveend', declutter); map.on('zoom', declutter);

    const fc = features => ({ type: 'FeatureCollection', features });
    const colorOf = k => (C.fills[k] || C.kinds[k] || C.kinds.old).color;
    function widths() {
      const b = projector ? 1.5 : 1;
      for (const s of ['lines', 'linesNew']) {
        map.setPaintProperty(s + '-case', 'line-width', ['match', ['get', 'k'], 'int', 1.6, 'old', 3.4 * b, 6 * b]);
        for (const k in KINDS) map.setPaintProperty(`${s}-${k}`, 'line-width', (k === 'int' ? 1.4 : k === 'old' ? 1.8 : k === 'quiz' ? 5 : 3.4) * b);
      }
    }
    async function show(st, { animate = true, tags = true } = {}) {
      const me = ++run; current = st;
      await loaded; if (me !== run) return;
      const fresh = new Set(animate && !calm ? st.fresh || [] : []);
      const area = ([id, k, n]) => ({ type: 'Feature', properties: { id, k, n: n || '' }, geometry: GEO[id].geometry });
      const line = ([id, k], geometry = GEO[id].geometry) => ({ type: 'Feature', properties: { id, k }, geometry });
      map.getSource('areas').setData(fc(st.a.filter(a => !fresh.has(a[0])).map(area)));
      map.getSource('areasNew').setData(fc(st.a.filter(a => fresh.has(a[0])).map(area)));
      map.getSource('lines').setData(fc(st.l.filter(l => !fresh.has(l[0])).map(l => line(l))));
      const moving = st.l.filter(l => fresh.has(l[0]) && l[0] !== 'ab'), still = st.l.filter(l => fresh.has(l[0]) && l[0] === 'ab').map(l => line(l));
      map.getSource('linesNew').setData(fc([]));
      map.getSource('arrows').setData(fc((st.arrows || []).map(arrow)));
      markers.forEach(m => m.remove()); markers = [];
      if (tags) markers = [...(st.tags || []).map(([t, x, y, k]) => label('tag', t, x, y, colorOf(k))), ...(st.pins || []).map(([t, x, y]) => label('pin', t, x, y))];
      markers.forEach(m => m.addTo(map)); declutter();
      const paint = (p, glow) => {
        map.setPaintProperty('areasNew-fill', 'fill-opacity', match(C.fills, f => Math.min(1, (f.hatch ? f.base || 0.1 : f.op) * p + glow * 0.35), 0.4));
        map.setPaintProperty('areasNew-hatch', 'fill-opacity', 0.9 * p); map.setPaintProperty('areasNew-edge', 'line-opacity', 0.75 * p);
      };
      if (!fresh.size) return paint(1, 0);
      paint(0, 0);
      const t0 = performance.now(), wait = 700, D = 1700;
      (function step(now) {
        if (me !== run) return;
        const t = Math.max(0, Math.min(1, (now - t0 - wait) / D)), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        paint(e, Math.sin(Math.PI * t));
        if (t > 0) map.getSource('linesNew').setData(fc([...still, ...moving.map(l => line(l, { type: 'MultiLineString', coordinates: cutLine(l[0], e) }))]));
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    }
    function fly(box, pitch = 35, quick) {
      const p = isPhone(), pad = p ? { top: 70, bottom: 24, left: 20, right: 20 } : { top: 60, bottom: 90, left: 60, right: 50 };
      map.fitBounds([[box[0], box[1]], [box[2], box[3]]], { padding: pad, pitch: p ? pitch * 0.6 : pitch, bearing: 0, duration: quick || calm ? 0 : 2400, essential: true });
    }
    // What is under this point? Lines first, then areas.
    const lineLayers = ['linesNew', 'lines'].flatMap(s => Object.keys(C.kinds).map(k => `${s}-${k}`));
    function pick(pt) {
      if (!map.isStyleLoaded() && !map.getLayer('lines-old')) return {};
      const r = 7;
      const l = map.queryRenderedFeatures([[pt.x - r, pt.y - r], [pt.x + r, pt.y + r]], { layers: lineLayers })[0];
      const a = map.queryRenderedFeatures(pt, { layers: ['areasNew-fill', 'areas-fill'] })[0];
      return { l: l && l.properties, a: a && a.properties };
    }
    loaded.then(widths);
    return { map, show, fly, pick, declutter, widths: () => loaded.then(widths), loaded, state: () => current };
  }

  let A, B = null;
  try { A = makeScene('mapA'); } catch (e) { $('loading').textContent = 'המפה לא נטענה. נסו דפדפן אחר או הפעילו האצת גרפיקה.'; console.error(e); return; }
  A.loaded.then(() => { $('loading').hidden = true; });
  window.__atlas = { A, get B() { return B; } };

  // ---------------- Small drawing helpers ----------------
  const lineKey = k => `<svg width="30" height="8" viewBox="0 0 30 8" aria-hidden="true"><path d="M0 4H30" stroke="${C.kinds[k].color}" stroke-width="4" ${C.kinds[k].dash ? `stroke-dasharray="${C.kinds[k].dash.map(d => d * 3).join(' ')}"` : ''}/></svg>`;
  const fillKey = k => `<span class="sw ${C.fills[k].hatch ? 'hatch' : ''} ${C.fills[k].dots ? 'dots' : ''}" style="--c:${C.fills[k].color}"></span>`;
  function drawKeys(st) {
    const ks = [...new Set(st.l.map(l => l[1]))].filter(k => C.kinds[k]), fs = [...new Set(st.a.map(a => a[1]))];
    $('keys').innerHTML = [...fs.map(k => `<div>${fillKey(k)}<span>${C.fills[k].name}</span></div>`), ...ks.map(k => `<div>${lineKey(k)}<span>${C.kinds[k].name}</span></div>`)].join('');
    $('keys').hidden = !fs.length && !ks.length;
  }
  function setYear(big, small) { $('year').innerHTML = big ? `<b>${esc(big)}</b><span>${esc(small || '')}</span>` : ''; }

  // ---------------- Info card and the readout ----------------
  const card = $('card');
  function hideCard() { card.hidden = true; }
  function openCard(color, kind, body) {
    card.innerHTML = `<div class="card-top"><span class="kind"><i style="background:${color}"></i>${kind}</span><button class="close" aria-label="סגירה">✕</button></div><div class="card-body">${body}</div>`;
    card.hidden = false; card.querySelector('.close').onclick = hideCard;
  }
  function lineCard(id, k) {
    const L = C.lines[id], K = C.kinds[k]; if (!L || !K) return;
    openCard(K.color, K.name, `<h3>${esc(L.name)}</h3><p>${esc(L.text)}</p><p class="hint">${esc(K.name)}: ${esc(K.explain)}</p>
      <dl class="facts"><dt>שנים</dt><dd>${esc(L.years)}</dd><dt>דיוק הקו</dt><dd>${esc(L.acc)}</dd><dt>מקור</dt><dd>${esc(L.src)}</dd></dl>`);
  }
  function areaCard(a) {
    const F = C.fills[a.k], [name, more] = (a.n || F.name).split(/: (.+)/), km = GEO[a.id].properties.km2;
    const round = km > 1000 ? Math.round(km / 100) * 100 : km > 100 ? Math.round(km / 10) * 10 : km;
    openCard(F.color, esc(F.name), `<h3>${esc(name)}</h3>${more ? `<p>${esc(more)}.</p>` : ''}
      <dl class="facts"><dt>שטח</dt><dd>כ-${round.toLocaleString('he-IL')} קמ״ר, לפי הציור במפה</dd></dl>`);
  }
  const roName = $('ro-name'), roCoords = $('ro-coords');
  const idle = matchMedia('(hover: none)').matches ? 'הקישו על המפה' : 'העבירו את העכבר מעל המפה';
  roName.textContent = idle;
  let secret = false; // during a question the map must not give the answer away
  function listen(S) {
    const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'tipbox', offset: 14, maxWidth: 'none' });
    let queued = null;
    S.map.on('mousemove', e => {
      if (!queued) requestAnimationFrame(() => {
        const ev = queued; queued = null;
        roCoords.textContent = `${ev.lngLat.lat.toFixed(2)}°N  ${ev.lngLat.lng.toFixed(2)}°E`;
        if (secret) { tip.remove(); roName.textContent = '?'; return; }
        const { l, a } = S.pick(ev.point);
        roName.textContent = a ? a.n || C.fills[a.k].name : '—';
        S.map.getCanvas().style.cursor = l || a ? 'pointer' : '';
        if (l && C.lines[l.id]) tip.setLngLat(ev.lngLat).setHTML(`<div class="tip"><div class="t-kind"><i style="background:${C.kinds[l.k].color}"></i>${esc(C.lines[l.id].name)}</div><div class="t-sub">${esc(C.kinds[l.k].name)}</div></div>`).addTo(S.map);
        else tip.remove();
      });
      queued = e;
    });
    S.map.on('mouseout', () => { tip.remove(); roName.textContent = idle; roCoords.textContent = '—'; });
    S.map.on('click', e => {
      if (secret) return;
      const { l, a } = S.pick(e.point);
      if (a) roName.textContent = a.n || C.fills[a.k].name;
      if (l) lineCard(l.id, l.k); else if (a) areaCard(a); else hideCard();
    });
  }
  listen(A);

  // ---------------- Tab 1: the timeline ----------------
  let at = Math.max(0, ST.findIndex(s => s.id === location.hash.slice(1)));
  $('scale').innerHTML = ST.map((s, i) => `<button data-i="${i}" title="${esc(s.title)}">${esc(yr(s).split('–')[0])}</button>`).join('');
  $('scale').onclick = e => { const b = e.target.closest('button'); if (b) { if (tab !== 'time') openTab('time', false); go(+b.dataset.i); } };
  function go(i, quick) {
    at = Math.max(0, Math.min(ST.length - 1, i));
    const s = ST[at], K = C.kinds[s.kind];
    hideCard(); setYear(yr(s), s.when); drawKeys(s);
    A.show(s); A.fly(s.box, s.pitch, quick);
    history.replaceState(null, '', '#' + s.id);
    $('scale').querySelectorAll('button').forEach((b, n) => { b.classList.toggle('done', n < at); n === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    $('body-time').innerHTML = `<div class="stop">
      <div class="stop-meta"><span class="stop-place">${esc(s.when)}</span><span class="stop-count">${at + 1} / ${ST.length}</span></div>
      <h2>${esc(s.title)}</h2>
      <p><span class="chip" style="--c:${K.color}"><i></i>${esc(K.name)}</span></p>
      ${s.live ? `<p class="live">המצב משתנה. עודכן ב-${esc(C.updated)}.</p>` : ''}
      <p class="lead">${esc(s.lead)}</p><p>${esc(s.changed)}</p>
      ${s.zooms ? `<div class="zooms"><span>להתקרב:</span>${s.zooms.map((z, i) => `<button data-z="${i}">${esc(z[0])}</button>`).join('')}</div>` : ''}
      <div class="big"><span class="num">${esc(s.stat[0])}</span><b>${esc(s.stat[1])}</b><p>${esc(s.stat[2])}</p></div>
      <div class="fact"><span class="lbl">DID YOU KNOW</span>${esc(s.fact)}</div>
      <div class="stepper"><button id="t-prev" ${at ? '' : 'disabled'}>→ הקודם</button><button id="t-next" class="primary" ${at < ST.length - 1 ? '' : 'disabled'}>הבא ←</button></div>
      <button class="linkish replay" id="t-replay">הציגו שוב את השינוי</button></div>`;
    $('body-time').scrollTop = 0;
    $('body-time').querySelectorAll('.zooms button').forEach(b => { b.onclick = () => A.fly(s.zooms[b.dataset.z][1], 48); });
    $('t-prev').onclick = () => go(at - 1); $('t-next').onclick = () => go(at + 1); $('t-replay').onclick = () => { A.show(s); A.fly(s.box, s.pitch); };
  }

  // ---------------- Tab 2: compare two times ----------------
  let pair = { a: C.compare[0].a, b: C.compare[0].b }, cut = 50;
  function setCut(p) {
    cut = Math.max(3, Math.min(97, p));
    $('mapB').style.setProperty('--cut', cut + '%'); $('cut').style.left = cut + '%'; $('cut').setAttribute('aria-valuenow', Math.round(cut));
  }
  $('cut').addEventListener('pointerdown', e => {
    e.preventDefault(); $('cut').focus(); $('cut').setPointerCapture(e.pointerId);
    const box = $('maps').getBoundingClientRect(), move = ev => setCut((ev.clientX - box.left) / box.width * 100);
    $('cut').addEventListener('pointermove', move);
    const end = () => $('cut').removeEventListener('pointermove', move);
    $('cut').addEventListener('pointerup', end, { once: true }); $('cut').addEventListener('pointercancel', end, { once: true });
  });
  $('cut').addEventListener('keydown', e => { const d = { ArrowLeft: -3, ArrowRight: 3 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); setCut(cut + d); } });
  function syncMaps() {
    let busy = false;
    const link = (x, y) => x.on('move', () => { if (busy || $('mapB').hidden) return; busy = true; y.jumpTo({ center: x.getCenter(), zoom: x.getZoom(), pitch: x.getPitch(), bearing: x.getBearing() }); busy = false; });
    link(A.map, B.map); link(B.map, A.map);
  }
  function compare() {
    const a = byId[pair.a], b = byId[pair.b], bare = s => ({ ...s, arrows: [] });
    ['mapB', 'cut', 'sideA', 'sideB'].forEach(i => { $(i).hidden = false; });
    if (!B) { B = makeScene('mapB'); listen(B); syncMaps(); B.widths(); }
    B.map.resize();
    A.show(bare(a), { animate: false, tags: false }); B.show(bare(b), { animate: false, tags: false });
    $('sideA').innerHTML = `${esc(yr(a))}<small>${esc(a.title)}</small>`; $('sideB').innerHTML = `${esc(yr(b))}<small>${esc(b.title)}</small>`;
    drawKeys({ a: [...a.a, ...b.a], l: [...a.l, ...b.l] });
    const box = [0, 1, 2, 3].map(i => i < 2 ? Math.min(a.box[i], b.box[i]) : Math.max(a.box[i], b.box[i]));
    B.map.jumpTo({ center: A.map.getCenter(), zoom: A.map.getZoom(), pitch: A.map.getPitch(), bearing: A.map.getBearing() });
    A.fly(box, 20); setCut(cut);
    const p = C.compare.find(x => x.a === pair.a && x.b === pair.b);
    const opts = v => ST.map(s => `<option value="${s.id}" ${s.id === v ? 'selected' : ''}>${esc(yr(s))} · ${esc(s.title)}</option>`).join('');
    $('body-compare').innerHTML = `<h2>שתי תקופות על אותה מפה</h2><p>גררו את המחיצה ימינה ושמאלה. התקופה הראשונה מימין, השנייה משמאל.</p>
      <div class="picks"><label>מימין<select id="c-a">${opts(pair.a)}</select></label><label>משמאל<select id="c-b">${opts(pair.b)}</select></label></div>
      ${p ? `<p class="note">${esc(p.ask)}</p>` : ''}
      <div class="section-label">SUGGESTED PAIRS</div>
      <div class="tour-list">${C.compare.map((x, i) => `<button class="tour-item" data-i="${i}"><span class="bar" style="background:${x === p ? 'var(--amber)' : 'var(--rule-2)'}"></span><span><span class="t-title">${esc(x.title)}</span><span class="t-sub">${esc(yr(byId[x.a]))} מול ${esc(yr(byId[x.b]))}</span></span></button>`).join('')}</div>`;
    $('c-a').onchange = e => { pair.a = e.target.value; compare(); }; $('c-b').onchange = e => { pair.b = e.target.value; compare(); };
    $('body-compare').querySelectorAll('.tour-item').forEach(x => { x.onclick = () => { const q = C.compare[+x.dataset.i]; pair = { a: q.a, b: q.b }; compare(); }; });
  }

  // ---------------- Tab 3: explore, every line on its own switch ----------------
  const on = new Set(C.explore.flatMap(g => g.items.filter(i => i.on).map(i => i.l)));
  function exploreState() {
    const a = [], l = [];
    if (!on.has('p47')) a.push(['il49', 'il', 'ישראל בתוך הקו הירוק']);
    C.explore.forEach(g => g.items.forEach(i => { if (on.has(i.l)) { l.push([i.l, g.kind]); (i.a || []).forEach(([id, k]) => a.push([id, k, C.fills[k].name])); } }));
    return { a, l };
  }
  function explore(fresh) {
    const st = exploreState(); A.show({ ...st, fresh: fresh ? [fresh] : [] }); drawKeys({ a: st.a, l: [] });
  }
  function drawExplore() {
    $('body-explore').innerHTML = `<h2>לא כל קו הוא גבול</h2><p>הצבע והסגנון של הקו מראים מה המעמד שלו. הדליקו קווים, ולחצו עליהם במפה כדי לקרוא עוד.</p>
      ${C.explore.map(g => `<div class="grp"><div class="grp-head">${lineKey(g.kind)}<span>${esc(C.kinds[g.kind].name)}</span><small>${esc(C.kinds[g.kind].explain)}</small></div>
        ${g.items.map(i => `<button class="sr" data-l="${i.l}" aria-pressed="${on.has(i.l)}"><span>${esc(C.lines[i.l].name)}</span><small>${esc(C.lines[i.l].years)}</small><span class="lg-state">${on.has(i.l) ? 'ON' : 'OFF'}</span></button>`).join('')}</div>`).join('')}
      <details class="src"><summary>מקורות ודיוק</summary><p>הקווים מתאימים ללימוד, לא לניווט או לקביעה משפטית. חלק מהקווים ההיסטוריים הועתקו ממפות ולכן הם מקורבים. בכל כרטיס של קו מופיעה רמת הדיוק.</p>
      <ul>${C.sources.map(([w, t, u]) => `<li>${esc(w)}: <a href="${u}" target="_blank" rel="noopener"><bdi>${esc(t)}</bdi></a></li>`).join('')}</ul></details>`;
    $('body-explore').querySelectorAll('.sr').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.l, now = !on.has(id); now ? on.add(id) : on.delete(id);
        b.setAttribute('aria-pressed', now); b.querySelector('.lg-state').textContent = now ? 'ON' : 'OFF'; explore(now ? id : null);
      };
    });
  }

  // ---------------- Tab 4: challenge ----------------
  let quiz = null;
  const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  function quizHome() {
    quiz = null; secret = false; const s = byId.today; A.show(s, { animate: false }); A.fly(s.box, 35); setYear(''); drawKeys(s);
    const item = (r, t, d, n) => `<button class="tour-item" data-r="${r}"><span class="bar" style="background:var(--amber)"></span><span><span class="t-title">${t}</span><span class="t-sub">${d}</span></span><span class="t-count">${n}</span></button>`;
    $('body-quiz').innerHTML = `<h2>אתגר</h2><p>שלושה סבבים לכיתה או לבד.</p><div class="tour-list">
      ${item('when', 'איזו תקופה זו?', 'רואים מפה בלי שנה. מתי היא הייתה נכונה?', C.quiz.when.length + ' QUESTIONS')}
      ${item('kind', 'איזה קו זה?', 'גבול שלום, שביתת נשק או משהו אחר?', C.quiz.kind.length + ' QUESTIONS')}
      ${item('order', 'מה קרה קודם?', 'סדרו שישה אירועים לפי הזמן.', '1 PUZZLE')}</div>`;
    $('body-quiz').querySelectorAll('.tour-item').forEach(b => { b.onclick = () => startQuiz(b.dataset.r); });
  }
  function startQuiz(r) {
    if (r === 'order') return orderGame();
    quiz = { r, qs: mix(C.quiz[r]), i: 0, res: [], answered: false }; ask();
  }
  function ask() {
    const q = quiz.qs[quiz.i], when = quiz.r === 'when'; quiz.answered = false; secret = true; hideCard(); setYear('?');
    if (when) { const s = byId[q.s]; A.show({ ...s, pins: [], arrows: [] }, { animate: false, tags: false }); A.fly([32.1, 27.6, 36, 33.5], 25); drawKeys(s); }
    else { A.show({ a: [['il49', 'il']], l: [[q.l, 'quiz']], fresh: [q.l] }); A.fly(q.box, 35); $('keys').hidden = true; }
    const opts = when ? q.opts : mix(q.opts);
    $('body-quiz').innerHTML = `<div class="tour-head"><button class="linkish" id="q-out">יציאה מהאתגר</button><span class="score">${quiz.res.filter(Boolean).length} ✓</span></div>
      <div class="ticks">${quiz.qs.map((_, i) => `<button tabindex="-1" class="${i < quiz.i ? (quiz.res[i] ? 'ok' : 'bad') : ''}" ${i === quiz.i ? 'aria-current="step"' : ''}></button>`).join('')}</div>
      <h2>${when ? 'מתי המפה הזו הייתה נכונה?' : esc(q.q)}</h2><p>${when ? 'הסתכלו על סיני, על הגולן ועל הקווים.' : 'הקו מודגש בלבן על המפה.'}</p>
      <div class="answers">${opts.map((o, i) => `<button class="ans" data-o="${o}" style="--c:${when ? 'var(--amber)' : C.kinds[o].color}"><i></i><b>${esc(when ? yr(byId[o]) : C.kinds[o].name)}</b><kbd>${i + 1}</kbd></button>`).join('')}</div><div id="q-verdict"></div>`;
    $('q-out').onclick = quizHome;
    $('body-quiz').querySelectorAll('.ans').forEach(b => { b.onclick = () => answer(b.dataset.o); });
  }
  function answer(o) {
    if (quiz.answered) return; quiz.answered = true; secret = false;
    const q = quiz.qs[quiz.i], when = quiz.r === 'when', right = when ? q.s : q.ans, ok = o === right; quiz.res[quiz.i] = ok;
    $('body-quiz').querySelectorAll('.ans').forEach(b => { b.disabled = true; b.classList.add(b.dataset.o === right ? 'is-answer' : b.dataset.o === o ? 'is-wrong' : 'dim'); });
    let head, text;
    if (when) { const s = byId[q.s]; head = s.title; text = q.why; setYear(yr(s), s.when); A.show({ ...s, arrows: [] }, { animate: false }); }
    else { head = C.lines[q.l].name; text = C.lines[q.l].text; setYear(''); A.show({ a: [['il49', 'il', 'ישראל']], l: [[q.l, q.ans]] }, { animate: false }); }
    const last = quiz.i === quiz.qs.length - 1;
    $('q-verdict').innerHTML = `<div class="verdict"><h3 class="${ok ? 'right' : ''}">${ok ? 'נכון!' : 'לא הפעם'}</h3><p class="where">${esc(head)}</p><p>${esc(text)}</p><div class="stack"><button class="primary" id="q-next">${last ? 'לתוצאה' : 'לשאלה הבאה ←'}</button></div></div>`;
    $('q-next').onclick = next; $('q-verdict').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  function next() {
    if (++quiz.i < quiz.qs.length) return ask();
    const n = quiz.res.filter(Boolean).length, r = quiz.r, of = quiz.qs.length; quiz = null; setYear('');
    $('body-quiz').innerHTML = `<div class="result"><h2>סיימתם</h2><div class="big">${n}<span> / ${of}</span></div><p>${n === of ? 'הכול נכון. אפשר ללמד את הכיתה.' : 'חזרו לציר הזמן ובדקו את התחנות שהתבלבלתם בהן.'}</p></div><div class="stack"><button class="primary" id="q-again">שוב</button><button id="q-home">לכל האתגרים</button></div>`;
    $('q-again').onclick = () => startQuiz(r); $('q-home').onclick = quizHome;
  }
  function orderGame() {
    const want = C.quiz.order; let done = 0, miss = 0; quiz = null; secret = true; setYear('?'); hideCard();
    A.show({ a: [], l: [['mandate', 'old']] }, { animate: false }); A.fly(byId['1949'].box, 30); $('keys').hidden = true;
    $('body-quiz').innerHTML = `<div class="tour-head"><button class="linkish" id="q-out">יציאה מהאתגר</button></div><h2>מה קרה קודם?</h2><p>לחצו על האירועים מהמוקדם למאוחר. כל תשובה נכונה מציגה את המפה שלה.</p>
      <div class="ord">${mix(want).map(id => `<button data-id="${id}"><b></b><span>${esc(C.quiz.orderNames[id])}</span><small></small></button>`).join('')}</div><div id="q-verdict"></div>`;
    $('q-out').onclick = quizHome;
    $('body-quiz').querySelectorAll('.ord button').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.id; b.classList.remove('no');
        if (id !== want[done]) { miss++; void b.offsetWidth; b.classList.add('no'); return; }
        done++; b.classList.add('ok'); b.disabled = true; b.querySelector('b').textContent = done; b.querySelector('small').innerHTML = esc(yr(byId[id]));
        const s = byId[id]; secret = false; setYear(yr(s), s.title); A.show(s, { tags: false }); A.fly(s.box, s.pitch); drawKeys(s);
        if (done === want.length) { $('q-verdict').innerHTML = `<div class="verdict"><h3 class="right">כל הכבוד!</h3><p>${miss === 0 ? 'בלי אף טעות.' : miss === 1 ? 'עם טעות אחת בדרך.' : `עם ${miss} טעויות בדרך.`}</p><div class="stack"><button class="primary" id="q-again">שוב</button><button id="q-home">לכל האתגרים</button></div></div>`; $('q-again').onclick = orderGame; $('q-home').onclick = quizHome; }
      };
    });
  }

  // ---------------- Tabs ----------------
  let tab = 'time';
  const TABS = ['time', 'compare', 'explore', 'quiz'];
  function openTab(t, start = true) {
    tab = t; secret = false; quiz = null; hideCard();
    TABS.forEach(x => { $('tab-' + x).setAttribute('aria-selected', x === t); $('body-' + x).hidden = x !== t; });
    $('scale').hidden = t !== 'time'; $('keys').style.bottom = t === 'time' ? '' : '40px';
    if (t !== 'compare') ['mapB', 'cut', 'sideA', 'sideB'].forEach(i => { $(i).hidden = true; });
    if (t !== 'time') setYear('');
    if (!start) return;
    if (t === 'time') go(at);
    if (t === 'compare') compare();
    if (t === 'explore') { drawExplore(); explore(); A.fly([33.7, 29.4, 36.1, 33.5], 35); }
    if (t === 'quiz') quizHome();
  }
  TABS.forEach(t => { $('tab-' + t).onclick = () => openTab(t); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') return hideCard();
    if (e.metaKey || e.ctrlKey || e.altKey || /^(SELECT|INPUT)$/.test(e.target.tagName)) return;
    const fwd = ['PageDown', 'ArrowLeft'].includes(e.key), back = ['PageUp', 'ArrowRight'].includes(e.key);
    if (tab === 'time' && (fwd || back)) { e.preventDefault(); if (fwd ? at < ST.length - 1 : at > 0) go(at + (fwd ? 1 : -1)); }
    if (tab === 'quiz' && quiz) {
      if (quiz.answered && fwd) { e.preventDefault(); next(); }
      else if (!quiz.answered && /^[1-3]$/.test(e.key)) { const b = $('body-quiz').querySelectorAll('.ans')[e.key - 1]; if (b) b.click(); }
    }
  });

  // ---------------- Size and projector mode ----------------
  function resize() {
    const p = isPhone(), m = $('maps');
    m.style.width = (p ? innerWidth : innerWidth - $('panel').offsetWidth) + 'px'; m.style.height = (p ? innerHeight - $('panel').offsetHeight : innerHeight) + 'px';
    A.map.resize(); if (B) B.map.resize();
  }
  addEventListener('resize', resize);
  function applyProjector() {
    document.documentElement.classList.toggle('projector', projector); $('projector').setAttribute('aria-pressed', projector);
    resize(); A.widths(); if (B) B.widths(); A.declutter();
  }
  $('projector').onclick = () => {
    projector = !projector; try { localStorage.setItem('projector', projector ? '1' : '0'); } catch (e) {}
    applyProjector();
    if (projector && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    if (!projector && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  document.addEventListener('fullscreenchange', () => requestAnimationFrame(resize));
  applyProjector();
  openTab('time', false); go(at, true);
})();
