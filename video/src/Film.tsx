import React, { useEffect, useMemo, useState } from 'react'
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { ThreeCanvas } from '@remotion/three'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import manifest from './manifest.json'
import timeline from './timeline.json'
import { SCENES, Scene, Shot, Line } from './scenes'

const W = 1280, H = 720, D = 1800
const boxes = manifest as Record<string, { x: number; y: number; w: number; h: number }>
type Tex = Record<string, THREE.Texture>

const vert = `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`
const frag = `uniform sampler2D map; uniform vec3 tint; uniform vec4 fire; uniform float opacity; uniform float lit;
varying vec2 vUv; varying vec3 vW;
void main(){ vec4 t=texture2D(map,vUv); if(t.a<0.004) discard;
  vec3 c=t.rgb*tint;
  if(fire.z>0.0){ float d=length((vW.xy-fire.xy)*vec2(1.0,1.15)); float k=fire.z*lit*pow(clamp(1.0-d/fire.w,0.0,1.0),1.6);
    c+=t.rgb*vec3(1.0,0.55,0.18)*k + vec3(0.09,0.035,0.0)*k; }
  gl_FragColor=vec4(c,t.a*opacity); }`

type PlaneProps = { tex?: THREE.Texture; x: number; y: number; w: number; h: number; z?: number; order: number; tint?: number[]; fire?: number[]; lit?: number; opacity?: number; rot?: number; pivot?: [number, number]; flip?: boolean; add?: boolean }

// x,y = top-left in screen pixels of the default camera; z gives real depth (parallax)
function Plane({ tex, x, y, w, h, z = 0, order, tint = [1, 1, 1], fire = [0, 0, 0, 1], lit = 1, opacity = 1, rot = 0, pivot, flip, add }: PlaneProps) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: null }, tint: { value: new THREE.Vector3() }, fire: { value: new THREE.Vector4() }, opacity: { value: 1 }, lit: { value: 1 } },
  }), [])
  if (!tex) return null
  mat.uniforms.map.value = tex
  mat.uniforms.tint.value.set(tint[0], tint[1], tint[2])
  mat.uniforms.fire.value.set(fire[0] - W / 2, H / 2 - fire[1], fire[2], fire[3])
  mat.uniforms.opacity.value = opacity
  mat.uniforms.lit.value = lit
  mat.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending
  const k = (D - z) / D
  const [px, py] = pivot ?? [x + w / 2, y + h / 2]
  return (
    <group position={[(px - W / 2) * k, (H / 2 - py) * k, z]} rotation={[0, 0, rot]} scale={[k, k, 1]}>
      <mesh position={[x + w / 2 - px, py - (y + h / 2), 0]} scale={[flip ? -w : w, h, 1]} renderOrder={order} material={mat}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}

