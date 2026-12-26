# SHOES ON THE GO

A Creative Development Experiment by **J0hnvexcoder**. A personal, noncommercial, unofficial footwear visualization. There is no store, inventory, checkout, or manufacturer affiliation.

## Local development

Requires Node.js 22 or newer and npm. From this project directory:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. The model and fonts are local; the experience needs no third-party CDN at runtime.

| Script                 | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Development server on 127.0.0.1:3000           |
| `npm run build`        | Production build                               |
| `npm start`            | Serve the production build                     |
| `npm run typecheck`    | TypeScript, no emit                            |
| `npm run lint`         | ESLint (Next.js core-web-vitals + TypeScript)  |
| `npm run format`       | Prettier, write                                |
| `npm run check`        | Typecheck, lint and format check together      |

Stop the development server before running a production preview on port 3000.

## Eight connected chapters

1. **The Arrival** — a short real-light sweep and controlled product reveal under the title composition.
2. **Motion Has a Form** — large editorial headline, floating product, pointer parallax and drag rotation.
3. **Break the Frame** — axial product turn, camera travel, letter-by-letter headline choreography.
4. **Under the Surface** — side profile with reversible labels and leader lines describing visible features.
5. **Anatomy of Motion** — close-up camera study and a real triangle-wireframe toggle.
6. **Choose Your Energy** — the asset's three authored material variants, with a rotational transition.
7. **Product Inspector** — free rotation (pointer, buttons or arrow keys), smoothed zoom, profile/top/sole presets, reset, colorways and an alternate light study.
8. **The Final Drop** — final framing, NEVER STAND STILL typography and a way back into the inspector.

After the motion piece, **the study in eight chapters** repeats every chapter in plain text with a jump back to each, followed by a specification sheet. The footer carries the developer signature, full attribution and “Designed & Developed by J0hnvexcoder” linking to https://johnvexcoder.github.io/.

## Project structure

```
app/
  layout.tsx            fonts (next/font/local), metadata, JSON-LD
  page.tsx              preloads the model, renders the experience
  globals.css           tokens and all styles, in numbered sections
  not-found.tsx         styled 404
  robots.ts, sitemap.ts, manifest.ts
  fonts/                Barlow 400/500, Barlow Condensed 700 (WOFF2, Latin subset)
components/
  Experience.tsx        state, interaction and layout of the stage
  experience/           header, scenes, chapter rail, loader, study notes, footer, credits
    useScrollStory.ts   the pinned GSAP ScrollTrigger timeline
    content.ts          chapter names, summaries, specification (single source)
  three/
    Stage.tsx           canvas, WebGL checks, context loss, off-screen pause
    Product.tsx         model, lights, floor shadow, per-frame motion
  ui/Icon.tsx           drawn SVG icons
lib/
  motion.ts             poses, chapter maths, colorway data
  loadProgress.ts       download progress store for the loader
  useReducedMotion.ts   OS preference plus a remembered manual override
  site.ts, assets.ts    public origin, model URL and size
```

## Interaction architecture

One persistent React Three Fiber canvas, one mounted GLB and one product rig. GSAP owns narrative progression and DOM transforms. `lib/motion.ts` describes the directed camera, product and light poses. The Three.js frame loop samples progress and composes an independent interaction group for pointer, drag and the colorway turn, so continuous product transforms never re-render React. The chapter UI updates only when the chapter index changes.

The scroll timeline has an entrance, hold and exit for each chapter, and every transform reverses with scrolling. Pointer drag settles after release outside inspection; the inspector keeps the visitor's orientation. Touch scrolls the page normally until the visitor enters the inspector, and leaving it restores scrolling. A chapter rail on the stage's right edge (desktop) shows position in the story and jumps to any chapter.

Colorways are found through the asset's `KHR_materials_variants` extension by name, then assigned as complete authored materials, so labels stay correct if material order changes.

## Asset and font licensing

**Materials Variants Shoe**, © 2021 **Shopify**, distributed by **Khronos Group**.

