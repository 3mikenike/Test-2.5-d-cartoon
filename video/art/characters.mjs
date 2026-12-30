// Layered vector character rig. Design canvas 600x1000, feet on y=975, centre x=300.
export const INK = '#3b1f18'
const f = (n) => Math.round(n * 10) / 10

export const CAST = {
  amma: { female: true, skin: ['#e6a57a', '#c97f58', '#f4c29c'], hair: '#2a1a18', grey: true, main: ['#27479a', '#182e6c', '#4668bd'], blouse: ['#2f6340', '#1f4a2d', '#458257'], border: '#e3b23c', hairStyle: 'bun', old: true, wide: 1.06 },
  baba: { female: false, skin: ['#dd9c70', '#bd7650', '#efba92'], hair: '#4a3f3c', grey: true, main: ['#d99a22', '#ab7012', '#f0bb4a'], lower: ['#f2ecdd', '#cfc5b0', '#ffffff'], stole: ['#f7f1e3', '#d3c8ae'], turban: ['#c4302a', '#8f1b1c', '#e45a45'], old: true, wide: 1 },
  rani: { female: true, skin: ['#f0b38a', '#d68d66', '#fcceac'], hair: '#1c1012', main: ['#6f2f93', '#4c1c6b', '#924fb5'], blouse: ['#c42e6a', '#91194a', '#df5288'], border: '#f0c04a', hairStyle: 'highbun', rich: true, wide: 0.98 },
  meena: { female: true, skin: ['#eaaa7e', '#cd8359', '#f8c6a0'], hair: '#1d1110', main: ['#e4606e', '#bd3f52', '#f2848c'], blouse: ['#eeb52c', '#c48c10', '#fbd161'], border: '#f7d98a', hairStyle: 'braid', wide: 0.96 },
  ramu: { female: false, skin: ['#dc9a6c', '#b9734b', '#eeb78c'], hair: '#171011', main: ['#2b74b8', '#1b5288', '#4c94d4'], lower: ['#f4f1e8', '#cdc7b8', '#ffffff'], wide: 1.02 },
}

export const MOODS = ['neutral', 'happy', 'sad', 'angry', 'surprised']
export const MOUTHS = ['closed', 'smile', 'frown', 'small', 'open', 'wide']
export const GESTURES = ['down', 'explain', 'chest', 'point', 'raise', 'lap']
export const POSES = ['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'sit', 'floor']
// vertical shift of shoulders/head/arms for each pose
export const POSE_DY = { stand: 0, walk0: 0, walk1: -6, walk2: 0, walk3: -6, sit: 135, floor: 380 }

const P = (d, fill, sw = 2.8, extra = '') => `<path d="${d}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const L = (d, color = INK, sw = 2, op = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`
const E = (cx, cy, rx, ry, fill, sw = 0, extra = '') => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${sw ? `stroke="${INK}" stroke-width="${sw}"` : ''} ${extra}/>`
const grad = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="${c[1]}"/><stop offset="0.3" stop-color="${c[0]}"/><stop offset="0.68" stop-color="${c[0]}"/><stop offset="0.86" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient>`
function defs(c) {
  return `<defs>${grad('main', c.main)}${grad('skin', [c.skin[0], c.skin[1], c.skin[2]])}${c.blouse ? grad('blouse', c.blouse) : ''}${c.lower ? grad('lower', c.lower) : ''}
  <radialGradient id="face" cx="0.55" cy="0.38" r="0.72"><stop offset="0" stop-color="${c.skin[2]}"/><stop offset="0.55" stop-color="${c.skin[0]}"/><stop offset="1" stop-color="${c.skin[1]}"/></radialGradient>
  <radialGradient id="blush"><stop offset="0" stop-color="#e5564f" stop-opacity="${c.old ? 0.22 : 0.42}"/><stop offset="1" stop-color="#e5564f" stop-opacity="0"/></radialGradient></defs>`
}
export const svg = (c, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1000" viewBox="0 0 600 1000">${defs(c)}${body}</svg>`

/* ---------------- hands and arms ---------------- */
function hand(c, x, y, angle, kind, flip) {
  const s = c.skin[0]
  let h
  // local frame: wrist at 0,0, fingers toward +x
  if (kind === 'open') h = P('M-2,-11 C8,-15 18,-15 24,-14 L30,-27 C33,-32 40,-29 38,-23 L35,-13 L52,-13 C59,-13 59,-5 52,-4 L40,-3 L55,-1 C62,0 61,8 54,8 L40,7 L51,10 C57,12 55,19 49,18 L36,15 L42,18 C46,21 43,26 38,24 C28,22 18,19 12,17 C6,14 0,12 -2,11 Z', 'url(#skin)', 2.4) + L('M24,-3 L39,-3 M23,7 L39,7 M22,14 L35,15', INK, 1.4, 0.8) + L('M8,-6 C16,-2 17,6 13,13', c.skin[1], 2)
  else if (kind === 'point') h = P('M-2,-11 C10,-14 22,-13 30,-11 L58,-10 C66,-10 66,0 58,0 L34,1 C40,4 40,10 33,11 C36,15 33,20 27,19 C20,23 8,18 -2,11 Z', 'url(#skin)', 2.4) + L('M20,2 L33,2 M19,10 L32,11 M14,-5 C22,-2 24,2 20,6', INK, 1.4, 0.8)
  else if (kind === 'flat') h = P('M-2,-11 C8,-15 20,-17 30,-14 L48,-9 C55,-7 52,-1 46,-2 C56,0 55,8 47,7 C54,10 51,17 43,15 C46,19 42,23 35,20 C22,22 10,16 -2,11 Z', 'url(#skin)', 2.4) + L('M28,-4 L46,-1 M27,5 L45,8 M25,13 L40,15', INK, 1.3, 0.75)
  else h = P('M-3,-11 C8,-15 22,-14 29,-8 C36,-6 44,-4 45,2 C46,8 40,10 36,7 C42,12 39,19 32,16 C33,22 25,24 19,19 C11,19 3,15 -2,11 Z', 'url(#skin)', 2.4) + L('M20,4 C27,6 31,7 36,7 M18,11 C24,14 27,15 32,16 M14,-6 C20,-2 24,4 22,9', INK, 1.3, 0.75)
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)}) scale(1.02 ${flip ? -1.02 : 1.02})">${h}</g>`
}