function Camera({ cx, cy, zoom }: { cx: number; cy: number; zoom: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  // push-in = dolly forward (parallax); framing = lens zoom + pan
  const dolly = D / Math.min(1.12, zoom)
  const lens = zoom / Math.min(1.12, zoom)
  camera.position.set(cx - W / 2, H / 2 - cy, dolly)
  camera.rotation.set(0, 0, 0)
  camera.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI
  camera.zoom = lens
  camera.near = 1
  camera.far = 5000
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return null
}

const DIMS = { s: 0.52, sh: 290 } // character scale, shoulder line in design units
const hash = (s: string) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 1000

type ActorState = { name: string; x: number; feet: number; t: 1 | -1; pose: string; walking: boolean }

function Actor({ a, frame, line, lineFrame, mood, order, tex, tint, fire }: { a: ActorState; frame: number; line?: Line; lineFrame: number; mood: string; order: number; tex: Tex; tint: number[]; fire: number[] }) {
  const { s } = DIMS
  const speaking = !!line && line.who === a.name
  const m = speaking ? line!.mood : mood
  const pose = a.walking ? `walk${Math.floor(frame / 5) % 4}` : a.pose
  const dy = ({ stand: 0, walk0: 0, walk1: -6, walk2: 0, walk3: -6, sit: 135, floor: 380 } as Record<string, number>)[pose]
  const k = a.t > 0 ? 'R' : 'L'
  const seed = hash(a.name)
  const breathe = Math.sin((frame + seed) / 13)
  const blink = (frame + seed) % (78 + (seed % 37)) < 3
  const v = speaking && lineFrame >= 0 && lineFrame < line!.dur ? line!.mouth[lineFrame] : -1
  const idle = m === 'happy' ? 'smile' : m === 'sad' || m === 'angry' ? 'frown' : m === 'surprised' ? 'small' : 'closed'
  const mouthKind = v > 0 ? ['closed', 'small', 'open', 'wide'][v] : v === 0 ? (m === 'happy' ? 'smile' : 'closed') : idle
  const left = a.x - 300 * s
  const top = a.feet - 975 * s
  const place = (part: string, ox = 0, oy = 0, extra: Partial<PlaneProps> = {}, sub = 0) => {
    const b = boxes[`char/${a.name}/${part}.png`]
    if (!b) return null
    return <Plane key={part.replace(/_(open|closed|smile|frown|small|wide)_.*/, '') + sub} tex={tex[`char/${a.name}/${part}.png`]} x={left + (b.x + ox) * s} y={top + (b.y + oy) * s} w={b.w * s} h={b.h * s} order={order + sub} tint={tint} fire={fire} {...extra} />
  }
  const sitting = pose === 'sit' || pose === 'floor'
  const base = sitting ? 'lap' : 'down'
  const gesturing = speaking && lineFrame >= 3 && lineFrame < line!.dur
  const side = a.t > 0 ? 'r' : 'l'
  const upper = breathe * 1.6
  const nod = speaking && v > 0 ? Math.sin(frame / 5) * 0.018 : 0
  const tilt = m === 'sad' ? -0.035 * a.t : 0
  const neck: [number, number] = [a.x, top + (262 + dy) * s]
  const head = (part: string, sub: number) => place(part, 0, dy + upper, { rot: nod + tilt, pivot: neck }, sub)
  const armPlane = (sd: 'l' | 'r', sub: number) => {
    const dir = sd === 'l' ? -1 : 1
    const g = gesturing && sd === side ? line!.g : base
    const shoulder: [number, number] = [a.x + dir * 70 * s, top + (312 + dy + upper) * s]
    let rot = 0
    if (a.walking) rot = Math.sin((frame / 20) * Math.PI) * 0.2
    else if (gesturing && sd === side) rot = dir * (Math.sin(lineFrame / 7) * 0.07 - Math.max(0, 1 - (lineFrame - 3) / 5) * 0.3)
    return place(`arm_${sd}_${g}`, 0, dy + upper, { rot, pivot: shoulder }, sub)
  }
  const shadowW = pose === 'floor' ? 210 : 120
  return (
    <>
      <Plane tex={tex['props/shadow.png']} x={a.x - shadowW / 2} y={a.feet - 14} w={shadowW} h={28} order={order - 1} />
      {pose === 'sit' ? <Plane tex={tex['props/shadow.png']} x={a.x - 70} y={a.feet - (975 - 700) * s - 12} w={140} h={26} order={order - 0.9} opacity={0.8} /> : null}
      {place(`body_${pose}`, 0, 0, {}, 0)}
      {head(`head_${m}_${k}`, 0.1)}
      {head(blink ? `eyes_closed_${k}` : `eyes_open_${m}_${k}`, 0.2)}
      {head(`mouth_${mouthKind}_${k}`, 0.3)}
      {armPlane('l', 0.4)}
      {armPlane('r', 0.5)}
    </>
  )
}

function useAllTextures() {
  const [tex, setTex] = useState<Tex | null>(null)
  const [handle] = useState(() => delayRender('textures', { timeoutInMilliseconds: 120000 }))
  useEffect(() => {
    const files = [...Object.keys(boxes), ...[...new Set(Object.values(SCENES).map((s) => s.bg).filter(Boolean))].map((b) => `bg/${b}.png`)]
    const loader = new THREE.TextureLoader()
    Promise.all(files.map((f) => loader.loadAsync(staticFile(f)).then((t) => {
      t.colorSpace = THREE.NoColorSpace
      t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter
      t.anisotropy = 4
      return [f, t] as const
    }))).then((all) => { setTex(Object.fromEntries(all)); continueRender(handle) })
  }, [handle])
  return tex
}

const actorState = (shot: Shot, scene: Scene, f: number): ActorState[] =>
  scene.actors.map((p) => {
    const walkFrames = 62
    const walking = !!shot.walk && f < walkFrames
    const offset = shot.walk ? -330 * Math.max(0, 1 - f / walkFrames) : 0
    return { name: p.name, x: p.x + offset, feet: p.feet ?? 668, t: (shot.walk && walking ? 1 : p.t) as 1 | -1, pose: p.pose ?? 'stand', walking }
  })

function framing(shot: Shot, scene: Scene, actors: ActorState[]) {
  const headY = (a: ActorState) => a.feet - (975 - 165 - ({ stand: 0, sit: 135, floor: 380 } as any)[a.pose]) * DIMS.s
  if (shot.cam.startsWith('cu:')) {
    const a = actors.find((q) => q.name === shot.cam.slice(3))!
    return { cx: a.x + a.t * 16, cy: headY(a) + 66, zoom: a.pose === 'floor' ? 2.05 : 2.15 }
  }
  if (shot.cam.startsWith('two')) {
    const names = shot.cam.split(':')[1]?.split(',') ?? scene.actors.map((a) => a.name)
    const g = actors.filter((a) => names.includes(a.name))
    const cx = g.reduce((s, a) => s + a.x, 0) / g.length
    const cy = Math.min(...g.map(headY)) + 118
    // standing couple beside the cot: frame tight enough that the (occupied) cot stays out of view
    const beside = scene.cot && g.every((a) => a.pose === 'stand')
    return { cx, cy: beside ? cy - 20 : cy, zoom: beside ? 2.05 : 1.45 }
  }
  return scene.wide ?? { cx: W / 2, cy: H / 2, zoom: 1.015 }
}

function SceneView({ shot, f, tex, frame }: { shot: Shot; f: number; tex: Tex; frame: number }) {
  const scene = SCENES[shot.scene]
  const actors = actorState(shot, scene, f)
  let line: Line | undefined
  for (const l of shot.lines) if (f >= l.start) line = l
  if (line && f > line.start + line.dur + 6) line = undefined
  const lf = line ? f - line.start : -1

  const p = f / shot.frames
  const base = framing(shot, scene, shot.walk ? actorState(shot, scene, 999) : actors)
  const push = shot.push ? 0.075 : 0.035
  const zoom = base.zoom * (1 + push * p)
  // keep the view inside the painted plate
  const clampAxis = (v: number, size: number) => Math.min(size - size / 2 / zoom, Math.max(size / 2 / zoom, v))
  const cx = clampAxis(base.cx + Math.sin(p * Math.PI) * 4, W)
  const cy = clampAxis(base.cy, H)

  const tint = scene.tint ?? [1, 1, 1]
  // singles and two-shots only keep their subjects, so nobody is sliced by the frame edge
  const subjects = shot.cam.startsWith('cu:') ? [shot.cam.slice(3)] : shot.cam.includes(':') ? shot.cam.split(':')[1].split(',') : null
  const flick = 0.85 + 0.1 * Math.sin(frame * 0.9) + 0.07 * Math.sin(frame * 2.3 + 1)
  const fire = scene.fire ? [scene.fire.x, scene.fire.y - 40, scene.fire.power * flick, scene.fire.radius] : [0, 0, 0, 1]
  const prop = (name: string, x: number, y: number, w: number, order: number, extra: Partial<PlaneProps> = {}) => {
    const b = boxes[`props/${name}.png`]
    return <Plane tex={tex[`props/${name}.png`]} x={x} y={y} w={w} h={(w * b.h) / b.w} order={order} tint={tint} fire={fire} {...extra} />
  }
  const mood = (n: string) => (shot.mood?.[n] ?? lastMood(shot, n, f) ?? scene.mood?.[n] ?? 'neutral')

  const knocks = shot.knock ?? []
  let knock = 0
  for (const k of knocks) {
    const t = (f / 24 - k) / 0.72
    if (t >= 0 && t < 1) knock = Math.abs(Math.sin(t * Math.PI * 3))
  }

  return (
    <>
      <Camera cx={cx} cy={cy} zoom={zoom} />
      {scene.bg ? <Plane tex={tex[`bg/${scene.bg}.png`]} x={-30} y={-17} w={W + 60} h={H + 34} z={-220} order={0} tint={tint} fire={fire} lit={0.55} flip={scene.flip} /> : null}
      {scene.cot ? prop('cot', 640, 488, 500, 5, { z: -20 }) : null}
      {scene.diwan ? prop('diwan', 590, 424, 540, 5, { z: -40 }) : null}
      {shot.scene === 'sunrise' ? [0, 1, 2, 3, 4, 5, 6].map((i) => <React.Fragment key={i}>{prop('bird', 150 + i * 46 + f * 1.6, 150 + Math.abs(i - 3) * 20 - f * 0.25, 26, 8, { h: 13 * (0.55 + 0.45 * Math.sin(f / 3 + i)) })}</React.Fragment>) : null}
      {actors.filter((a) => !subjects || subjects.includes(a.name)).map((a, i) => <Actor key={a.name} a={a} frame={frame} line={line} lineFrame={lf} mood={mood(a.name)} order={10 + i * 2} tex={tex} tint={tint} fire={fire} />)}
      {scene.fire?.pan ? (
        <>
          {prop('pan', scene.fire.x - 75, scene.fire.y - 30, 150, 40, { z: 15 })}
          {prop(`flame${Math.floor(frame / 3) % 4}`, scene.fire.x - 55, scene.fire.y - 105, 110, 41, { z: 15, tint: [1, 1, 1], fire: [0, 0, 0, 1] })}
        </>
      ) : null}
      {scene.thali ? (
        <>
          {scene.thali.map((x, i) => <React.Fragment key={i}>{prop('thali', x - 58, 650, 116, 42 + i * 0.1, { z: 20 })}</React.Fragment>)}
          {prop('pot', 595, 572, 86, 42.5, { z: 10 })}
        </>
      ) : null}
      {scene.fire ? <Plane tex={tex['props/glow.png']} x={scene.fire.x - 230} y={scene.fire.y - 290} w={460} h={460} z={10} order={45} add opacity={0.2 * flick * scene.fire.power} /> : null}
      {scene.lantern ? prop('lantern', scene.lantern.x - 30, scene.lantern.y - 66, 60, 4, { z: -200, tint: [1, 1, 1] }) : null}
      {scene.lantern ? <Plane tex={tex['props/glow.png']} x={scene.lantern.x - 130} y={scene.lantern.y - 150} w={260} h={260} z={-190} order={4.5} add opacity={0.42 * flick} /> : null}
      {scene.knockhand ? prop('knockhand', 640 - knock * 46, 250 - knock * 30, 420 * (1 - knock * 0.06), 30, { z: 20 }) : null}
      {scene.fg?.map((g, i) => <React.Fragment key={i}>{prop(g.name, g.x, g.y, g.w, 60 + i, { z: 130, flip: g.flip, tint: tint.map((v) => v * 0.92), rot: Math.sin(frame / 30 + i) * 0.012 })}</React.Fragment>)}
      {scene.mist ? <Plane tex={tex['props/mist.png']} x={-100 + Math.sin(frame / 90) * 60} y={520} w={1480} h={220} z={60} order={65} opacity={0.6} /> : null}
      {scene.snow ? Array.from({ length: 130 }, (_, i) => {
        const r = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v) }
        const near = r(1), size = 3 + near * 7
        const x = (r(2) * 1480 - 100 + Math.sin(frame / (20 + r(3) * 20) + i) * 18 + frame * 0.4) % 1400 - 60
        const y = (r(4) * 760 + frame * (1 + near * 2)) % 760 - 20
        return <Plane key={i} tex={tex['props/snow.png']} x={x} y={y} w={size} h={size} z={near * 160 - 60} order={70} opacity={0.55 + near * 0.4} />
      }) : null}
    </>
  )
}

