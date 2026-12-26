import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Product from './Product';
import type { MotionState } from '@/lib/motion';

export type StageProps = {
  motion: RefObject<MotionState>;
  wireframe: boolean;
  onReady: () => void;
  onFailure: () => void;
};

class RenderBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function ContextMonitor({ onFailure }: { onFailure: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onFailure]);
  return null;
}

function supportsWebGL2() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/** Renders only while the stage is on screen and the tab is visible. */
function useOnScreen(element: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const node = element.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [element]);
  return inView && pageVisible;
}

export default function Stage({ motion, wireframe, onReady, onFailure }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [supported] = useState(supportsWebGL2);
  const active = useOnScreen(host);

  useEffect(() => {
    if (!supported) onFailure();
  }, [supported, onFailure]);

  return (
    <div ref={host} className="stage-canvas">
      {supported && (
        <RenderBoundary onFailure={onFailure}>
          <Canvas
            frameloop={active ? 'always' : 'never'}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 8], fov: 38, near: 0.05, far: 50 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
              // Khronos PBR Neutral keeps the authored colorways true to their textures.
              toneMapping: THREE.NeutralToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          >
            <ContextMonitor onFailure={onFailure} />
            <Suspense fallback={null}>
              <Product
                motion={motion}
                wireframe={wireframe}
                onReady={onReady}
                onFailure={onFailure}
              />
            </Suspense>
          </Canvas>
        </RenderBoundary>
      )}
    </div>
  );
}
