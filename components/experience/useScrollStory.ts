import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapterAt, LAST_CHAPTER, SCROLL_DURATION, type MotionState } from '@/lib/motion';

type Options = {
  /** Scope for selectors; contains the story and the footer. */
  root: RefObject<HTMLElement | null>;
  story: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLElement | null>;
  motion: RefObject<MotionState>;
  reduced: boolean;
  onChapter: (index: number) => void;
};

/**
 * Pins the stage and scrubs one timeline through the eight chapters. Each
 * chapter has an entrance, a hold and an exit, all reversible with scrolling.
 */
export function useScrollStory({ root, story, stage, motion, reduced, onChapter }: Options) {
  const trigger = useRef<ScrollTrigger | null>(null);
  const savedScroll = useRef<number | null>(null);
  const chapterCallback = useRef(onChapter);

  useLayoutEffect(() => {
    chapterCallback.current = onChapter;
  }, [onChapter]);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const state = motion.current;
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.scene');
      gsap.set(panels, { autoAlpha: 0 });
      gsap.set(panels[0], { autoAlpha: 1 });

      let chapter = -1;
      const timeline = gsap.timeline({
        onUpdate: () => {
          const next = chapterAt(state.progress);
          if (next !== chapter) {
            chapter = next;
            chapterCallback.current(next);
          }
        },
        scrollTrigger: {
          trigger: story.current,
          pin: stage.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * (window.innerWidth < 700 ? 6.8 : 7.6)}`,
          scrub: reduced ? true : 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set('.progress-fill', { scaleX: self.progress }),
        },
      });
      trigger.current = timeline.scrollTrigger ?? null;

      timeline.to(state, { progress: LAST_CHAPTER, duration: LAST_CHAPTER, ease: 'none' }, 0);
      timeline.to({}, { duration: SCROLL_DURATION - LAST_CHAPTER }, LAST_CHAPTER);
      if (!reduced) {
        timeline.to(
          '.orbital',
          { rotation: 40, scaleY: 0.85, duration: LAST_CHAPTER, ease: 'none' },
          0,
        );
        timeline.to('.studio-glow', { xPercent: -10, duration: LAST_CHAPTER, ease: 'none' }, 0);
      }

      panels.forEach((panel, i) => {
        const words = panel.querySelectorAll('.kinetic');
        const details = panel.querySelectorAll('.scene-detail');
        const letters = panel.querySelectorAll('.letter');
        const leaders = panel.querySelectorAll('.leader');

        if (i > 0) {
          timeline.set(panel, { autoAlpha: 1 }, i - 0.48);
          if (!reduced) {
            if (letters.length)
              timeline.fromTo(
                letters,
                { yPercent: 100, rotationX: -70 },
                { yPercent: 0, rotationX: 0, duration: 0.6, stagger: 0.025, ease: 'expo.out' },
                i - 0.4,
              );
            timeline.fromTo(
              words,
              {
                yPercent: 120,
                rotation: i === 2 ? -4 : 5,
                scale: i === 5 ? 1.16 : 1,
                opacity: 0.1,
              },
              {
                yPercent: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
                duration: 0.58,
                stagger: 0.055,
                ease: 'expo.out',
              },
              i - 0.46,
            );
            timeline.fromTo(
              details,
              { x: i === 3 ? 60 : -30, opacity: 0, filter: 'blur(6px)' },
              {
                x: 0,
                opacity: 1,
                filter: 'blur(0px)',
                duration: 0.38,
                stagger: 0.04,
                ease: 'power3.out',
              },
              i - 0.25,
            );
            if (leaders.length)
              timeline.fromTo(
                leaders,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.5, stagger: 0.1 },
                i - 0.2,
              );
          }
        }

        if (i < LAST_CHAPTER) {
          if (!reduced) {
            timeline.to(
              words,
              {
                xPercent: i === 1 ? -40 : i === 3 ? 25 : -12,
                yPercent: i === 2 ? -70 : -35,
                rotation: i === 0 ? -8 : 3,
                scale: i === 3 ? 0.85 : 1.05,
                opacity: 0,
                duration: 0.45,
                stagger: 0.035,
                ease: 'power2.in',
              },
              i + 0.3,
            );
            timeline.to(details, { x: i === 3 ? -80 : 25, opacity: 0, duration: 0.3 }, i + 0.32);
            if (leaders.length) timeline.to(leaders, { scaleX: 0, duration: 0.25 }, i + 0.32);
          }
          timeline.set(panel, { autoAlpha: 0 }, i + 0.84);
        }
      });

      if (!reduced)
        gsap.fromTo(
          '.footer-heading h2',
          { xPercent: -8, yPercent: 25, skewX: -3 },
          {
            xPercent: 0,
            yPercent: 0,
            skewX: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.footer', start: 'top 90%', end: 'top 40%', scrub: true },
          },
        );
    }, root);

    // Rebuilding (for a motion preference change) keeps the visitor's place.
    const restoreTo = savedScroll.current;
    savedScroll.current = null;
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (restoreTo !== null) {
        window.scrollTo({ top: restoreTo, behavior: 'instant' });
        ScrollTrigger.update();
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      savedScroll.current = window.scrollY;
      trigger.current = null;
      ctx.revert();
    };
  }, [root, story, stage, motion, reduced]);

  /** Scrolls to the start of a chapter's hold. */
  const scrollToChapter = useCallback(
    (index: number) => {
      const t = trigger.current;
      if (!t) return;
      const top = t.start + (t.end - t.start) * (index / SCROLL_DURATION);
      window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    },
    [reduced],
  );

  return scrollToChapter;
}