function sleeve(d, sx, sy, mx, my, w, color, shade) {
  const ux = mx - sx, uy = my - sy, n = Math.hypot(ux, uy) || 1
  let px = -uy / n, py = ux / n
  if (px * d < 0) { px = -px; py = -py } // normal pointing away from the body
  const hw = w / 2
  const inTop = [sx - d * 16, sy - 6], crown = [sx - d * 6, sy - 24], out = [sx + px * hw * 1.08, sy + py * hw * 1.08]
  const oe = [mx + px * hw * 0.88, my + py * hw * 0.88], ie = [mx - px * hw * 0.88, my - py * hw * 0.88]
  const q = (a) => `${f(a[0])},${f(a[1])}`
  const outer = `M${q(crown)} Q${q([out[0] + d * 3, sy - 20])} ${q(out)} Q${q([(out[0] + oe[0]) / 2 + px * 5, (out[1] + oe[1]) / 2 + py * 5])} ${q(oe)}`
  const inner = `L${q(ie)} Q${q([(ie[0] + inTop[0]) / 2, (ie[1] + inTop[1]) / 2])} ${q([sx - d * 12, sy + 26])}`
  return `<path d="${outer} ${inner} L${q(inTop)} Z" fill="${color}"/>` + L(outer, INK, 2.8) + L(`M${q(oe)} L${q(ie)} Q${q([(ie[0] + inTop[0]) / 2, (ie[1] + inTop[1]) / 2])} ${q([sx - d * 12, sy + 26])}`, INK, 2.6) +
    L(`M${f(sx + px * 6)},${f(sy + py * 6)} L${f(mx + px * 7)},${f(my + py * 7)}`, shade, 7, 0.5)
}

function limb(d, w, color, shade) {
  return L(d, INK, w + 5.4) + L(d, color, w) + `<g transform="translate(-4 3)">${L(d, shade, w * 0.34, 0.55)}</g>`
}

export function arm(c, side, gesture) {
  const d = side === 'l' ? -1 : 1 // screen side
  const sx = 300 + d * (c.female ? 66 : 78) * c.wide, sy = 312
  const G = {
    down: [[27, 120], [15, 232], 'rest'],
    explain: [[44, 116], [112, 98], 'open'],
    chest: [[34, 122], [-30, 84], 'flat'],
    point: [[62, 86], [134, 56], 'point'],
    raise: [[56, 108], [82, 34], 'open'],
    lap: [[28, 132], [-8, 222], 'rest'],
  }[gesture]
  const ex = sx + d * G[0][0], ey = sy + G[0][1], wx = sx + d * G[1][0], wy = sy + G[1][1]
  const angle = (Math.atan2(wy - ey, wx - ex) * 180) / Math.PI
  const flip = gesture === 'explain' || gesture === 'raise' || gesture === 'point' ? d < 0 : d > 0
  const upper = `M${sx},${sy} Q${f((sx + ex) / 2 + d * 7)},${f((sy + ey) / 2)} ${f(ex)},${f(ey)}`
  const fore = `M${f(ex)},${f(ey)} L${f(wx)},${f(wy)}`
  let out = ''
  if (c.female) {
    const mx = sx + (ex - sx) * 0.72, my = sy + (ey - sy) * 0.72
    out += limb(`M${sx},${sy + 8} Q${f((sx + ex) / 2 + d * 6)},${f((sy + ey) / 2)} ${f(ex)},${f(ey)} L${f(wx)},${f(wy)}`, 27, c.skin[0], c.skin[1])
    out += sleeve(d, sx, sy, mx, my, 40, c.blouse[0], c.blouse[1])
    out += L(`M${f(mx - 17)},${f(my + 4)} L${f(mx + 17)},${f(my - 2)}`, c.border, 7)
    const bx = (t) => f(ex + (wx - ex) * t), by = (t) => f(ey + (wy - ey) * t)
    const nx = -(wy - ey), ny = wx - ex, n = Math.hypot(nx, ny) || 1
    for (const [t, col] of [[0.74, c.rich ? '#f0c04a' : '#d63b3b'], [0.82, '#e9b83e'], [0.9, c.rich ? '#f0c04a' : '#d63b3b']]) out += L(`M${f(+bx(t) + (nx / n) * 15)},${f(+by(t) + (ny / n) * 15)} L${f(+bx(t) - (nx / n) * 15)},${f(+by(t) - (ny / n) * 15)}`, col, 5)
  } else {
    out += limb(`M${f(sx + (ex - sx) * 0.5)},${f(sy + (ey - sy) * 0.5)} L${f(ex)},${f(ey)} L${f(wx - (wx - ex) * 0.04)},${f(wy - (wy - ey) * 0.04)}`, 31, c.main[0], c.main[1])
    out += sleeve(d, sx, sy, sx + (ex - sx) * 0.82, sy + (ey - sy) * 0.82, 39, c.main[0], c.main[1])
    const t = 0.88, cx = ex + (wx - ex) * t, cy = ey + (wy - ey) * t
    const nx = -(wy - ey), ny = wx - ex, n = Math.hypot(nx, ny) || 1
    out += L(`M${f(cx + (nx / n) * 17)},${f(cy + (ny / n) * 17)} L${f(cx - (nx / n) * 17)},${f(cy - (ny / n) * 17)}`, c.main[1], 4)
    out += L(`M${f(ex - d * 12)},${f(ey - 10)} q${d * 8},8 ${d * 20},6`, c.main[1], 3, 0.8)
  }
  out += hand(c, wx, wy, angle, G[2], flip)
  return out
}

