// Makes public/borders/worksheet.pdf: the questions of the atlas quiz, with maps drawn for black-and-white printing.
// Questions, answers and names come from content.js, so after changing the quiz run this again:
//   node scripts/borders/build_worksheet.mjs      (needs Google Chrome; set CHROME to use another path)
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const read = (p) => readFileSync(p, "utf8");
globalThis.window = {};
(0, eval)(read("public/borders/content.js"));
(0, eval)(read("public/borders/data/geo.js"));
const C = window.CONTENT, GEO = window.GEO;
const F = Object.fromEntries((GEO.features || Object.values(GEO)).map((f) => [f.properties.id, f.geometry]));
const LAND = JSON.parse(read("scripts/borders/raw/ne_land.json")), LAKES = JSON.parse(read("scripts/borders/raw/ne_lakes.json"));
const SITE = read("lib/site.ts").match(/SITE_NAME = "([^"]+)"/)[1];
const byId = Object.fromEntries(C.stations.map((s) => [s.id, s]));
const year = (id) => `<bdi dir="ltr">${byId[id].year || id}</bdi>`;

// ---- How each kind looks without colour. Fills differ by pattern, lines by dash and thickness (in mm) ----
// Patterns are real strokes cut to the area, not PDF tiles: tiles come out jagged on some printers.
const FILL = { il: "#bdbdbd", prop: "#bdbdbd", intl: "#4a4a4a" };
const span = (to, step) => Array.from({ length: Math.ceil(to / step) + 1 }, (_, i) => i * step);
const PATTERN = {
  hold: (W, H) => `<path d="${span(W + H, 2.1).map((x) => `M${x.toFixed(2)} 0L${(x - H).toFixed(2)} ${H}`).join("")}" stroke="#000" stroke-width=".48"/>`,
  other: (W, H) => `<path d="${span(H, 1.2).map((y) => `M0 ${(y + 0.4).toFixed(2)}H${W}`).join("")}" stroke="#000" stroke-width=".16"/>`,
  un: (W, H) => `<path d="${span(H, 0.9).map((y) => `M0 ${y.toFixed(2)}H${W}`).join("")}${span(W, 0.9).map((x) => `M${x.toFixed(2)} 0V${H}`).join("")}" stroke="#000" stroke-width=".2"/>`,
  claim: (W, H) => `<rect width="${W}" height="${H}" fill="#333"/><path d="${span(H, 1.3).flatMap((y, i) => span(W, 1.5).map((x) => `M${(x + (i % 2) * 0.75).toFixed(2)} ${(y + 0.65).toFixed(2)}h0`)).join("")}" stroke="#fff" stroke-width=".72" stroke-linecap="round"/>`,
};
PATTERN.arab = PATTERN.other;
let clips = 0;
const paint = (d, k, W, H) => { const id = `f${++clips}`; return FILL[k] ? `<path d="${d}" fill="${FILL[k]}"/>` : `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#fff"/><g clip-path="url(#${id})">${PATTERN[k](W, H)}</g>`; };
const LINE = {
  peace: { w: 1.0 }, arm: { w: 0.55, d: "1.9 0.9" }, cease: { w: 0.85, d: "0.01 1.35", cap: "round" },
  wd: { w: 0.55, d: "3.2 0.8 0.5 0.8" }, prop: { w: 0.5, d: "0.6 0.6" }, old: { w: 0.28 }, quiz: { w: 1.15, cap: "round" }, fine: { w: 0.32, cap: "round" },
};
const K = Math.cos((30.8 * Math.PI) / 180);
let clip = 0;
function map({ a, l }, box, W, H, labels, thin = 1, inset = "") {
  // Fit the box into the frame and show what is around it
  const s = Math.min(W / ((box[2] - box[0]) * K), H / (box[3] - box[1])), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
  const pt = ([x, y]) => [W / 2 + (x - cx) * K * s, H / 2 - (y - cy) * s];
  const path = (ring) => "M" + ring.map((c) => pt(c).map((v) => v.toFixed(2)).join(" ")).join("L");
  // Points closer than a pen stroke only make thick lines look hairy
  const sparse = (c) => { let last; return c.filter((q, i) => { const [x, y] = pt(q); if (last && i < c.length - 1 && Math.hypot(x - last[0], y - last[1]) < 0.35) return false; last = [x, y]; return true; }); };
  const seen = (ring) => { const p = ring.map(pt), x = p.map((c) => c[0]), y = p.map((c) => c[1]); return Math.max(...x) > -5 && Math.min(...x) < W + 5 && Math.max(...y) > -5 && Math.min(...y) < H + 5; };
  const area = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).filter((p) => seen(p[0])).map((p) => p.map((r) => path(r) + "Z").join("")).join("");
  const line = (g) => (g.type === "LineString" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates.flat() : g.coordinates).map((c) => path(sparse(c))).join("");
  const id = `c${++clip}`;
  const lines = l.map(([lid, k]) => { const L = LINE[k], d = line(F[lid]); return `<path d="${d}" stroke="#fff" stroke-width="${L.w * thin + (k === "fine" ? 0 : 0.7 * thin)}" stroke-linecap="${L.cap || "butt"}"/><path d="${d}" stroke="#000" stroke-width="${L.w * thin}" ${L.d ? `stroke-dasharray="${L.d.split(" ").map((v) => v * thin).join(" ")}"` : ""} stroke-linecap="${L.cap || "butt"}"/>`; });
  const names = labels.map(([t, x, y, c]) => { const [px, py] = pt([x, y]); return px < 1 || px > W - 1 || py < 2 || py > H - 1 ? "" : c.startsWith("city") ? `<circle cx="${px}" cy="${py}" r=".75" fill="#fff" stroke="#000" stroke-width=".35"/><text class="city" x="${px + (c === "cityL" ? -1.5 : 1.5)}" y="${py + 0.8}" text-anchor="${c === "cityL" ? "start" : "end"}">${t}</text>` : `<text class="${c}" x="${px}" y="${py}" text-anchor="middle">${t}</text>`; });
  return `<svg class="map" viewBox="0 0 ${W} ${H}" style="width:${W}mm;height:${H}mm"><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke-linejoin="round">
    <rect width="${W}" height="${H}" fill="#ececec"/><path d="${area(LAND)}" fill="#fff" stroke="#777" stroke-width=".18"/><rect x="${pt([36.45, 0])[0]}" width="${W}" height="${H}" fill="#fff"/>
    ${a.map(([aid, k]) => { const d = area(F[aid]); return d && `${paint(d, k, W, H)}<path d="${d}" stroke="#000" stroke-width=".14"/>`; }).join("")}
    <path d="${area(LAKES)}" fill="#ececec" stroke="#777" stroke-width=".18"/>${lines.join("")}${names.join("")}</g><rect x=".1" y=".1" width="${W - 0.2}" height="${H - 0.2}" fill="none" stroke="#000" stroke-width=".2"/>${inset}</svg>`;
}

