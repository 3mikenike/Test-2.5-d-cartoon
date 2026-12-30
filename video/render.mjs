// node render.mjs            -> out/ghar_kahani_full.mp4 (whole story, 1280x720 24fps)
// node render.mjs preview    -> out/preview_5s.mp4 + stills
// node render.mjs stills     -> one still per shot in images/scenes
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { bundle } from '@remotion/bundler'
import { selectComposition, renderMedia, renderStill, openBrowser } from '@remotion/renderer'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const mode = process.argv[2] ?? 'full'
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/timeline.json')))
const gl = process.env.GL || (process.platform === 'linux' ? 'swangle' : 'angle')
const chromiumOptions = { gl }

const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public') })
const composition = await selectComposition({ serveUrl, id: 'GharKahani', chromiumOptions })

async function video(out, frameRange) {
  let last = -10
  await renderMedia({
    composition, serveUrl, codec: 'h264', crf: 18, outputLocation: path.join(ROOT, out), frameRange,
    chromiumOptions, timeoutInMilliseconds: 180000,
    concurrency: Number(process.env.CONCURRENCY) || Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))),
    onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 5) { last = p; console.log(`${p}%`) } },
  })
  console.log('written', out)
}

async function stills(list) {
  const browser = await openBrowser('chrome', { chromiumOptions })
  for (const [frame, out] of list) {
    await renderStill({ composition, serveUrl, frame, output: path.join(ROOT, out), ...(out.endsWith('.jpg') ? { imageFormat: 'jpeg', jpegQuality: 93 } : {}), puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 180000 })
  }
  await browser.close({ silent: true })
}

// a representative moment: middle of the first line, otherwise 60% into the shot
const shotFrame = (s) => s.start + (s.lines[0] ? Math.min(s.frames - 2, s.lines[0].start + Math.floor(s.lines[0].dur * 0.55)) : Math.floor(s.frames * (s.knock ? 0.25 : 0.6)))

if (mode === 'stills') {
  const only = process.argv[3]?.split(',').map(Number)
  const list = timeline.shots.map((s, i) => [shotFrame(s), `images/scenes/shot_${String(i + 1).padStart(2, '0')}_${s.scene}.jpg`]).filter((_, i) => !only || only.includes(i + 1))
  await stills(list)
  console.log(list.length, 'stills written')
} else if (mode === 'preview') {
  const s = timeline.shots[Number(process.argv[3] ?? 26)] // default: wide shot 26 cutting to the two-shot 27
  const from = s.start - 60
  await video('out/preview_5s.mp4', [from, from + 119])
  await stills([4, 50, 80, 115].map((d, i) => [from + d, `out/preview_still_${i + 1}.png`]))
} else {
  await video('out/ghar_kahani_full.mp4')
}
