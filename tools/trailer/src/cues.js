// Every time in the film, in frames at 60 fps. 90 BPM: one beat is 40 frames.
// The picture, the Stageshow marks and the printed cue sheet all read this file.
export const FPS = 60, LENGTH = 1840, W = 1920, H = 1080

// from/to name sockets in scene.js. pulses are [departs, arrives].
export const CABLES = [
  { id: 'bass',   grab: 280, snap: 400, pulses: [[420, 480], [600, 652], [690, 740], [770, 818]] },
  { id: 'cpu',    grab: 520, snap: 600, pulses: [[614, 664], [700, 750], [778, 824]] },
  { id: 'typing', grab: 640, snap: 680, pulses: [[694, 744], [774, 822]] },
  { id: 'agent',  grab: 700, snap: 740, pulses: [[754, 806]] },
  { id: 'out',    grab: 760, snap: 840, pulses: [[880, 960]] },
]

export const DARK = 840, IGNITE = 960, FULL = 1080

// in: first frame of the rush. zoom: slow push across the shot.
// input: the node pinned over the picture, or null once the cuts speed up.
export const SHOTS = [
  { name: 'Iris',      from: 960,  to: 1200, in: 0,   zoom: [1, 1.3],     input: null },
  { name: 'Vellum',    from: 1200, to: 1260, in: 40,  zoom: [1.0, 1.05],  input: 'Bass' },
  { name: 'Alpenglow', from: 1260, to: 1320, in: 20,  zoom: [1.0, 1.05],  input: 'CPU' },
  { name: 'Keystroke', from: 1320, to: 1380, in: 60,  zoom: [1.05, 1.0],  input: 'Typing' },
  { name: 'Loom',      from: 1380, to: 1440, in: 200, zoom: [1.0, 1.05],  input: 'Agent' },
  { name: 'Torque',    from: 1440, to: 1480, in: 60,  zoom: [1.14, 1.2],  input: null },
  { name: 'Spectrum',  from: 1480, to: 1520, in: 40,  zoom: [1.24, 1.3],  input: null },
  { name: 'Nebula',    from: 1520, to: 1640, in: 30,  zoom: [1.0, 1.12],  input: null },
]
export const CARD = 1640, CARD_PULSE = [1656, 1692], CARD_LETTERS = [1688, 1716], CARD_OUT = [1712, 1746]
export const TAGLINE = 1690, SIGNATURE = 1703, FADE = [1822, 1839]

export const MARKS = [
  [40, 'glint'], [200, 'pointer'], [280, 'grab-1'], [400, 'snap-1'], [420, 'pulse-1'], [480, 'arrive-1'],
  [520, 'grab-2'], [600, 'snap-2'], [640, 'grab-3'], [680, 'snap-3'], [700, 'grab-4'], [740, 'snap-4'],
  [760, 'grab-5'], [840, 'dark'], [880, 'last-pulse'], [960, 'ignite'], [1080, 'full'],
  ...SHOTS.slice(1).map((s) => [s.from, s.name.toLowerCase()]), [1640, 'card'], [1688, 'letters'], [SIGNATURE, 'signature'],
]
export const shotAt = (f) => SHOTS.find((s) => f >= s.from && f < s.to)
