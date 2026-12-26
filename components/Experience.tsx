'use client';
import dynamic from 'next/dynamic';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import gsap from 'gsap';
import Icon from '@/components/ui/Icon';
import { initialMotion, INSPECTOR_CHAPTER, variants, ZOOM, type MotionState } from '@/lib/motion';
import { setReducedMotion, useReducedMotion } from '@/lib/useReducedMotion';
import ChapterRail from './experience/ChapterRail';
import CreditsDialog from './experience/CreditsDialog';
import Footer from './experience/Footer';
import Header from './experience/Header';
import Loader from './experience/Loader';
import Scenes, { type ViewPreset } from './experience/Scenes';
import StudyNotes from './experience/StudyNotes';
import { chapters } from './experience/content';
import { useScrollStory } from './experience/useScrollStory';

const Stage = dynamic(() => import('./three/Stage'), { ssr: false });

const QUARTER_TURN = Math.PI / 4;
const clampZoom = (value: number) => Math.min(ZOOM.max, Math.max(ZOOM.min, value));

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const motion = useRef<MotionState>({ ...initialMotion });
  const drag = useRef({ x: 0, y: 0 });
  const variantTween = useRef<gsap.core.Timeline | null>(null);

  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(0);
  const [inspection, setInspection] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [signature, setSignature] = useState(false);
  const [credits, setCredits] = useState(false);

  const interactive = ready && !failure;
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailure(true), []);

  const scrollToChapter = useScrollStory({
    root,
    story,
    stage,
    motion,
    reduced,
    onChapter: setActive,
  });

  useEffect(() => {
    motion.current.reduced = reduced;
  }, [reduced]);

  // Arrival: the light sweep and product reveal, once the model is ready.
  useEffect(() => {
    if (!ready) return;
    const tween = gsap.to(motion.current, {
      intro: 1,
      duration: reduced ? 0 : 1.6,
      ease: 'power3.out',
    });
    return () => {
      tween.kill();
    };
  }, [ready, reduced]);

  useEffect(() => () => void variantTween.current?.kill(), []);

  const setInspecting = useCallback((value: boolean) => {
    motion.current.inspection = value;
    setInspection(value);
  }, []);

  const goTo = useCallback(
    (chapter: number) => {
      const m = motion.current;
      m.dragging = false;
      m.dragX = 0;
      m.dragY = 0;
      setInspecting(false);
      scrollToChapter(chapter);
    },
    [scrollToChapter, setInspecting],
  );

  function chooseColor(index: number) {
    if (index === selected) return;
    const m = motion.current;
    variantTween.current?.kill();
    setSelected(index);
    if (reduced) {
      m.variant = index;
      return;
    }
    // Wind up, swap the material mid-turn, finish on the next full revolution.
    // `spin` is never reset: the frame loop eases toward it, so a reset would
    // play a full turn backwards.
    const start = m.spin;
    const finish = (Math.ceil(start / (Math.PI * 2)) + 1) * Math.PI * 2;
    variantTween.current = gsap
      .timeline()
      .to(m, { spin: start + Math.PI * 0.3, duration: 0.32, ease: 'power2.in' })
      .call(() => {
        m.variant = index;
      })
      .to(m, { spin: finish, duration: 0.75, ease: 'power3.out' });
  }

  function toggleInspection() {
    const next = !inspection;
    if (next) goTo(INSPECTOR_CHAPTER);
    else {
      motion.current.dragX = 0;
      motion.current.dragY = 0;
    }
    setInspecting(next);
  }

  function applyZoom(value: number) {
    const next = clampZoom(value);
    motion.current.zoom = next;
    setZoom(next);
  }

  function applyPreset(preset: ViewPreset) {
    const m = motion.current;
    m.dragX = 0;
    if (preset === 'reset') {
      m.dragY = 0;
      applyZoom(1);
      return;
    }
    m.dragY = preset === 'top' ? Math.PI / 2 : preset === 'sole' ? -Math.PI / 2 : 0;
    setInspecting(true);
  }

  function rotate(dx: number, dy: number) {
    motion.current.dragX += dx;
    motion.current.dragY += dy;
  }

  function toggleSignature() {
    const next = !signature;
    setSignature(next);
    gsap.to(motion.current, {
      signature: next ? 1 : 0,
      duration: reduced ? 0 : 1.2,
      ease: 'power2.inOut',
    });
  }

  // Pointer: parallax everywhere, drag on the canvas; touch drags only while inspecting.
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || (event.target as HTMLElement).tagName !== 'CANVAS') return;
    if (event.pointerType === 'touch' && !inspection) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
    motion.current.dragging = true;
    cursor.current?.classList.add('is-dragging');
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const m = motion.current;
    m.pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    m.pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    if (cursor.current && event.pointerType === 'mouse') {
      cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    }
    if (!m.dragging) return;
    m.dragX += (event.clientX - drag.current.x) * 0.008;
    m.dragY += (event.clientY - drag.current.y) * 0.007;
    drag.current = { x: event.clientX, y: event.clientY };
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    motion.current.dragging = false;
    cursor.current?.classList.remove('is-dragging');
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function pointerLeave() {
    motion.current.pointerX = 0;
    motion.current.pointerY = 0;
  }

  // Keyboard control of the 3D view while inspecting.
  function viewerKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!inspection) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-QUARTER_TURN / 2, 0),
      ArrowRight: () => rotate(QUARTER_TURN / 2, 0),
      // Up orbits the view above the shoe, matching the TOP preset and a downward drag.
      ArrowUp: () => rotate(0, QUARTER_TURN / 2),
      ArrowDown: () => rotate(0, -QUARTER_TURN / 2),
      '+': () => applyZoom(zoom + ZOOM.step * 2),
      '=': () => applyZoom(zoom + ZOOM.step * 2),
      '-': () => applyZoom(zoom - ZOOM.step * 2),
      '0': () => applyPreset('reset'),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  const viewerLabel = `FORM / 01 in the ${variants[selected].name.toLowerCase()} colorway${
    inspection ? '. Arrow keys rotate, plus and minus zoom, 0 resets.' : '.'
  }`;

  return (
    <>
      <a className="skip-link" href="#study-notes">
        Skip to the text version
      </a>
      <Header chapter={active} onNavigate={goTo} />
      <main ref={root} className={reduced ? 'motion-reduced' : undefined}>
        <section ref={story} className="story" aria-label="Eight-chapter 3D footwear study">
          <section
            ref={stage}
            className={`stage${inspection ? ' is-inspecting' : ''}${ready ? ' is-ready' : ''}`}
          >
            <div className="studio-glow" aria-hidden="true" />
            <div className="stage-frame" aria-hidden="true" />
            <div className="orbital" aria-hidden="true" />
            <div className="topline" aria-hidden="true">
              <span>
                <i /> Independent footwear study
              </span>
              <span>Vol. 01 / Form in motion</span>
            </div>

            <div
              className={`canvas-shell${inspection ? ' touch-inspect' : ''}`}
              role="img"
              aria-label={viewerLabel}
              tabIndex={inspection ? 0 : -1}
              onKeyDown={viewerKey}
              onPointerDown={pointerDown}
              onPointerMove={pointerMove}
              onPointerUp={pointerUp}
              onPointerCancel={pointerUp}
              onPointerLeave={pointerLeave}
            >
              <Stage
                motion={motion}
                wireframe={wireframe}
                onReady={onReady}
                onFailure={onFailure}
              />
              {interactive && !reduced && (
                <div ref={cursor} className="cursor-label" aria-hidden="true">
                  <span>{inspection ? 'Rotate' : 'Drag'}</span>
                </div>
              )}
            </div>

            <Loader ready={ready} failure={failure} />

            <Scenes
              interactive={interactive}
              selected={selected}
              wireframe={wireframe}
              inspection={inspection}
              zoom={zoom}
              signature={signature}
              onNavigate={goTo}
              onColor={chooseColor}
              onWireframe={() => setWireframe((value) => !value)}
              onInspect={toggleInspection}
              onZoom={applyZoom}
              onPreset={applyPreset}
              onSignature={toggleSignature}
            />

            <ChapterRail active={active} onSelect={goTo} />

            <div className="stage-bottom">
              <div className="chapter-indicator" aria-hidden="true">
                <span className="chapter-number">{String(active + 1).padStart(2, '0')}</span>
                <span className="chapter-divider" />
                <span className="chapter-name">{chapters[active].title}</span>
              </div>
              <div className="interaction-controls">
                {inspection && (
                  <div className="rotate-controls" role="group" aria-label="Rotate the shoe">
                    <button aria-label="Rotate left" onClick={() => rotate(-QUARTER_TURN, 0)}>
                      <Icon direction="left" />
                    </button>
                    <button aria-label="Rotate up" onClick={() => rotate(0, QUARTER_TURN)}>
                      <Icon direction="up" />
                    </button>
                    <button aria-label="Rotate down" onClick={() => rotate(0, -QUARTER_TURN)}>
                      <Icon direction="down" />
                    </button>
                    <button aria-label="Rotate right" onClick={() => rotate(QUARTER_TURN, 0)}>
                      <Icon direction="right" />
                    </button>
                    <button
                      aria-label="Reset rotation"
                      onClick={() => rotate(-motion.current.dragX, -motion.current.dragY)}
                    >
                      <Icon name="reset" />
                    </button>
                  </div>
                )}
                <button
                  className="explore-button"
                  disabled={!interactive}
                  aria-pressed={inspection}
                  onClick={toggleInspection}
                >
                  {inspection ? 'Exit 360°' : 'Explore 360°'} <Icon name="swap" />
                </button>
              </div>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" />
            </div>
            {inspection && <p className="inspect-hint">Drag to rotate · Exit to scroll again</p>}
          </section>
        </section>

        <StudyNotes onChapter={goTo} onCredits={() => setCredits(true)} />
        <Footer
          reduced={reduced}
          onReducedChange={setReducedMotion}
          onCredits={() => setCredits(true)}
          onTop={() => goTo(0)}
        />
      </main>
      <CreditsDialog open={credits} onClose={() => setCredits(false)} />
    </>
  );
}
