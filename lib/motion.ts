/**
 * Directed motion for the product rig. The scroll timeline drives `progress`
 * from 0 to 7; the Three.js frame loop samples a pose for it every frame.
 */

export type MotionState = {
  /** Story position, 0 (first chapter) to 7 (last chapter). */
  progress: number;
  /** Pointer position in the viewport, -1 to 1 on each axis. */
  pointerX: number;
  pointerY: number;
  /** User rotation, radians. dragX turns around the vertical axis. */
  dragX: number;
  dragY: number;
  dragging: boolean;
  /** Inspection mode keeps the user's rotation instead of easing it back. */
  inspection: boolean;
  reduced: boolean;
  /** Active colorway, an index into `variants`. */
  variant: number;
  /** Extra turn used by the colorway transition, radians. Only ever grows. */
  spin: number;
  /** Arrival reveal, 0 to 1. */
  intro: number;
  zoom: number;
  /** Alternate light study blend, 0 (studio) to 1 (after hours). */
  signature: number;
};

export type Pose = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  camera: number;
  targetX: number;
  targetY: number;
  key: number;
  rim: number;
};

export const CHAPTER_COUNT = 8;
export const LAST_CHAPTER = CHAPTER_COUNT - 1;
/** The last chapter holds for this much extra timeline after it arrives. */
export const FINAL_HOLD = 0.6;
/** Total timeline length: one unit per chapter transition plus the final hold. */
export const SCROLL_DURATION = LAST_CHAPTER + FINAL_HOLD;
/** The inspector chapter, where zoom and inspection apply. */
export const INSPECTOR_CHAPTER = 6;

export const ZOOM = { min: 0.8, max: 1.5, step: 0.05 } as const;

export const initialMotion: MotionState = {
  progress: 0,
  pointerX: 0,
  pointerY: 0,
  dragX: 0,
  dragY: 0,
  dragging: false,
  inspection: false,
  reduced: false,
  variant: 0,
  spin: 0,
  intro: 0,
  zoom: 1,
  signature: 0,
};

const TAU = Math.PI * 2;

// prettier-ignore
export const poses: Pose[] = [
  { x: 0.25, y: -0.15, rx: -0.18, ry: -1.3, rz: -0.15, scale: 0.88, camera: 8.8, targetX: 0, targetY: 0, key: 3.6, rim: 5 },
  { x: 1.1, y: -0.15, rx: 0.13, ry: -0.4, rz: -0.23, scale: 1, camera: 7.8, targetX: 0, targetY: 0, key: 4.5, rim: 3.4 },
  { x: 0.65, y: -0.12, rx: -0.48, ry: 2.8, rz: 0.27, scale: 1.04, camera: 7.4, targetX: 0, targetY: 0, key: 5, rim: 5 },
  { x: 0.15, y: -0.14, rx: 0.02, ry: Math.PI, rz: 0, scale: 1.05, camera: 7.4, targetX: 0, targetY: 0, key: 4.3, rim: 2.3 },
  { x: 0, y: -0.2, rx: -0.6, ry: 3.65, rz: -0.15, scale: 1.13, camera: 5.4, targetX: -0.65, targetY: 0.1, key: 5, rim: 4 },
  { x: 0.65, y: -0.16, rx: 0.2, ry: TAU - 0.35, rz: -0.12, scale: 1, camera: 7.7, targetX: 0, targetY: 0, key: 4.4, rim: 3 },
  { x: 0.6, y: -0.13, rx: 0.1, ry: TAU - 0.25, rz: -0.05, scale: 1, camera: 7.5, targetX: 0, targetY: 0, key: 4.6, rim: 3.8 },
  { x: 0.2, y: -0.1, rx: -0.12, ry: TAU + 0.5, rz: -0.27, scale: 0.96, camera: 8.5, targetX: 0, targetY: 0, key: 3.8, rim: 5 },
];

const poseKeys = Object.keys(poses[0]) as (keyof Pose)[];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Holds each composition for the first part of its chapter, then eases
 * continuously into the next one.
 */
export function scenePose(progress: number, out: Pose = { ...poses[0] }): Pose {
  const p = clamp(progress, 0, LAST_CHAPTER);
  const i = Math.min(LAST_CHAPTER - 1, Math.floor(p));
  const t = clamp((p - i - 0.28) / 0.68, 0, 1);
  const ease = t * t * (3 - 2 * t);
  const a = poses[i];
  const b = poses[i + 1];
  for (const k of poseKeys) out[k] = a[k] + (b[k] - a[k]) * ease;
  return out;
}

/** The chapter whose copy is on screen for a given story position. */
export function chapterAt(progress: number): number {
  return clamp(Math.floor(progress + 0.35), 0, LAST_CHAPTER);
}

/** Inside this range of the story the zoom control affects the camera. */
export function zoomApplies(progress: number): boolean {
  return progress > INSPECTOR_CHAPTER - 0.5 && progress < INSPECTOR_CHAPTER + 0.8;
}

export type Variant = {
  /** Name of the variant inside the GLB's KHR_materials_variants extension. */
  id: 'midnight' | 'beach' | 'street';
  name: string;
  note: string;
  color: string;
  /** Key light multiplier that keeps each colorway's exposure even. */
  exposure: number;
};

export const variants: Variant[] = [
  {
    id: 'midnight',
    name: 'MIDNIGHT',
    note: 'Original Midnight texture',
    color: '#137c9e',
    exposure: 1,
  },
  { id: 'beach', name: 'BEACH', note: 'Original Beach texture', color: '#bf9191', exposure: 0.9 },
  {
    id: 'street',
    name: 'STREET',
    note: 'Original Street texture',
    color: '#303034',
    exposure: 1.1,
  },
];