- Source: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe
- GLB: `public/models/footwear.glb`
- License: **Creative Commons Attribution 4.0 International** (https://creativecommons.org/licenses/by/4.0/)
- Original source and license documents are preserved under `public/licenses/`.
- Geometry: 22,700 triangles / 13,540 vertices. Five 2048×2048 texture maps: three base colors, normal, and packed occlusion/roughness/metalness. Three original material variants: Midnight, Beach, Street.
- **Changes:** the GLB is re-encoded for web delivery with glTF Transform 4.5.1: textures converted from JPEG to WebP (normal map at quality 92, the others at 86; about 40 dB PSNR against the originals) and geometry compressed with meshopt (`EXT_meshopt_compression`, `KHR_mesh_quantization`). 7.8 MB → 2.8 MB. No visual change is intended. Framing, lighting and motion are new.
- It is a realistically authored sneaker asset; its documentation does not establish an exact commercial retail model. It is presented as FORM / 01, not identified as an official product.
- The license excludes logos and associated trademarks. The site identifies itself as an independent, noncommercial concept with no endorsement. Any future use must remain consistent with the intended demo and applicable third-party rights.

To rebuild the GLB from the original source file:

```sh
npx @gltf-transform/cli@4.5.1 webp source.glb a.glb --slots "normalTexture" --quality 92
npx @gltf-transform/cli@4.5.1 webp a.glb b.glb --formats jpeg --quality 86
npx @gltf-transform/cli@4.5.1 meshopt b.glb public/models/footwear.glb --level medium
```

Then update `MODEL_BYTES` in `lib/assets.ts` to the new file size.

Typefaces: **Barlow** (400, 500) and **Barlow Condensed** (700) by The Barlow Project Authors, SIL Open Font License 1.1, license at `public/licenses/font-OFL.txt`. Self-hosted as Latin-subset WOFF2 through `next/font/local`, which preloads them and adjusts fallback metrics to avoid layout shift.

## Responsiveness, accessibility and performance

- Separate portrait framing and responsive typography. The smallest text on any screen is 11px; controls are at least 40px tall (44px on touch screens).
- Keyboard: skip link to the text version, visible focus everywhere, Escape closes the menu and dialog, focus returns to the control that opened them. In the inspector the 3D view takes arrow keys (rotate), +/− (zoom) and 0 (reset).
- Screen readers: the full story is available as text in the study notes; the 3D view has a description that names the current colorway; the loader announces start and finish only.
- Reduced motion: follows the operating system, and the footer control overrides it (remembered on the device). Idle motion, parallax, the light sweep and DOM choreography are disabled in that mode.
- The model downloads alongside the page scripts (`<link rel="preload">`) and the loader shows real download progress.
- Rendering stops when the stage is off screen or the tab is hidden. DPR capped at 1.5, texture anisotropy capped at 8, environment computed once at 128 resolution, Khronos PBR Neutral tone mapping for true colorways.
- WebGL support detection, context-loss handling, a retry, and a link to the text version are included.
- The site does not claim measured Core Web Vitals or guaranteed frame rates; GPU and browser capabilities affect rendering.

## Deployment (Vercel)

The project is a standard Next.js application. `vercel.json` selects the Next.js preset, `npm ci` and the normal build. Security headers and model cache headers are set in `next.config.ts`. No server secrets or external services are required.

1. Put this project into a repository, keeping `public/models`, `public/licenses` and `app/fonts`.
2. Import the repository in Vercel with this folder as the root directory, Node.js 22.x.
3. Optionally set `NEXT_PUBLIC_SITE_URL` to the public origin. Without it, production metadata uses the Vercel project's production domain and previews use their deployment URL.
4. On the deployed preview, check the model, metadata, credits, touch inspector and the WebGL fallback.

Metadata includes Open Graph and Twitter cards, a canonical URL, JSON-LD, robots.txt, a sitemap, a web manifest, an SVG app icon and a theme color. No fictitious domain, awards, clients or affiliations are supplied.

Official deployment reference: https://vercel.com/docs/frameworks/full-stack/nextjs