/* ---------------- feet ---------------- */
function foot(c, x, y, dir = 1, lift = 0) {
  return `<g transform="translate(${x} ${y - lift}) scale(${dir} 1)">` +
    P('M-20,-34 C-18,-16 -22,-6 -18,-2 C0,4 30,4 44,-1 C48,-10 36,-16 22,-16 C14,-22 12,-30 14,-38 Z', 'url(#skin)', 2.4) +
    L('M30,-4 L32,-10 M37,-4 L38,-9', INK, 1.3, 0.7) +
    P('M-22,-4 C-10,2 28,3 46,-3 C50,4 40,9 24,9 L-14,9 C-24,8 -25,1 -22,-4 Z', c.rich ? '#8c2338' : '#6a3a22', 2.2) +
    L('M6,-2 C10,-14 18,-17 26,-15', c.rich ? '#f0c04a' : '#8c2338', 5) + '</g>'
}

/* ---------------- torsos ---------------- */
function womanTorso(c, dy) {
  const k = c.wide, x = (v) => f(300 + v * k)
  let o = ''
  // blouse
  o += P(`M${x(-20)},258 C${x(-40)},276 ${x(-70)},276 ${x(-82)},305 C${x(-84)},335 ${x(-68)},360 ${x(-58)},395 C${x(-52)},425 ${x(-55)},450 ${x(-60)},492 L${x(60)},492 C${x(55)},450 ${x(52)},425 ${x(58)},395 C${x(68)},360 ${x(84)},335 ${x(82)},305 C${x(70)},276 ${x(40)},276 ${x(20)},258 Z`, 'url(#blouse)')
  o += L(`M${x(-26)},264 C${x(-18)},302 ${x(18)},302 ${x(26)},264`, c.border, 6)
  // neck opening
  o += P(`M${x(-22)},260 C${x(-18)},298 ${x(18)},298 ${x(22)},260 Z`, 'url(#skin)', 2)
  // pallu: from right hip to left shoulder
  o += P(`M${x(-62)},440 C${x(-30)},400 ${x(6)},345 ${x(34)},272 C${x(52)},268 ${x(72)},284 ${x(82)},305 C${x(66)},380 ${x(64)},440 ${x(66)},500 L${x(-64)},502 Z`, 'url(#main)')
  o += L(`M${x(-61)},440 C${x(-30)},400 ${x(6)},345 ${x(34)},273`, c.border, 9) + L(`M${x(-61)},440 C${x(-30)},400 ${x(6)},345 ${x(34)},273`, c.main[1], 2)
  o += L(`M${x(-48)},470 C${x(0)},440 ${x(30)},380 ${x(52)},292 M${x(-20)},492 C${x(20)},455 ${x(48)},400 ${x(68)},320 M${x(20)},494 C${x(40)},470 ${x(54)},440 ${x(62)},400`, c.main[1], 3, 0.85)
  // waist band
  o += P(`M${x(-62)},482 C${x(-20)},496 ${x(20)},496 ${x(62)},482 L${x(64)},500 C${x(20)},514 ${x(-20)},514 ${x(-64)},500 Z`, c.main[1], 2.2)
  // necklace
  o += L(`M${x(-19)},268 C${x(-12)},308 ${x(12)},308 ${x(19)},268`, '#f0c04a', 3.5) + E(x(0), 302, 7, 9, '#f0c04a', 1.8) + E(x(0), 302, 2.6, 3.4, '#b5232f')
  if (c.rich) o += L(`M${x(-23)},264 C${x(-30)},350 ${x(30)},350 ${x(23)},264`, '#f0c04a', 4) + E(x(0), 328, 9, 11, '#f0c04a', 2) + E(x(0), 328, 4, 5, '#1f8a55')
  if (c.hairStyle === 'braid') {
    let b = ''
    for (let i = 0; i < 12; i++) {
      const bx = 352 + Math.sin(i / 3.2) * 9 - i * 0.8, by = 236 + i * 19, w = 18 - i * 0.6
      b += P(`M${f(bx - w)},${by} C${f(bx - w)},${by + 22} ${f(bx)},${by + 26} ${f(bx + 2)},${by + 20} C${f(bx + w + 3)},${by + 18} ${f(bx + w)},${by - 2} ${f(bx + 4)},${by - 4} C${f(bx - 6)},${by - 6} ${f(bx - w)},${by - 4} ${f(bx - w)},${by} Z`, c.hair, 2.2) + L(`M${f(bx - w * 0.6)},${by + 3} q${f(w * 0.5)},10 ${f(w)},6`, '#6d4a40', 2, 0.8)
    }
    b += P('M330,462 L352,462 L360,500 C348,490 340,492 326,502 Z', c.hair, 2) + L('M329,463 L354,463', '#d6343f', 9)
    o += b
  }
  return `<g transform="translate(0 ${dy})">${o}</g>`
}