const swatch = (k) => `<svg viewBox="0 0 8 4">${paint("M.1 .1H7.9V3.9H.1Z", k, 8, 4)}<rect x=".1" y=".1" width="7.8" height="3.8" fill="none" stroke="#000" stroke-width=".2"/></svg>`;
const stroke = (k) => `<svg viewBox="0 0 8 4"><path d="M0.4 2H7.6" stroke="#000" stroke-width="${LINE[k].w}" ${LINE[k].d ? `stroke-dasharray="${LINE[k].d}"` : ""} stroke-linecap="${LINE[k].cap || "butt"}"/></svg>`;
const key = (icon, t) => `<span>${icon}${t}</span>`;
const options = (list) => `<ul>${list.map((o) => `<li><i></i>${o}</li>`).join("")}</ul>`;

const SEAS = [["הים התיכון", 33.05, 31.4, "sea"], ["ים סוף", 34.6, 27.6, "sea"]];
const AROUND = [["לבנון", 35.75, 33.75, "land"], ["סוריה", 36.14, 32.95, "small"], ["ירדן", 35.95, 31.1, "land"], ["מצרים", 32.34, 29.05, "small"], ["סיני", 33.75, 29.75, "land"]];
const WIDE = [32.0, 27.45, 36.37, 33.7];
const when = C.quiz.when.map((q, i) => {
  const s = byId[q.s];
  // The Golan and south Lebanon are tiny at this scale, so the empty sea holds a close-up of them
  const north = map(s, [35.02, 32.64, 36.0, 33.55], 25, 27, [["לבנון", 35.32, 33.46, "small"]], 0.8).replace('class="map"', 'x="1.8" y="1.8" width="25" height="27"').replace(/ style="[^"]*"/, "");
  return `<article>${map(s, WIDE, 58, 97, [...SEAS, ...AROUND], 0.8, north + '<text class="sea" x="14.3" y="31.4" text-anchor="middle">הצפון, בהגדלה</text>')}<h3><b>${i + 1}</b>מתי המפה הזו הייתה נכונה?</h3>${options(q.opts.map(year)).replace("<ul>", '<ul class="row">')}</article>`;
});

