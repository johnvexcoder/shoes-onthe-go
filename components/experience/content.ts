/** Single source for chapter names and the plain-text study notes. */

export type Chapter = {
  title: string;
  /** What happens in the chapter, for the study notes and assistive tech. */
  summary: string;
};

export const chapters: Chapter[] = [
  {
    title: 'The Arrival',
    summary: 'A short sweep of real light reveals the shoe, then the title composition settles in.',
  },
  {
    title: 'Motion Has a Form',
    summary:
      'The shoe floats beside the headline. Move the pointer for parallax, or drag to turn it.',
  },
  {
    title: 'Break the Frame',
    summary:
      'The shoe turns on its axis while the camera travels and the headline breaks apart, letter by letter.',
  },
  {
    title: 'Under the Surface',
    summary:
      'A side profile with two labeled details: the layered upper construction and the sculpted sole.',
  },
  {
    title: 'Anatomy of Motion',
    summary:
      'The camera moves in close. Reveal the mesh to see the model’s real triangle wireframe.',
  },
  {
    title: 'Choose Your Energy',
    summary:
      'Switch between the asset’s three original colorways, Midnight, Beach and Street, with a turn between each.',
  },
  {
    title: 'Product Inspector',
    summary:
      'Rotate freely, zoom, jump to profile, top or sole views, and switch to an after-hours light study.',
  },
  {
    title: 'The Final Drop',
    summary: 'A final framing, and a way back into the inspector to find your own perspective.',
  },
];

export const navigation = [
  { label: 'Experience', chapter: 0 },
  { label: 'Design', chapter: 3 },
  { label: 'Color study', chapter: 5 },
  { label: 'Inspect', chapter: 6 },
] as const;

/** Facts about the asset and build. Keep in step with README.md. */
export const specifications: { term: string; detail: string }[] = [
  { term: 'Subject', detail: 'FORM / 01, a realistically authored sneaker study' },
  { term: 'Source asset', detail: 'Materials Variants Shoe, © 2021 Shopify, via Khronos Group' },
  { term: 'Geometry', detail: '22,700 triangles · 13,540 vertices, one unified mesh' },
  {
    term: 'Textures',
    detail: 'Five 2048 × 2048 maps: three base colors, normal, occlusion/roughness/metalness',
  },
  {
    term: 'Colorways',
    detail: 'Midnight · Beach · Street, the asset’s original material variants',
  },
  { term: 'Delivery', detail: '2.8 MB glTF binary: WebP textures, meshopt geometry' },
  { term: 'Rendering', detail: 'three.js through React Three Fiber, one persistent canvas' },
  { term: 'Motion', detail: 'GSAP ScrollTrigger timeline, reversible in both directions' },
  { term: 'License', detail: 'Creative Commons Attribution 4.0 International' },
];
