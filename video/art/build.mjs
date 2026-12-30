// Exports every transparent PNG: character parts, props, reference sheets + manifest.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { CAST, MOODS, MOUTHS, GESTURES, POSES, INK, svg, body, head, eyes, mouth, arm, full } from './characters.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = {}
const SCALE = 1.2

function save(rel, src, w = 600, h = 1000, scale = SCALE) {
  const opts = { fitTo: { mode: 'zoom', value: scale } }
  const r = new Resvg(src, opts)
  const bb = r.getBBox()
  let box = { x: 0, y: 0, w, h }
  if (bb) {
    const x = Math.max(0, Math.floor(bb.x - 8)), y = Math.max(0, Math.floor(bb.y - 8))
    box = { x, y, w: Math.min(w, Math.ceil(bb.x + bb.width + 8)) - x, h: Math.min(h, Math.ceil(bb.y + bb.height + 8)) - y }
  }
  const cropped = src.replace(/width="\d+" height="\d+" viewBox="[^"]+"/, `width="${box.w}" height="${box.h}" viewBox="${box.x} ${box.y} ${box.w} ${box.h}"`)
  const file = path.join(ROOT, 'public', rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, new Resvg(cropped, opts).render().asPng())
  manifest[rel] = box
}

/* ---------- characters ---------- */
for (const [name, c] of Object.entries(CAST)) {
  const out = (part, inner) => save(`char/${name}/${part}.png`, svg(c, inner))
  for (const p of POSES) out(`body_${p}`, body(c, p))
  for (const g of GESTURES) for (const s of ['l', 'r']) out(`arm_${s}_${g}`, arm(c, s, g))
  for (const t of [1, -1]) {
    const k = t > 0 ? 'R' : 'L'
    for (const m of MOODS) {
      out(`head_${m}_${k}`, head(c, t, m))
      out(`eyes_open_${m}_${k}`, eyes(c, t, 'open', m))
    }
    out(`eyes_closed_${k}`, eyes(c, t, 'closed'))
    for (const m of MOUTHS) out(`mouth_${m}_${k}`, mouth(c, t, m))
  }
  // reference sheet (the locked design for this character)
  const views = [full(c, 1, 'stand', 'neutral'), full(c, -1, 'stand', 'happy', 'down', 'down', 'smile'), full(c, 1, 'stand', 'angry', 'down', 'point', 'open'), full(c, 1, c.female ? 'sit' : 'floor', 'sad', 'lap', 'lap', 'frown')]
  const cells = views.map((v, i) => `<image x="${i * 420}" y="0" width="600" height="1000" href="data:image/png;base64,${new Resvg(v).render().asPng().toString('base64')}" transform="translate(-40 0)"/>`).join('')
  fs.mkdirSync(path.join(ROOT, 'images/reference'), { recursive: true })
  fs.writeFileSync(path.join(ROOT, `images/reference/${name}_sheet.png`), new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1000"><rect width="1680" height="1000" fill="#efe3cc"/>${cells}<text x="24" y="44" font-size="34" font-family="sans-serif" fill="${INK}">${name.toUpperCase()}</text></svg>`, { font: { loadSystemFonts: true } }).render().asPng())
}

/* ---------- props ---------- */
const wrap = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`
const prop = (name, w, h, inner) => save(`props/${name}.png`, wrap(w, h, inner), w, h, 1.6)
const P = (d, fill, sw = 2.2, extra = '') => `<path d="${d}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const L = (d, col = INK, sw = 2, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`
const E = (cx, cy, rx, ry, fill, sw = 0, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${sw ? `stroke="${INK}" stroke-width="${sw}"` : ''} ${extra}/>`
let seed = 5
const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

// charpai with blue sheet (520x190, seat top at y=25)
const wood = (x, y, w, h) => P(`M${x},${y} h${w} v${h} h${-w} Z`, '#8a4f26') + L(`M${x + 6},${y + 5} v${h - 10}`, '#b97a45', 5) + L(`M${x + w - 5},${y + 5} v${h - 10}`, '#5e3115', 4) + P(`M${x - 4},${y + h * 0.55} h${w + 8} v14 h${-w - 8} Z`, '#a7672f')
prop('cot', 520, 190, E(260, 172, 255, 14, '#000', 0, 'opacity="0.22"') + wood(58, 40, 18, 100) + wood(444, 40, 18, 100) +
  P('M40,12 L480,12 L512,52 L8,52 Z', '#3f79b8') + L('M62,24 H458 M40,40 H482', '#6aa1da', 5, 0.8) +
  P('M8,52 L512,52 L508,92 C420,100 340,88 260,96 C180,104 90,90 12,96 Z', '#2f63a0') + L('M70,56 q-6,20 2,36 M180,56 q8,20 0,40 M300,56 q-6,22 4,36 M430,56 q6,18 -2,36', '#234d80', 4) + L('M14,84 C90,80 180,92 260,84 C340,78 420,88 506,80', '#e8c05a', 4) +
  wood(14, 92, 26, 84) + wood(480, 92, 26, 84) + P('M40,100 H480 V114 H40 Z', '#9a5c2b'))

// rich diwan (560x250)
prop('diwan', 560, 250, E(280, 232, 270, 15, '#000', 0, 'opacity="0.2"') +
  P('M40,150 V62 C40,30 90,20 130,40 C180,6 380,6 430,40 C470,20 520,30 520,62 V150 Z', '#8a3f22') + P('M58,146 V66 C62,48 96,42 134,58 C190,26 370,26 426,58 C464,42 498,48 502,66 V146 Z', '#c9872f') + L('M70,70 C110,62 130,80 150,70 C200,44 360,44 410,70 C440,80 460,62 490,70', '#f0c46a', 4) +
  [110, 205, 300, 395].map((x, i) => P(`M${x},80 q32,-10 66,0 q10,30 0,62 q-33,8 -66,0 q-10,-32 0,-62Z`, i % 2 ? '#b32a3c' : '#7ca534') + L(`M${x + 14},96 q20,14 40,0`, '#ffffff', 3, 0.35)).join('') +
  P('M20,144 H540 V182 C420,194 140,194 20,182 Z', '#b32a3c') + L('M30,152 H530', '#e2606c', 6) + L('M30,174 C150,186 410,186 530,174', '#f0c46a', 5) +
  P('M14,110 C44,96 66,112 62,190 H18 Z', '#8a3f22') + P('M546,110 C516,96 494,112 498,190 H542 Z', '#8a3f22') + P('M22,186 H538 V208 H22Z', '#8a4f26') + P('M36,208 h26 l-6,28 h-14Z M498,208 h26 l-6,28 h-14Z', '#6e3b18'))

// metal fire pan (angithi)
prop('pan', 200, 80, E(100, 66, 88, 12, '#000', 0, 'opacity="0.3"') + P('M20,26 C28,66 66,70 100,70 C134,70 172,66 180,26 Z', '#565d66') + L('M34,40 C50,60 80,62 100,62', '#8d96a1', 6) + E(100, 26, 82, 15, '#3a3f46', 2.4) + E(100, 27, 68, 10, '#2a120a') + L('M40,31 L92,22 M70,20 L140,33 M110,22 L160,29', '#6e3b18', 8) + L('M52,29 l20,-3 M120,30 l24,-2', '#ff8a2a', 4) + P('M40,66 l-8,10 h18 Z M160,66 l8,10 h-18 Z', '#3a3f46'))
// flames, 4 frames
for (let k = 0; k < 4; k++) {
  const fl = (cx, h, w, col, sway) => P(`M${cx - w},118 C${cx - w - 6},90 ${cx - w * 0.2 + sway},${118 - h * 0.55} ${cx + sway * 1.6},${118 - h} C${cx + sway * 0.4},${118 - h * 0.6} ${cx + w + 8},92 ${cx + w},118 C${cx + w * 0.4},128 ${cx - w * 0.4},128 ${cx - w},118Z`, col, 0)
  const s = [0, 7, -2, -8][k], h = [0, 8, -5, 4][k]
  prop(`flame${k}`, 160, 140, fl(48, 58 + h, 18, '#f2631c', -s) + fl(112, 64 - h, 19, '#f2631c', s) + fl(80, 102 + h, 32, '#f2631c', s) + fl(80, 76 - h, 23, '#ffab1f', -s) + fl(56, 40, 11, '#ffc52e', s) + fl(104, 44, 11, '#ffc52e', -s) + fl(80, 46 + h, 13, '#ffe98a', s / 2))
}
// brass thali with a little food
const thali = E(90, 46, 84, 26, '#000', 0, 'opacity="0.2"') + E(88, 40, 80, 24, '#d9a237', 2.4) + E(88, 39, 66, 18, '#f4cd68') + E(66, 36, 24, 10, '#d99b5a', 1.8) + L('M52,35 h28 M58,30 l16,12', '#a86a2c', 2) + E(112, 34, 16, 8, '#c6861f', 1.8) + E(112, 33, 11, 5, '#e8a21c') + E(100, 48, 14, 6, '#6e9b3a', 1.4)
prop('thali', 180, 76, thali)
prop('pot', 140, 150, E(70, 138, 52, 9, '#000', 0, 'opacity="0.25"') + P('M50,36 C14,56 8,110 42,134 C56,142 84,142 98,134 C132,110 126,56 90,36 Z', '#b4562c') + L('M34,72 C28,92 32,110 46,124', '#dc8555', 9) + L('M20,86 C50,100 90,100 120,86', '#f0d9a8', 4) + P('M46,22 H94 L90,38 H50 Z', '#9c4522') + E(70, 22, 27, 7, '#5d2712', 2))
prop('shadow', 200, 50, `<defs><radialGradient id="s"><stop offset="0" stop-color="#1a0c06" stop-opacity="0.55"/><stop offset="0.65" stop-color="#1a0c06" stop-opacity="0.28"/><stop offset="1" stop-color="#1a0c06" stop-opacity="0"/></radialGradient></defs>` + E(100, 25, 98, 23, 'url(#s)'))
prop('glow', 256, 256, `<defs><radialGradient id="g"><stop offset="0" stop-color="#ffb648" stop-opacity="1"/><stop offset="0.4" stop-color="#ff8a20" stop-opacity="0.4"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient></defs>` + E(128, 128, 126, 126, 'url(#g)'))
prop('snow', 32, 32, `<defs><radialGradient id="n"><stop offset="0.4" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` + E(16, 16, 15, 15, 'url(#n)'))
prop('mist', 1280, 260, `<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f0f8" stop-opacity="0"/><stop offset="0.6" stop-color="#e8f0f8" stop-opacity="0.55"/><stop offset="1" stop-color="#e8f0f8" stop-opacity="0.1"/></linearGradient></defs><rect width="1280" height="260" fill="url(#m)"/>`)
prop('lantern', 80, 140, L('M40,0 V18', '#2a1c12', 4) + P('M22,34 Q40,8 58,34 Z', '#6b4a22') + P('M20,34 H60 L56,44 H24 Z', '#8a622e') + P('M24,44 C12,70 14,92 24,104 H56 C66,92 68,70 56,44 Z', '#ffd873') + E(40, 78, 8, 18, '#fff3c0') + E(40, 82, 4, 10, '#ff9a20') + L('M24,44 C12,70 14,92 24,104 M56,44 C68,70 66,92 56,104 M40,44 V56', '#6b4a22', 4) + P('M18,104 H62 L56,122 H24 Z', '#8a622e') + P('M28,122 H52 V132 H28Z', '#6b4a22'))
prop('bird', 60, 30, L('M4,6 Q18,2 30,18 Q42,2 56,6', '#2c2430', 4))
// rani's knocking hand (purple blouse sleeve, bangles)
prop('knockhand', 420, 460, L('M330,460 C320,360 290,300 215,235', INK, 96) + L('M330,460 C320,360 290,300 215,235', '#c42e6a', 90) + L('M228,247 L172,170', INK, 62) + L('M228,247 L172,170', '#f0b38a', 56) + L('M203,247 L252,208', '#f0c04a', 10) + L('M208,212 L184,228 M198,198 L174,214 M188,184 L164,200', '#f0c04a', 6) +
  P('M150,190 C112,186 82,160 84,126 C84,96 112,70 142,78 C160,66 188,82 186,102 C204,110 208,140 196,160 C190,182 172,192 150,190Z', '#f0b38a', 3) + L('M96,108 C112,104 128,108 134,120 M92,130 C108,126 124,130 132,142 M98,154 C112,150 126,154 134,164', INK, 2.6) + L('M140,82 C132,96 140,108 156,108', '#d68d66', 4) + L('M88,112 C110,104 134,108 142,124 M86,140 C108,132 132,136 142,152 M96,170 C116,160 134,164 144,176', INK, 5) + L('M142,90 C158,110 164,150 150,188', '#c97f58', 7, 0.7))

// foreground dressing (slightly soft in the renderer because it is nearest)
function leaves(cx, cy, rx, ry, n, cols, snow) {
  let o = ''
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, d = Math.sqrt(R()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry, rot = R() * 360
    o += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">` + P('M-22,0 Q0,-14 24,0 Q0,14 -22,0Z', cols[Math.floor(R() * cols.length)], 1.4) + L('M-18,0 H18', '#1f4420', 1.2, 0.6) + '</g>'
    if (snow && R() < 0.3) o += E(x, y - 6, 16, 6, '#f4f8ff')
  }
  return o
}
prop('fg_branch', 420, 240, L('M-10,20 C90,40 180,30 300,110 M110,36 C140,80 150,120 190,150', '#4c2d18', 16) + leaves(110, 40, 130, 46, 90, ['#3f7a34', '#57963f', '#2f6530', '#6aa844']) + leaves(240, 90, 90, 50, 50, ['#3f7a34', '#57963f', '#2f6530']))
prop('fg_snowbranch', 420, 240, L('M-10,20 C90,40 180,30 320,90 M110,36 C140,80 150,120 200,150 M200,52 C250,40 290,20 330,24', '#4a3226', 13) + L('M-8,12 C90,32 180,22 318,82', '#f4f8ff', 7) + [[60, 24], [130, 34], [190, 48], [260, 70], [312, 86], [170, 112], [300, 24]].map(([x, y]) => E(x, y - 4, 26, 9, '#f4f8ff')).join(''))
prop('fg_plant', 260, 300, leaves(130, 110, 100, 100, 70, ['#2f6530', '#3f7a34', '#57963f']) + P('M70,200 H190 L172,296 H88 Z', '#a94f27') + P('M62,190 H198 V212 H62Z', '#c4673a') + L('M84,230 H176', '#f0d9a8', 6))

fs.writeFileSync(path.join(ROOT, 'src/manifest.json'), JSON.stringify(manifest))
console.log(Object.keys(manifest).length, 'transparent PNGs written')