// The quiz shuffles these on screen; on paper each question gets a fixed turn so the answer is not always first
const turn = [2, 0, 1, 1, 0, 2];
const CITIES = [["ירושלים", 35.215, 31.777, "city"], ["תל אביב", 34.78, 32.075, "cityL"], ["באר שבע", 34.79, 31.25, "city"], ["אילת", 34.95, 29.557, "city"], ["חיפה", 34.99, 32.81, "city"]];
const NEAR = { l_egy: [["מצרים", 33.8, 30.2, "land"], ["ישראל", 34.85, 30.75, "land"], CITIES[3]], l_green: [["ישראל", 34.72, 31.5, "land"], ["ירדן", 35.72, 31.95, "land"], CITIES[0], CITIES[1]], l_blue: [["לבנון", 35.35, 33.35, "land"], ["ישראל", 35.32, 32.92, "land"], ["סוריה", 35.88, 33.12, "land"]],
  ab: [["ישראל", 34.86, 31.75, "land"], ["ירדן", 35.68, 31.95, "land"], CITIES[0]], l_alpha: [["ישראל", 35.45, 32.72, "land"], ["סוריה", 36.12, 33.0, "land"], ["רמת הגולן", 35.735, 32.98, "small"]], p47: [CITIES[0], CITIES[1], CITIES[3], ["הים התיכון", 33.75, 32.2, "sea"]] };
const kind = C.quiz.kind.map((q, i) => {
  const rest = q.opts.filter((o) => o !== q.ans); rest.splice(turn[i], 0, q.ans);
  return `<article>${map({ a: [["il49", "il"]], l: [[q.l, q.l === "ab" ? "fine" : "quiz"]] }, q.box, 58, 74, NEAR[q.l] || [])}<h3><b>${i + 7}</b>${q.q}</h3>${options(rest.map((k) => C.kinds[k].name))}</article>`;
});

const shuffled = [3, 0, 5, 1, 4, 2].map((i) => C.quiz.order[i]);
const order = shuffled.map((id) => `<div><i></i>${C.quiz.orderNames[id]}</div>`).join("");
const by = (t) => { const s = C.sources.find((x) => x[0] === t); if (!s) throw new Error("content.js has no source named " + t); return `${s[0]}: <bdi>${s[1]}</bdi>`; };
const credit = `מפות: OpenHistoricalMap; Natural Earth; ${["הקו הירוק, עזה, שטחי A ו-B", "תוכנית החלוקה", "הקווים בסיני", "רצועת הביטחון"].map(by).join("; ")}. חלק מהקווים מקורבים.`;