function manTorso(c, dy, short = false) {
  const k = c.wide, x = (v) => f(300 + v * k)
  const hem = short ? 520 : 610
  let o = ''
  o += P(`M${x(-24)},254 C${x(-50)},272 ${x(-86)},276 ${x(-96)},308 C${x(-98)},345 ${x(-78)},365 ${x(-70)},400 C${x(-66)},470 ${x(-74)},540 ${x(-84)},${hem} C${x(-40)},${hem + 16} ${x(40)},${hem + 16} ${x(84)},${hem} C${x(74)},540 ${x(66)},470 ${x(70)},400 C${x(78)},365 ${x(98)},345 ${x(96)},308 C${x(86)},276 ${x(50)},272 ${x(24)},254 Z`, 'url(#main)')
  o += L(`M${x(0)},268 L${x(2)},${hem - 120}`, c.main[1], 14, 0.55) + L(`M${x(8)},270 L${x(10)},${hem - 118}`, INK, 1.6)
  for (let i = 0; i < 4; i++) o += E(x(1), 292 + i * 42, 4.2, 4.2, c.main[1], 1.6)
  o += P(`M${x(-24)},254 L${x(-30)},272 L${x(-4)},284 L${x(0)},268 L${x(4)},284 L${x(30)},272 L${x(24)},254 C${x(8)},266 ${x(-8)},266 ${x(-24)},254 Z`, c.main[2], 2.2)
  o += L(`M${x(-66)},405 q${18},${16} ${40},${14} M${x(68)},430 q${-16},${14} ${-34},${10} M${x(-70)},520 q${12},${30} ${4},${60} M${x(40)},${hem - 66} q${4},${36} ${18},${62}`, c.main[1], 4, 0.75)
  if (c.stole) {
    for (const d of [-1, 1]) {
      o += P(`M${x(d * 26)},256 C${x(d * 56)},262 ${x(d * 62)},292 ${x(d * 56)},320 L${x(d * 52)},548 L${x(d * 20)},552 L${x(d * 24)},330 C${x(d * 24)},305 ${x(d * 18)},280 ${x(d * 14)},264 Z`, c.stole[0])
      o += L(`M${x(d * 40)},272 C${x(d * 42)},340 ${x(d * 34)},440 ${x(d * 38)},540`, c.stole[1], 5)
      o += L(`M${x(d * 21)},522 L${x(d * 52)},519 M${x(d * 21)},534 L${x(d * 52)},531`, '#b0392e', 5)
      for (let i = 0; i < 6; i++) o += L(`M${x(d * (23 + i * 5.4))},552 l0,16`, c.stole[1], 3)
    }
  }
  return `<g transform="translate(0 ${dy})">${o}</g>`
}

/* ---------------- lower body ---------------- */
function sareeSkirt(c, sway = 0, lifts = [0, 0]) {
  const k = c.wide, x = (v) => f(300 + v * k)
  let o = foot(c, 268, 962, -1, lifts[0]) + foot(c, 332, 962, 1, lifts[1])
  const d = `M${x(-62)},492 C${x(-84)},560 ${x(-80)},720 ${x(-86) + sway},936 C${x(-40) + sway},952 ${x(-14)},944 ${x(0)},934 C${x(20)},950 ${x(60) + sway},950 ${x(88) + sway},934 C${x(80)},720 ${x(86)},560 ${x(62)},492 Z`
  o += P(d, 'url(#main)')
  o += L(`M${x(-10)},505 C${x(-22)},640 ${x(-30)},800 ${x(-34) + sway},928 M${x(4)},505 C${x(2)},660 ${x(-4)},800 ${x(-6) + sway},928 M${x(18)},505 C${x(24)},660 ${x(22)},800 ${x(24) + sway},936`, c.main[1], 4.5, 0.9)
  o += L(`M${x(-3)},505 C${x(-9)},660 ${x(-17)},800 ${x(-20) + sway},930 M${x(11)},505 C${x(13)},660 ${x(10)},800 ${x(9) + sway},932`, c.main[2], 4, 0.7)
  o += L(`M${x(-58)},520 C${x(-70)},640 ${x(-58)},760 ${x(-68) + sway},880`, c.main[1], 7, 0.45)
  o += L(`M${x(-85) + sway},916 C${x(-40) + sway},932 ${x(-14)},924 ${x(0)},914 C${x(20)},930 ${x(60) + sway},930 ${x(87) + sway},914`, c.border, 15)
  o += L(`M${x(-85) + sway},903 C${x(-40) + sway},919 ${x(-14)},911 ${x(0)},901 C${x(20)},917 ${x(60) + sway},917 ${x(86) + sway},901`, c.border, 3)
  return o
}

function dhotiLegs(c, shift = [0, 0], lifts = [0, 0]) {
  let o = ''
  for (const [i, d] of [[0, -1], [1, 1]]) {
    const x = (v) => f(300 + d * v * c.wide), s = shift[i], l = lifts[i]
    o += foot(c, 300 + d * 40 + s, 964, d, l)
    o += P(`M${x(2)},560 C${x(20)},545 ${x(70)},550 ${x(76)},580 C${x(94)},660 ${x(92)},730 ${x(68) + s},800 C${x(62) + s},850 ${x(60) + s},890 ${x(56) + s},${930 - l} C${x(44) + s},${940 - l} ${x(30) + s},${938 - l} ${x(24) + s},${930 - l} C${x(22) + s},860 ${x(16) + s},780 ${x(4)},660 Z`, 'url(#lower)')
    o += L(`M${x(62)},600 C${x(70)},690 ${x(40) + s},730 ${x(30) + s},800 M${x(78)},680 C${x(66)},750 ${x(46) + s},790 ${x(40) + s},${880 - l} M${x(20)},590 C${x(40)},660 ${x(20)},690 ${x(14)},720`, c.lower[1], 4)
    o += L(`M${x(26) + s},${918 - l} L${x(55) + s},${920 - l}`, '#b0392e', 4)
  }
  return o
}

