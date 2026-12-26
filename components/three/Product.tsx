import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { scenePose, variants, zoomApplies, type MotionState } from '@/lib/motion';
import { reportProgress } from '@/lib/loadProgress';
import { MODEL_URL } from '@/lib/assets';

/** Longest side of the shoe, in scene units. */
const MODEL_SIZE = 4.3;
const MOBILE_WIDTH = 700;

const palette = {
  warm: new THREE.Color('#fff7e8'),
  volt: new THREE.Color('#c0ff39'),
  cool: new THREE.Color('#d2e8ec'),
  violet: new THREE.Color('#a796ff'),
};

type VariantList = { variants?: { name: string }[] };
type VariantMappings = { mappings?: { material: number; variants: number[] }[] };

/**
 * Finds each colorway's material through the asset's KHR_materials_variants
 * extension, so the labels stay right even if material order changes.
 */
function variantMaterialIndices(gltf: GLTF): number[] {
  const json = gltf.parser.json;
  const names = (
    (json.extensions?.KHR_materials_variants as VariantList | undefined)?.variants ?? []
  ).map((variant) => variant.name.toLowerCase());
  const mappings =
    (
      json.meshes?.[0]?.primitives?.[0]?.extensions?.KHR_materials_variants as
        VariantMappings | undefined
    )?.mappings ?? [];
  return variants.map((variant, fallback) => {
    const variantIndex = names.indexOf(variant.id);
    return (
      mappings.find((mapping) => mapping.variants.includes(variantIndex))?.material ?? fallback
    );
  });
}

/** A soft radial pool of light for the floor, drawn once. */
function createPoolTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.42, 'rgba(255,255,255,0.32)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

type ProductProps = {
  motion: RefObject<MotionState>;
  wireframe: boolean;
  onReady: () => void;
  onFailure: () => void;
};