const html = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>גבולות ישראל, 1947 עד היום: דף עבודה</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Hebrew:wght@400;500;700&display=block">
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0 } body { font: 400 10pt/1.3 "IBM Plex Sans Hebrew", sans-serif; color: #000; -webkit-print-color-adjust: exact }
section { width: 210mm; height: 296.8mm; padding: 9mm 12mm 7mm; display: flex; flex-direction: column; overflow: hidden } section + section { break-before: page }
header { display: flex; justify-content: space-between; align-items: end; border-bottom: .5mm solid #000; padding-bottom: 2mm }
h1 { font-size: 17pt; line-height: 1.1 } .who { font-size: 10pt; white-space: nowrap } .who u { display: inline-block; width: 34mm; border-bottom: .25mm solid #000; text-decoration: none; margin: 0 1mm 0 4mm } .who u:last-child { width: 16mm; margin-left: 0 }
h2 { font-size: 12.5pt; margin: 2.6mm 0 .4mm } h2 + p { margin-bottom: 1.8mm }
.keys { display: flex; flex-wrap: wrap; gap: .8mm 4.5mm; border: .2mm solid #000; padding: 1.4mm 2.5mm; font-size: 8pt; margin-bottom: 2.4mm } .keys span { display: inline-flex; align-items: center; gap: 1.4mm } .keys svg { width: 8mm; height: 4mm }
.grid { display: grid; grid-template-columns: repeat(3, 58mm); justify-content: space-between; row-gap: 3mm } .map { display: block }
h3 { font-size: 9.5pt; font-weight: 700; margin-top: 1.4mm; line-height: 1.25 } h3 b { display: inline-block; min-width: 4.8mm; height: 4.8mm; line-height: 4.8mm; padding: 0 1mm; margin-left: 1.5mm; background: #000; color: #fff; text-align: center; font-size: 8.5pt }
ul { list-style: none; padding: 0; margin-top: 1mm } li { display: flex; align-items: center; gap: 1.5mm; margin-top: .7mm } li i { width: 3.4mm; height: 3.4mm; border: .3mm solid #000; border-radius: 50%; flex: none } ul.row { display: flex; justify-content: space-between; font-size: 9.5pt }
.order { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm 4mm } .order div { display: flex; align-items: center; gap: 2.5mm; border: .2mm solid #000; padding: 1.5mm 2mm; font-size: 10.5pt } .order i { width: 8mm; height: 8mm; border: .4mm solid #000; flex: none }
footer { margin-top: auto; font-size: 6.2pt; line-height: 1.3; color: #333 }
text { font-family: "IBM Plex Sans Hebrew"; font-size: 2.9px; fill: #000; stroke: #fff; stroke-width: .9px; paint-order: stroke; stroke-linejoin: round; font-weight: 500; direction: rtl } text.small { font-size: 2.4px } text.sea { font-size: 2.6px; stroke: #ececec; font-weight: 400 } text.city { font-size: 2.6px }
</style></head><body>
<section><header><h1>גבולות ישראל, 1947 עד היום</h1><div class="who">שם: <u></u> כיתה: <u></u></div></header>
<h2>חלק א: מתי המפה הזו הייתה נכונה?</h2><p>הסתכלו על סיני, על הגולן ועל הקווים. סמנו תשובה אחת לכל מפה.</p>
<div class="keys">${[["il", C.fills.il.name + " (ב-1947: " + C.fills.prop.name.replace("שטח ", "") + ")"], ["hold", C.fills.hold.name], ["claim", C.fills.claim.name], ["other", C.fills.other.name + " (ב-1947: " + C.fills.arab.name.replace("שטח ", "") + ")"], ["intl", C.fills.intl.name], ["un", C.fills.un.name]].map(([k, t]) => key(swatch(k), t)).join("")}${["peace", "arm", "cease", "wd", "prop", "old"].map((k) => key(stroke(k), C.kinds[k].name)).join("")}</div>
<div class="grid">${when.join("")}</div></section>
<section><h2 style="margin-top:0">חלק ב: איזה קו זה?</h2><p>הקו שעליו שואלים מסומן בשחור. השטח האפור הוא ישראל בתוך הקו הירוק. סמנו תשובה אחת.</p>
<div class="grid">${kind.join("")}</div>
<h2>חלק ג: מה קרה קודם?</h2><p><b>13.</b> מספרו את האירועים מ-1 עד 6, מהמוקדם למאוחר.</p><div class="order">${order}</div>
<footer>${SITE} · ${credit}</footer></section></body></html>`;

const dir = mkdtempSync(join(tmpdir(), "borders-")), page = join(dir, "worksheet.html");
writeFileSync(page, html);
execFileSync(process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--disable-gpu", `--user-data-dir=${join(dir, "profile")}`, "--no-pdf-header-footer", "--virtual-time-budget=8000", "--print-to-pdf=public/borders/worksheet.pdf", "file://" + page], { stdio: "pipe", timeout: 50000 });
console.log("public/borders/worksheet.pdf");