function sitShins(c) {
  const k = c.wide, x = (v) => f(300 + v * k)
  let o = ''
  if (c.female) {
    o += foot(c, 270, 962, -1) + foot(c, 334, 962, 1)
    o += P(`M${x(-86)},725 C${x(-78)},800 ${x(-72)},870 ${x(-78)},936 C${x(-30)},952 ${x(30)},950 ${x(78)},936 C${x(72)},870 ${x(78)},800 ${x(86)},725 Z`, 'url(#main)')
    o += L(`M${x(-26)},755 C${x(-32)},820 ${x(-30)},880 ${x(-34)},932 M${x(0)},750 L${x(-2)},938 M${x(26)},755 C${x(30)},820 ${x(28)},880 ${x(32)},934 M${x(-58)},770 C${x(-52)},830 ${x(-60)},880 ${x(-58)},920`, c.main[1], 4.5)
    o += L(`M${x(-78)},918 C${x(-30)},934 ${x(30)},932 ${x(78)},918`, c.border, 15)
  } else {
    for (const d of [-1, 1]) {
      const X = (v) => f(300 + d * v * k)
      o += foot(c, 300 + d * 56, 964, d)
      o += P(`M${X(22)},730 C${X(50)},712 ${X(94)},722 ${X(98)},750 C${X(94)},810 ${X(82)},880 ${X(72)},930 C${X(58)},940 ${X(46)},938 ${X(38)},930 C${X(36)},870 ${X(24)},800 ${X(22)},730 Z`, 'url(#lower)')
      o += L(`M${X(80)},775 C${X(62)},805 ${X(56)},860 ${X(56)},910 M${X(40)},770 C${X(52)},800 ${X(40)},830 ${X(46)},880`, c.lower[1], 4)
      o += L(`M${X(40)},918 L${X(70)},920`, '#b0392e', 4)
    }
  }
  return o
}

function sitLap(c) {
  const k = c.wide, x = (v) => f(300 + v * k)
  let o = ''
  if (c.female) {
    o += P(`M${x(-62)},626 C${x(-90)},642 ${x(-104)},690 ${x(-102)},722 C${x(-100)},756 ${x(-56)},770 ${x(-30)},756 C${x(-14)},748 ${x(-8)},738 ${x(0)},736 C${x(8)},738 ${x(14)},748 ${x(30)},756 C${x(56)},770 ${x(100)},756 ${x(102)},722 C${x(104)},690 ${x(90)},642 ${x(62)},626 C${x(20)},640 ${x(-20)},640 ${x(-62)},626 Z`, 'url(#main)')
    o += L(`M${x(-88)},720 C${x(-74)},748 ${x(-40)},752 ${x(-18)},734 M${x(88)},720 C${x(74)},748 ${x(40)},752 ${x(18)},734`, c.main[2], 6, 0.9)
    o += L(`M${x(-14)},650 C${x(-20)},685 ${x(-10)},715 ${x(0)},734 M${x(14)},650 C${x(20)},680 ${x(14)},705 ${x(6)},722 M${x(-60)},645 C${x(-74)},668 ${x(-80)},686 ${x(-84)},702`, c.main[1], 4.5)
  } else {
    for (const d of [-1, 1]) {
      const X = (v) => f(300 + d * v * k)
      o += P(`M${X(0)},648 C${X(40)},636 ${X(76)},660 ${X(96)},700 C${X(112)},734 ${X(100)},762 ${X(66)},764 C${X(38)},766 ${X(20)},750 ${X(12)},722 C${X(8)},706 ${X(2)},696 ${X(0)},692 Z`, 'url(#lower)')
      o += L(`M${X(28)},662 C${X(56)},680 ${X(76)},712 ${X(82)},742 M${X(10)},678 C${X(30)},692 ${X(40)},712 ${X(40)},744`, c.lower[1], 4)
    }
  }
  return o
}

function floorLower(c) {
  const k = c.wide, x = (v) => f(300 + v * k)
  const col = c.female ? c.main : c.lower, id = c.female ? 'url(#main)' : 'url(#lower)'
  let o = P(`M${x(-66)},862 C${x(-110)},872 ${x(-178)},915 ${x(-170)},945 C${x(-164)},975 ${x(-100)},978 ${x(0)},976 C${x(100)},978 ${x(164)},975 ${x(170)},945 C${x(178)},915 ${x(110)},872 ${x(66)},862 Z`, id)
  o += P(`M${x(-168)},940 C${x(-140)},908 ${x(-60)},920 ${x(44)},950 C${x(56)},972 ${x(30)},976 ${x(0)},976 C${x(-100)},978 ${x(-160)},975 ${x(-168)},940 Z`, id, 2.4)
  o += P(`M${x(168)},940 C${x(140)},905 ${x(60)},915 ${x(-40)},948 C${x(-52)},972 ${x(-26)},977 ${x(0)},976 C${x(100)},978 ${x(160)},975 ${x(168)},940 Z`, id, 2.4)
  o += L(`M${x(-130)},925 C${x(-90)},930 ${x(-50)},940 ${x(-20)},955 M${x(130)},922 C${x(90)},928 ${x(50)},940 ${x(24)},956 M${x(-50)},872 C${x(-70)},895 ${x(-100)},905 ${x(-130)},908 M${x(50)},872 C${x(70)},895 ${x(100)},903 ${x(132)},906`, col[1], 5)
  if (c.female) o += L(`M${x(-162)},952 C${x(-120)},972 ${x(-50)},968 ${x(30)},966`, c.border, 10) + L(`M${x(162)},952 C${x(130)},968 ${x(90)},970 ${x(52)},968`, c.border, 10)
  o += P(`M${x(40)},958 C${x(56)},946 ${x(90)},950 ${x(100)},964 C${x(92)},978 ${x(60)},978 ${x(40)},972 Z`, 'url(#skin)', 2.4) + L(`M${x(82)},968 l6,6 M${x(90)},964 l7,5`, INK, 1.3)
  return o
}

