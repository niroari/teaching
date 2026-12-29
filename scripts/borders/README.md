# גבולות ישראל: the borders atlas

Interactive Hebrew (RTL) atlas of Israel's borders, from the 1947 partition plan to today. Lives at `/enrichment/borders`.
Same look and structure as `public/tectonics` (dark survey atlas, side panel, projector mode).

## Files
| File | What it is |
|------|------------|
| `public/borders/content.js` | **All Hebrew text**: stations, line cards, map labels, comparisons, quiz, sources. Edit here. |
| `public/borders/atlas.js`, `index.html` | Behaviour; layout and styles. |
| `public/borders/data/geo.js` | All areas and lines. Generated, don't edit by hand. |
| `public/borders/tiles/` | Satellite (EOX Sentinel-2 cloudless **2016**, the CC BY 4.0 year; later years are non-commercial) and relief tiles, bundled so the map needs no outside server. |
| `public/borders/lib/` | MapLibre GL JS 5.24.2 (BSD-3). |
| `scripts/borders/build_data.py` | Turns `raw/` into `geo.js`. From the project root, with shapely, numpy and pillow: `python3 scripts/borders/build_data.py` |
| `public/borders/worksheet.pdf` | Two-page worksheet for black-and-white printing, linked from the lesson card. Made from the quiz in `content.js`: after changing the quiz run `node scripts/borders/build_worksheet.mjs` (needs Google Chrome). |

Visibility: content-registry item `enrichment.borders`, enabled for students in /admin.
Open link that needs no account and ignores that setting: `/share/borders`.

## Updating the "today" station
The situation changes. Update `updated`, the station `today` and the lines `l_gazay` / `l_leby` in `content.js`.
The two yellow lines are point lists read off dated maps (`way` and `LB` in `build_data.py`).

## Where the lines come from, and how exact they are
- OpenHistoricalMap: Mandate outline, Golan, UNDOF zone, 1949 demilitarized zones, Sinai. OpenStreetMap (ODbL): West Bank, Gaza, areas A/B, Jerusalem, coastline.
- 1947 partition: Commons SVG by Oncenawhile, fitted to the Mandate outline (median error 0.5 km, up to ~3 km). Jaffa is a hand-drawn enclave.
- Sinai 1974, 1975, 1980: Commons SVG by אורי פרקש (its legend calls the 1974 line "1967"). Error of a few km. The 1956 line is only "16 km from the canal".
- Lebanon security zone: Commons map by Matankic, without the Jezzine enclave. OpenHistoricalMap's own zone wrongly includes Tyre, so it is not used.
- Not drawn: the small 1994 changes in the Arava, the 1973 war's temporary lines, the exact 1967 line in the Golan (the 1974 line is shown).
- `geo.js` contains OpenStreetMap data, so it is itself under the ODbL.

## Content rules
- A line's colour and dash show its **legal status** and are the same everywhere (`kinds` in `content.js`).
- Neutral wording: separate Israeli law, the international position and who actually holds the area.
- Digits use Barlow Condensed because Karantina's 8 looks like a 0.
