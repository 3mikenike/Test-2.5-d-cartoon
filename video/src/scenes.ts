// Staging for every location. Positions are pixels in the 1280x720 frame.
export type Line = { who: string; text: string; mood: string; g: string; start: number; dur: number; mouth: number[]; origin: string; file: string }
export type Shot = { scene: string; cam: string; lines: Line[]; start: number; frames: number; walk?: boolean; push?: boolean; knock?: number[]; mood?: Record<string, string> }
export type Scene = {
  bg?: string; lantern?: { x: number; y: number }; wide?: { cx: number; cy: number; zoom: number }; flip?: boolean; tint?: number[]; actors: { name: string; x: number; t: 1 | -1; pose?: string; feet?: number }[]
  mood?: Record<string, string>; cot?: boolean; diwan?: boolean; snow?: boolean; mist?: boolean; knockhand?: boolean; thali?: number[]
  fire?: { x: number; y: number; power: number; radius: number; pan?: boolean }
  fg?: { name: string; x: number; y: number; w: number; flip?: boolean }[]
}

const snowBranches = [{ name: 'fg_snowbranch', x: -30, y: -30, w: 330 }]
const parents = [{ name: 'amma', x: 520, t: 1 as const }, { name: 'baba', x: 760, t: -1 as const }]
const cotPair = [{ name: 'amma', x: 785, t: -1 as const, pose: 'floor', feet: 527 }, { name: 'baba', x: 1000, t: -1 as const, pose: 'floor', feet: 527 }]
const couple = [{ name: 'ramu', x: 200, t: 1 as const }, { name: 'meena', x: 370, t: 1 as const }]

export const SCENES: Record<string, Scene> = {
  card: { actors: [] },
  yard: { bg: 'yard', actors: parents, snow: true, mist: true, tint: [0.93, 0.97, 1.04], fg: snowBranches },
  yard2: { bg: 'yard2', actors: parents, snow: true, mist: true, tint: [0.82, 0.88, 1.02], fg: snowBranches, mood: { amma: 'sad', baba: 'sad' } },
  rich: { bg: 'rich', diwan: true, actors: [{ name: 'rani', x: 330, t: 1 }, { name: 'amma', x: 760, t: -1 }, { name: 'baba', x: 980, t: -1 }], mood: { rani: 'angry', amma: 'sad', baba: 'sad' }, fg: [{ name: 'fg_plant', x: 1150, y: 530, w: 180 }] },
  poor: { bg: 'poor', cot: true, fg: [{ name: 'pot', x: -10, y: 596, w: 140 }], actors: [...couple, ...cotPair], mood: { ramu: 'happy', meena: 'happy' }, fire: { x: 565, y: 668, power: 0.85, radius: 500, pan: true }, tint: [0.97, 0.94, 0.9] },
  floor: { bg: 'poor', lantern: { x: 1058, y: 370 }, wide: { cx: 640, cy: 500, zoom: 1.35 }, actors: [{ name: 'ramu', x: 420, t: 1, pose: 'floor' }, { name: 'meena', x: 860, t: -1, pose: 'floor' }], thali: [545, 740], fg: [{ name: 'pot', x: 205, y: 622, w: 105 }], mood: { ramu: 'sad' }, fire: { x: 640, y: 560, power: 0.3, radius: 420 }, tint: [0.92, 0.87, 0.82] },
  night: { bg: 'poor', lantern: { x: 1058, y: 355 }, actors: [{ name: 'ramu', x: 500, t: 1 }, { name: 'meena', x: 770, t: -1 }], tint: [0.45, 0.5, 0.78], fire: { x: 1010, y: 420, power: 0.75, radius: 640 } },
  door: { bg: 'door', actors: [], knockhand: true, tint: [0.75, 0.8, 1.0] },
  sunrise: { bg: 'sunrise', actors: [] },
  morning: { bg: 'poor', cot: true, actors: [{ name: 'rani', x: 250, t: 1 }, { name: 'meena', x: 440, t: -1 }, { name: 'ramu', x: 80, t: 1 }, ...cotPair], mood: { rani: 'sad', meena: 'surprised' }, fire: { x: 590, y: 668, power: 0.6, radius: 480, pan: true } },
  mansion: { bg: 'mansion', actors: [{ name: 'meena', x: 500, t: 1 }, { name: 'amma', x: 780, t: -1 }], mood: { meena: 'happy', amma: 'happy' }, fg: [{ name: 'fg_branch', x: -40, y: -40, w: 340 }] },
}