export function body(c, pose) {
  const walk = pose.startsWith('walk') ? +pose[4] : -1
  const dy = POSE_DY[pose]
  let o = ''
  if (pose === 'sit') o = sitShins(c) + (c.female ? womanTorso(c, 135) : manTorso(c, 135, true)) + sitLap(c)
  else if (pose === 'floor') o = (c.female ? womanTorso(c, 380) : manTorso(c, 380, true)) + floorLower(c)
  else {
    const sway = walk < 0 ? 0 : [-12, 0, 12, 0][walk]
    const lifts = walk < 0 ? [0, 0] : [[0, 0], [20, 0], [0, 0], [0, 20]][walk]
    const shift = walk < 0 ? [0, 0] : [[-22, 22], [-4, 4], [22, -22], [4, -4]][walk]
    o = c.female ? sareeSkirt(c, sway, lifts) + womanTorso(c, dy) : dhotiLegs(c, shift, lifts) + manTorso(c, dy)
  }
  return o
}

/* ---------------- head ---------------- */
export function head(c, t, mood) {
  const dx = t * 10, hx = 300 + dx
  const female = c.female
  let o = ''
  // hair behind the head
  if (female) {
    o += P(`M232,130 C222,200 226,245 248,268 C270,262 330,262 352,268 C374,245 378,200 368,130 Z`, c.hair, 2.4)
    if (c.hairStyle === 'bun') o += E(300 - t * 56, 92, 36, 33, c.hair, 2.6) + L(`M${300 - t * 80},80 q${t * 20},-16 ${t * 40},-4 M${300 - t * 82},100 q${t * 14},18 ${t * 36},12`, c.grey ? '#8d8484' : '#5b3b35', 2.5)
    if (c.hairStyle === 'highbun') o += E(300 - t * 24, 58, 42, 34, c.hair, 2.6) + L(`M${272 - t * 24},52 q26,-22 54,-4 M${268 - t * 24},70 q30,10 62,0`, '#60404a', 3) + L(`M${265 - t * 24},82 q34,14 70,-2`, '#f0c04a', 7)
  }
  // neck
  o += P('M278,214 L278,264 C290,278 310,278 322,264 L322,214 Z', 'url(#skin)', 2.6)
  o += P(`M278,226 C292,252 312,256 322,236 L322,244 C310,268 290,264 278,246 Z`, c.skin[1], 0, 'opacity="0.75"')
  // ear on the trailing side
  const ex = 300 - t * 64
  o += P(`M${ex + t * 8},150 C${ex - t * 14},138 ${ex - t * 18},180 ${ex - t * 2},188 C${ex + t * 6},194 ${ex + t * 12},184 ${ex + t * 10},176 Z`, 'url(#skin)', 2.4) + L(`M${ex + t * 2},154 C${ex - t * 9},154 ${ex - t * 10},174 ${ex},178`, c.skin[1], 2.4)
  // face
  const jaw = female ? 0 : 9
  o += P(`M237,148 C237,94 262,76 300,76 C338,76 363,94 363,148 C${364 + dx * 0.2},${190} ${352 + jaw * 0.6 + dx * 0.3},214 ${330 + jaw + dx * 0.5},233 C${316 + jaw + dx},${246 + jaw / 3} ${308 + dx},251 ${300 + dx},251 C${292 + dx},251 ${284 - jaw + dx},${246 + jaw / 3} ${270 - jaw + dx * 0.5},233 C${248 - jaw * 0.6 + dx * 0.3},214 ${236 + dx * 0.2},190 237,148 Z`, 'url(#face)')
  o += E(hx - 38 + t * 3, 196, 19, 13, 'url(#blush)') + E(hx + 40 + t * 3, 196, 19, 13, 'url(#blush)')
  // nose
  const nx = 300 + t * 17
  o += L(`M${nx - t * 4},164 C${nx - t * 1},176 ${nx + t * 8},188 ${nx + t * 3},194 C${nx - t * 1},198 ${nx - t * 7},196 ${nx - t * 10},194`, INK, 2.2, 0.9)
  o += L(`M${nx - t * 8},170 C${nx - t * 6},182 ${nx - t * 9},188 ${nx - t * 11},190`, c.skin[1], 3.5, 0.7)
  if (c.old) o += L(`M${hx - 30},100 q30,-7 60,0 M${hx - 24},112 q24,-5 48,0 M${hx - 56},168 l12,4 M${hx + 56},168 l-12,4 M${hx - 22 + t * 4},196 q-8,12 -6,24 M${hx + 26 + t * 4},196 q8,12 6,24`, c.skin[1], 2.2, 0.85)
  // brows
  const by = 136 - (mood === 'surprised' ? 9 : 0)
  for (const s of [-1, 1]) {
    const cx = hx + s * 29 + t * 2
    const inner = cx - s * 17, outer = cx + s * 17
    const [yi, yo, ym] = { neutral: [by + 1, by + 3, by - 6], happy: [by - 2, by + 2, by - 11], sad: [by - 9, by + 7, by - 6], angry: [by + 11, by - 6, by - 1], surprised: [by - 1, by + 3, by - 12] }[mood]
    const browC = c.grey && !female ? '#6b605c' : c.hair
    o += P(`M${inner},${yi + 3} Q${cx},${ym} ${outer},${yo} Q${cx},${ym + (female ? 5 : 8)} ${inner},${yi + (female ? 8 : 11)} Z`, browC, 1)
  }
  if (mood === 'angry') o += L(`M${hx - 6},132 l4,12 M${hx + 6},132 l-4,12`, c.skin[1], 2.5)
  // hair front / headgear
  const sheen = c.grey ? '#9a9090' : '#6a463e'
  if (female) {
    o += P(`M233,184 C220,100 246,62 300,62 C354,62 380,100 367,184 C360,168 362,140 344,120 C330,105 ${hx + 12},100 ${hx},86 C${hx - 12},100 270,105 256,120 C238,140 240,168 233,184 Z`, c.hair, 2.6)
    o += L(`M${hx - 6},86 C260,82 244,110 238,150 M${hx - 8},92 C272,94 254,112 248,132 M${hx + 6},86 C340,82 356,110 362,150 M${hx + 8},92 C328,94 346,112 352,132`, sheen, 2.4, 0.85)
    o += L(`M${300 + t * -61},128 C${300 - t * 66},175 ${300 - t * 52},200 ${300 - t * 62},232`, c.hair, 4)
    o += L(`M${hx},66 L${hx},87`, '#cf2130', 5) // sindoor
    o += E(hx + t * 1, 128, 4.8, 5.4, c.rich ? '#1f7a4d' : '#c4202f', 1.2)
    for (const s of [-1, 1]) { const x = s === -t ? 300 - t * 68 : 300 + t * 66; if (s === -t) o += E(x, 191, 4, 4, '#f0c04a', 1.4) + P(`M${x - 8},208 C${x - 8},194 ${x + 8},194 ${x + 8},208 Z`, '#f0c04a', 1.6) + E(x, 212, 2.6, 2.6, '#f0c04a', 1) }
    if (c.rich) o += L(`M${hx},70 L${hx},108`, '#f0c04a', 2.5) + E(hx, 111, 5, 6, '#f0c04a', 1.4) + `<circle cx="${nx - t * 11}" cy="195" r="5" fill="none" stroke="#f0c04a" stroke-width="2"/>`
  } else if (c.turban) {
    const [m, d, h] = c.turban
    o += L(`M${300 - t * 63},122 C${300 - t * 68},140 ${300 - t * 58},150 ${300 - t * 60},164`, '#6b605c', 9)
    o += P(`M228,128 C210,92 222,52 258,44 C276,22 336,20 354,46 C386,56 392,98 372,128 C350,108 326,103 300,103 C274,103 250,108 228,128 Z`, m, 2.8)
    o += P(`M228,128 C232,104 262,86 300,84 C336,84 366,100 372,128 C350,108 326,103 300,103 C274,103 250,108 228,128 Z`, d, 2)
    o += L(`M226,96 C262,62 320,48 374,72 M234,70 C268,46 316,34 352,48 M244,108 C280,84 336,80 382,102 M262,44 C290,58 330,62 366,56`, d, 4)
    o += L(`M240,82 C270,58 314,48 356,58 M256,100 C290,82 340,82 368,94`, h, 5, 0.85)
    o += E(hx, 74, 9, 12, '#f0c04a', 2) + E(hx, 74, 4, 5, '#2c7b58')
  } else {
    o += P(`M236,160 C220,116 226,76 258,64 C276,44 340,46 356,68 C382,86 376,132 364,160 C362,134 356,122 344,110 C330,104 ${318 + dx},96 ${322 + dx},90 C300,112 266,116 250,112 C242,128 240,140 236,160 Z`, c.hair, 2.6)
    o += L(`M256,80 C278,64 310,58 344,70 M250,96 C270,100 296,92 314,74 M264,104 C286,104 308,94 322,80 M350,80 C362,96 366,112 364,128`, sheen, 2.6, 0.8)
    o += L(`M${300 - t * 62},140 L${300 - t * 56},178`, c.hair, 9)
  }
  return o
}