export default function Product({ motion, wireframe, onReady, onFailure }: ProductProps) {
  const gltf = useLoader(
    GLTFLoader,
    MODEL_URL,
    (loader) => {
      loader.setMeshoptDecoder(MeshoptDecoder);
    },
    reportProgress,
  );
  const { camera, size, gl, scene: world } = useThree();

  const rig = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const ground = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.SpotLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const materials = useRef<THREE.MeshStandardMaterial[]>([]);
  const appliedVariant = useRef(-1);
  const smoothZoom = useRef(1);

  const pose = useMemo(() => scenePose(0), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const poolTexture = useMemo(() => createPoolTexture(), []);

  /** The shoe centred on the origin and scaled to a known size. */
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const extent = box.getSize(new THREE.Vector3());
    clone.position.sub(center);
    const container = new THREE.Group();
    container.add(clone);
    container.scale.setScalar(MODEL_SIZE / Math.max(extent.x, extent.y, extent.z));
    return container;
  }, [gltf.scene]);

  useEffect(() => {
    let current = true;
    const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    Promise.all(
      variantMaterialIndices(gltf).map(
        (index) =>
          gltf.parser.getDependency('material', index) as Promise<THREE.MeshStandardMaterial>,
      ),
    )
      .then((result) => {
        if (!current) return;
        for (const material of result) {
          if (material.map) material.map.anisotropy = anisotropy;
          if (material.normalMap) material.normalMap.anisotropy = anisotropy;
        }
        materials.current = result;
        onReady();
      })
      .catch(onFailure);
    return () => {
      current = false;
    };
  }, [gltf, gl, onReady, onFailure]);

  useEffect(() => {
    for (const material of materials.current) material.wireframe = wireframe;
  }, [wireframe]);

  useEffect(() => () => poolTexture.dispose(), [poolTexture]);

  useFrame((state, dt) => {
    const rigGroup = rig.current;
    const turnGroup = turn.current;
    if (!rigGroup || !turnGroup) return;
    const m = motion.current;
    const p = scenePose(m.progress, pose);
    const mobile = size.width < MOBILE_WIDTH;
    const damping = 1 - Math.exp(-dt * 7);
    const intro = m.reduced ? 1 : m.intro;
    const idle = m.reduced || m.dragging ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.045;

    // Directed pose from the scroll story.
    const baseY = p.y + (mobile ? 0.12 : 0);
    const scale = p.scale * (mobile ? 0.77 : 1) * (0.83 + intro * 0.17);
    const x = mobile ? p.x * 0.18 : p.x;
    rigGroup.position.set(x, baseY + idle, 0);
    rigGroup.rotation.set(p.rx + (1 - intro) * 0.15, p.ry + (1 - intro) * 1.2, p.rz);
    rigGroup.scale.setScalar(scale);

    // Independent interaction layer: pointer parallax, drag, colorway turn.
    const parallax = m.reduced ? 0 : 1;
    turnGroup.rotation.x = THREE.MathUtils.lerp(
      turnGroup.rotation.x,
      m.dragY + m.pointerY * 0.07 * parallax,
      damping,
    );
    turnGroup.rotation.y = THREE.MathUtils.lerp(
      turnGroup.rotation.y,
      m.dragX + m.spin + m.pointerX * 0.1 * parallax,
      damping,
    );
    if (!m.dragging && !m.inspection) {
      const settle = Math.exp(-dt * 1.8);
      m.dragX *= settle;
      m.dragY *= settle;
    }

    // The floor follows the shoe sideways and sits a little below it.
    if (ground.current) {
      ground.current.position.set(x, baseY - 1.62 * scale, 0);
      ground.current.scale.setScalar(scale);
    }

    // Camera framing; portrait leaves room for the headline above the shoe.
    smoothZoom.current = THREE.MathUtils.lerp(
      smoothZoom.current,
      zoomApplies(m.progress) ? m.zoom : 1,
      damping,
    );
    const aspect = size.width / size.height;
    const fit = mobile ? Math.max(1.02, 0.68 / aspect) : Math.max(1, 1.1 / aspect);
    camera.position.set(0, mobile ? 0.7 : 0.15, (p.camera / smoothZoom.current) * fit);
    target.set(mobile ? 0 : p.targetX, p.targetY + (mobile ? 0.45 : 0), 0);
    camera.lookAt(target);

    // Light: arrival sweep, per-colorway exposure, alternate light study.
    world.environmentIntensity = 0.025 + 0.975 * intro;
    if (sweep.current) {
      sweep.current.position.x = -5 + intro * 10;
      sweep.current.intensity = m.reduced ? 0 : Math.sin(intro * Math.PI) * 45;
    }
    if (key.current) {
      const exposure = variants[m.variant]?.exposure ?? 1;
      key.current.intensity = THREE.MathUtils.lerp(
        key.current.intensity,
        p.key * exposure * (0.02 + 0.98 * intro),
        damping,
      );
      key.current.color.copy(palette.warm).lerp(palette.volt, m.signature);
    }
    if (rim.current) {
      rim.current.intensity = p.rim + m.signature * 3;
      rim.current.color.copy(palette.cool).lerp(palette.violet, m.signature);
    }

    if (materials.current.length && appliedVariant.current !== m.variant) {
      const material = materials.current[m.variant];
      model.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) (object as THREE.Mesh).material = material;
      });
      appliedVariant.current = m.variant;
    }
  });

  return (
    <>
      <spotLight
        ref={sweep}
        position={[-5, 3, 5]}
        angle={0.22}
        penumbra={0.6}
        intensity={0}
        distance={20}
      />
      <ambientLight intensity={0.25} />
      <directionalLight ref={key} position={[2, 4, 5]} color="#fff7e8" intensity={4.5} />
      <directionalLight ref={rim} position={[-3, 1, -4]} color="#d2e8ec" intensity={3.4} />
      <pointLight position={[0, -3, 3]} color="#c0ff39" intensity={2} />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.5}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          position={[-5, 1, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[3, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[5, 1, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 6, 1]}
        />
      </Environment>
      <group ref={ground}>
        <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
          <planeGeometry args={[9, 5]} />
          <meshBasicMaterial
            map={poolTexture}
            color="#eef2dc"
            transparent
            opacity={0.06}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <ContactShadows
          scale={[7, 4]}
          far={2.4}
          blur={2.4}
          opacity={0.6}
          resolution={512}
          color="#000000"
        />
      </group>
      <group ref={rig}>
        <group ref={turn}>
          <primitive object={model} />
        </group>
      </group>
    </>
  );
}