function lastMood(shot: Shot, name: string, f: number) {
  let m: string | undefined
  for (const l of shot.lines) if (l.who === name && f >= l.start - 8) m = l.mood
  return m
}

export const Film: React.FC = () => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const tex = useAllTextures()
  const shots = timeline.shots as unknown as Shot[]
  let idx = 0
  for (let i = 0; i < shots.length; i++) if (frame >= shots[i].start) idx = i
  const shot = shots[idx]
  const f = frame - shot.start
  const changed = idx === 0 || shots[idx - 1].scene !== shot.scene
  const isLast = idx === shots.length - 1
  const fade = Math.min(1, changed ? (f + 2) / 9 : 1, isLast ? (shot.frames - f) / 30 : 1)
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('audio/mix.mp3')} />
      {shot.scene === 'card' ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', opacity: Math.min(1, f / 12, (shot.frames - f) / 12) }}>
          <div style={{ color: '#d3202a', fontSize: 56, fontStyle: 'italic', fontWeight: 700, textDecoration: 'underline', marginBottom: 46 }}>Disclaimer:-</div>
          {['All characters and incidents in this story are fictitious.', 'Any resemblance to real persons is purely coincidental.', 'Made for moral awareness and entertainment.'].map((t) => (
            <div key={t} style={{ color: '#fff', fontSize: 30, fontStyle: 'italic', fontWeight: 700, lineHeight: 1.7 }}>{t}</div>
          ))}
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ opacity: shot.scene === 'card' ? 0 : fade }}>
        <ThreeCanvas width={width} height={height} linear flat camera={{ position: [0, 0, D], fov: 22.6 }}>
          {tex && shot.scene !== 'card' ? <SceneView key={shot.scene} shot={shot} f={f} frame={frame} tex={tex} /> : null}
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