export function eyes(c, t, state, mood = 'neutral') {
  const hx = 300 + t * 12
  let o = ''
  for (const s of [-1, 1]) {
    const far = s === t ? 0.86 : 1
    const cx = hx + s * 29, cy = 162
    const w = 18 * far, h = (mood === 'surprised' ? 14 : mood === 'happy' ? 10.5 : mood === 'angry' ? 9.5 : 12) * (c.old ? 0.85 : 1)
    if (state === 'closed') {
      o += L(`M${cx - w},${cy} Q${cx},${cy + 9} ${cx + w},${cy}`, INK, 3.6) + (c.female ? L(`M${cx + s * w},${cy} l${s * 6},4`, INK, 2.4) : '')
      continue
    }
    const shape = `M${cx - w},${cy + 1} C${cx - w * 0.6},${cy - h * 1.15} ${cx + w * 0.6},${cy - h * 1.15} ${cx + w},${cy - 1} C${cx + w * 0.6},${cy + h * 0.85} ${cx - w * 0.6},${cy + h * 0.85} ${cx - w},${cy + 1} Z`
    const id = `e${s}`
    o += `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + P(shape, '#fffaf4', 0)
    const ix = cx + t * 3.5, iy = cy + (mood === 'sad' ? 2 : 0)
    o += `<g clip-path="url(#${id})">` + E(ix, iy, 9.6 * far, 10.4, '#5a2f1c') + E(ix, iy + 2, 7 * far, 6, '#8a4a26') + E(ix, iy - 0.5, 4.6 * far, 5.2, '#160b08') + E(ix + 3, iy - 4, 2.8, 2.8, '#fff') + E(ix - 3, iy + 4, 1.3, 1.3, '#fff') + E(cx, cy - h, w, h * 0.55, '#6b3a2a', 0, 'opacity="0.18"') + '</g>'
    o += L(`M${cx - w - 1},${cy + 1} C${cx - w * 0.6},${cy - h * 1.2} ${cx + w * 0.6},${cy - h * 1.2} ${cx + w + 1},${cy - 1}`, INK, c.female ? 4.6 : 3.6)
    o += L(`M${cx - w * 0.6},${cy + h * 0.72} Q${cx},${cy + h} ${cx + w * 0.65},${cy + h * 0.66}`, INK, 1.4, 0.7)
    o += L(`M${cx - w * 0.75},${cy - h * 1.05 - 3} Q${cx},${cy - h * 1.45 - 3} ${cx + w * 0.8},${cy - h - 3}`, c.skin[1], 1.8, 0.9)
    if (c.female) o += L(`M${cx + s * w},${cy - 2} l${s * 6},-4 M${cx + s * w * 0.8},${cy - 6} l${s * 4},-5`, INK, 2.2)
  }
  return o
}

export function mouth(c, t, kind) {
  const x = 300 + t * 12, y = 219
  const lip = c.female ? (c.rich ? '#c2273f' : '#b8434a') : '#9c4a3c'
  let o = ''
  if (kind === 'closed') o = L(`M${x - 17},${y} Q${x - 6},${y + 2} ${x},${y} Q${x + 6},${y + 2} ${x + 17},${y - 1}`, INK, 2.6) + P(`M${x - 11},${y + 2} Q${x},${y + 11} ${x + 11},${y + 2} Q${x},${y + 5} ${x - 11},${y + 2}Z`, lip, 0) + (c.female ? P(`M${x - 13},${y - 1} Q${x - 5},${y - 7} ${x},${y - 3} Q${x + 5},${y - 7} ${x + 13},${y - 1} Q${x},${y + 1} ${x - 13},${y - 1}Z`, lip, 0) : '')
  else if (kind === 'smile') o = P(`M${x - 21},${y - 4} Q${x},${y + 6} ${x + 21},${y - 4} Q${x + 12},${y + 15} ${x},${y + 15} Q${x - 12},${y + 15} ${x - 21},${y - 4}Z`, '#6d1f22', 2.4) + P(`M${x - 16},${y - 1} Q${x},${y + 6} ${x + 16},${y - 1} Q${x},${y + 11} ${x - 16},${y - 1}Z`, '#fff8ef', 0) + L(`M${x - 24},${y - 6} l6,3 M${x + 24},${y - 6} l-6,3`, INK, 2) + L(`M${x - 9},${y + 13} q9,4 18,0`, lip, 4)
  else if (kind === 'frown') o = L(`M${x - 16},${y + 6} Q${x},${y - 7} ${x + 16},${y + 6}`, INK, 3) + L(`M${x - 9},${y + 7} Q${x},${y + 3} ${x + 9},${y + 7}`, lip, 4)
  else {
    const [w, h] = { small: [11, 9], open: [15, 17], wide: [18, 24] }[kind]
    const d = `M${x - w},${y} Q${x},${y - 8} ${x + w},${y} Q${x + w * 0.75},${y + h} ${x},${y + h} Q${x - w * 0.75},${y + h} ${x - w},${y}Z`
    o = `<clipPath id="m"><path d="${d}"/></clipPath>` + P(d, '#5c161b', 0) + `<g clip-path="url(#m)">` + P(`M${x - w},${y - 8} L${x + w},${y - 8} L${x + w},${y + 1} Q${x},${y + 4} ${x - w},${y + 1}Z`, '#fff8ef', 0) + E(x, y + h, w * 0.75, h * 0.45, '#e0706a') + '</g>' + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4"/>` + L(`M${x - w * 0.6},${y + h + 3} Q${x},${y + h + 7} ${x + w * 0.6},${y + h + 3}`, lip, 3.6)
  }
  if (!c.female) {
    const col = c.grey ? '#776c68' : c.hair, big = c.turban ? 1.18 : 1
    for (const s of [-1, 1]) o += P(`M${x},${y - 17} C${x + s * 14 * big},${y - 23} ${x + s * 26 * big},${y - 12} ${x + s * 40 * big},${y - (c.turban ? 14 : 4)} C${x + s * 32 * big},${y + 3} ${x + s * 14},${y - 2} ${x},${y - 8} Z`, col, 2) + L(`M${x + s * 8},${y - 14} q${s * 14},0 ${s * 24},8`, c.grey ? '#b1a8a4' : '#5a4340', 1.8)
  }
  return o
}

/* complete still of one character, for reference sheets */
export function full(c, t, pose = 'stand', mood = 'neutral', gl = 'down', gr = 'down', m = 'closed') {
  const dy = POSE_DY[pose], g = (s) => `<g transform="translate(0 ${dy})">${s}</g>`
  return svg(c, body(c, pose) + g(head(c, t, mood) + eyes(c, t, 'open', mood) + mouth(c, t, m) + arm(c, 'l', gl) + arm(c, 'r', gr)))
}
