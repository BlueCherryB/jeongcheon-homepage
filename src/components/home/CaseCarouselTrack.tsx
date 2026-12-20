"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import {
  CaseCarouselCard,
  CaseCarouselMoreCard,
  type CaseCarouselMoreCardContent,
} from "@/components/home/CaseCarouselCard";
import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";

type CaseCarouselTrackProps = {
  caseStudies: CaseStudyCardItem[];
  moreCard: CaseCarouselMoreCardContent;
  userPaused: boolean;
  onTogglePaused: () => void;
};

// Auto-scroll speed in px/s. One card passes in roughly 13-16 seconds.
const desktopSpeed = 30;
const mobileSpeed = 22;
const resumeDelayAfterHoverMs = 500;
const resumeDelayAfterSnapMs = 1000;
// Touch taps wobble a few pixels; only larger moves count as a drag.
const dragThresholdPx = 10;
// A mouse is steadier, so a smaller move already counts as a drag.
const mouseDragThresholdPx = 5;
// After a drag, ignore a click only if it arrives within this window.
const dragClickGuardMs = 350;
// A touch released within this time without dragging counts as a tap.
const tapMaxDurationMs = 700;
// A release counts as a flick above this speed (px/ms) ...
const flickVelocity = 0.35;
// ... or as a deliberate swipe past this share of one card.
const swipeDistanceRatio = 0.18;

/*
 * Slow, endless case carousel.
 * - Desktop: pauses while the mouse is over the cards or a card has keyboard
 *   focus, resumes 0.5s after the mouse leaves. Arrows move to the next or
 *   previous card, aligned to the left edge.
 * - Mouse (desktop) and touch: the cards follow a horizontal drag.
 * - Touch: pauses while a finger is on the cards.
 *   On release a flick or a short swipe snaps to the next card, otherwise back
 *   to the nearest one; rolling resumes 1s after the card settles.
 * - A pause button stops it for good; reduced-motion users get no auto-scroll.
 * Each loop holds the cases plus a closing "more cases" card. The first loop
 * is the real content (server-rendered for SEO); the second only makes the
 * loop seamless: hidden from assistive tech and keyboard focus, still clickable.
 */
export function CaseCarouselTrack({
  caseStudies,
  moreCard,
  userPaused,
  onTogglePaused,
}: CaseCarouselTrackProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const secondSetRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const pendingShiftRef = useRef(0);
  const snappingRef = useRef(false);
  const loopWidthRef = useRef(0);
  const stepRef = useRef(0);

  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const touchRef = useRef(false);
  const resumeAtRef = useRef(0);
  const offscreenRef = useRef(false);
  const documentHiddenRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const desktopRef = useRef(false);
  const userPausedRef = useRef(userPaused);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    dragging: boolean;
    samples: { x: number; t: number }[];
    startTime: number;
    link: HTMLAnchorElement | null;
    isMouse: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef(0);
  // Set when a tap already opened a card, to drop the browser's own click.
  const tapHandledUntilRef = useRef(0);

  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const ensureRunningRef = useRef<() => void>(() => {});
  const applyTransformRef = useRef<() => void>(() => {});

  const caseCount = caseStudies.length;
  const slotCount = caseCount + 1; // cases + closing card

  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    const secondSet = secondSetRef.current;

    if (!viewport || !firstSet || !secondSet) {
      return;
    }

    const applyTransform = () => {
      const loopWidth = loopWidthRef.current;

      if (loopWidth > 0) {
        while (offsetRef.current > 0) offsetRef.current -= loopWidth;
        while (offsetRef.current <= -loopWidth) offsetRef.current += loopWidth;
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      const step = stepRef.current;
      if (step > 0) {
        // Fractional slot at the left edge: 0..caseCount-1 are cases.
        const position = -offsetRef.current / step;
        const fill =
          caseCount > 1 ? Math.min(1, position / (caseCount - 1)) : 1;
        if (progressRef.current) {
          // The class sets the CSS `scale` property, so override that same property.
          progressRef.current.style.scale = `${Math.max(0, fill)} 1`;
        }

        const slot = Math.round(position) % slotCount;
        const index = Math.min(slot, caseCount - 1);
        if (index !== activeIndexRef.current) {
          activeIndexRef.current = index;
          setActiveIndex(index);
        }
      }
    };
    applyTransformRef.current = applyTransform;

    const tick = (now: number) => {
      frameRef.current = null;

      const last = lastTimeRef.current ?? now;
      const dt = Math.min(now - last, 50) / 1000;
      lastTimeRef.current = now;

      const paused =
        userPausedRef.current ||
        reducedMotionRef.current ||
        hoverRef.current ||
        focusRef.current ||
        touchRef.current ||
        snappingRef.current ||
        now < resumeAtRef.current;
      const targetSpeed = paused
        ? 0
        : desktopRef.current
          ? desktopSpeed
          : mobileSpeed;

      // Ease in and out of motion instead of starting or stopping abruptly.
      velocityRef.current +=
        (targetSpeed - velocityRef.current) * Math.min(1, dt * 5);
      if (targetSpeed === 0 && Math.abs(velocityRef.current) < 0.5) {
        velocityRef.current = 0;
      }
      let move = -velocityRef.current * dt;

      const pending = pendingShiftRef.current;
      if (Math.abs(pending) > 0.5) {
        const step = pending * Math.min(1, dt * 9);
        pendingShiftRef.current -= step;
        move += step;
      } else if (pending !== 0 || snappingRef.current) {
        move += pending;
        pendingShiftRef.current = 0;
        if (snappingRef.current) {
          snappingRef.current = false;
          resumeAtRef.current = now + resumeDelayAfterSnapMs;
        }
      }

      if (move !== 0) {
        offsetRef.current += move;
        applyTransform();
      }

      if (!offscreenRef.current && !documentHiddenRef.current) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        lastTimeRef.current = null;
      }
    };

    const ensureRunning = () => {
      if (
        frameRef.current === null &&
        !offscreenRef.current &&
        !documentHiddenRef.current
      ) {
        lastTimeRef.current = null;
        frameRef.current = requestAnimationFrame(tick);
      }
    };
    ensureRunningRef.current = ensureRunning;

    const measure = () => {
      loopWidthRef.current = secondSet.offsetLeft - firstSet.offsetLeft;
      const cards = firstSet.children;
      if (cards.length > 1) {
        stepRef.current =
          (cards[1] as HTMLElement).offsetLeft -
          (cards[0] as HTMLElement).offsetLeft;
      }
      applyTransform();
    };
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(firstSet);

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMedia = () => {
      desktopRef.current = desktopQuery.matches;
      reducedMotionRef.current = motionQuery.matches;
      setReducedMotion(motionQuery.matches);
    };
    syncMedia();
    desktopQuery.addEventListener("change", syncMedia);
    motionQuery.addEventListener("change", syncMedia);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      offscreenRef.current = !entry.isIntersecting;
      if (entry.isIntersecting) ensureRunning();
    });
    intersectionObserver.observe(viewport);

    const onVisibility = () => {
      documentHiddenRef.current = document.visibilityState === "hidden";
      if (!documentHiddenRef.current) ensureRunning();
    };
    document.addEventListener("visibilitychange", onVisibility);

    ensureRunning();

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      desktopQuery.removeEventListener("change", syncMedia);
      motionQuery.removeEventListener("change", syncMedia);
      document.removeEventListener("visibilitychange", onVisibility);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, [caseCount, slotCount]);

  // Smoothly move so that the given slot sits at the left edge.
  const snapToSlot = (slot: number) => {
    const step = stepRef.current;
    if (step <= 0) return;
    pendingShiftRef.current = -slot * step - offsetRef.current;
    snappingRef.current = true;
    // Drop any leftover rolling speed so the card lands exactly aligned.
    velocityRef.current = 0;
    ensureRunningRef.current();
  };

  const currentPosition = () =>
    stepRef.current > 0 ? -offsetRef.current / stepRef.current : 0;

  const shiftByCards = (direction: 1 | -1) => {
    if (stepRef.current <= 0) return;
    // Count a snap still in progress, so repeated clicks keep advancing.
    const position =
      currentPosition() - pendingShiftRef.current / stepRef.current;
    const target =
      direction > 0
        ? Math.floor(position + 0.02) + 1
        : Math.ceil(position - 0.02) - 1;
    snapToSlot(target);
  };

  // The pause choice lives in the parent so it survives category changes.
  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  const onPointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") hoverRef.current = true;
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") {
      hoverRef.current = false;
      resumeAtRef.current = performance.now() + resumeDelayAfterHoverMs;
    }
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const isMouse = event.pointerType === "mouse";
    // Mouse: left button only, so right-click menus and middle-click still work.
    if (isMouse && event.button !== 0) return;
    touchRef.current = true;
    velocityRef.current = 0;
    // A new touch is a fresh gesture: never carry over a drag's click guard.
    suppressClickUntilRef.current = 0;
    // A finger on the cards stops any snap in progress where it is.
    pendingShiftRef.current = 0;
    snappingRef.current = false;
    const link = (event.target as Element).closest("a");
    // Show the press right away, before the browser decides it is a click.
    if (link) link.dataset.pressed = "true";
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      dragging: false,
      samples: [{ x: event.clientX, t: event.timeStamp }],
      startTime: event.timeStamp,
      link,
      isMouse,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const threshold = drag.isMouse ? mouseDragThresholdPx : dragThresholdPx;
    if (!drag.dragging && Math.abs(event.clientX - drag.startX) > threshold) {
      drag.dragging = true;
      if (drag.link) delete drag.link.dataset.pressed;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
    }

    if (drag.dragging) {
      offsetRef.current += event.clientX - drag.lastX;
      applyTransformRef.current();
    }
    drag.lastX = event.clientX;
    drag.samples.push({ x: event.clientX, t: event.timeStamp });
    if (drag.samples.length > 8) drag.samples.shift();
  };

  const endTouch = (
    event: ReactPointerEvent<HTMLDivElement>,
    cancelled: boolean,
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    touchRef.current = false;
    if (drag.link) delete drag.link.dataset.pressed;
    delete event.currentTarget.dataset.dragging;

    if (!drag.dragging) {
      resumeAtRef.current = performance.now() + resumeDelayAfterSnapMs;

      // A quick tap on a card: open it now instead of waiting for the
      // browser's click, which some mobile browsers drop right after a swipe.
      // A mouse click arrives reliably on its own, so only touch needs this.
      if (
        !cancelled &&
        !drag.isMouse &&
        drag.link &&
        event.timeStamp - drag.startTime <= tapMaxDurationMs
      ) {
        tapHandledUntilRef.current = performance.now() + 800;
        drag.link.click();
      }
      return;
    }

    suppressClickUntilRef.current = performance.now() + dragClickGuardMs;

    // Finger speed over roughly the last 100ms (px/ms, negative = to the left).
    const recent = drag.samples.filter(
      (sample) => event.timeStamp - sample.t <= 100,
    );
    const first = recent[0] ?? drag.samples[0];
    const elapsed = event.timeStamp - first.t;
    const velocity = elapsed > 0 ? (drag.lastX - first.x) / elapsed : 0;
    const distance = drag.lastX - drag.startX;

    const position = currentPosition();
    let target = Math.round(position);
    const isFlick = Math.abs(velocity) > flickVelocity;
    const isSwipe = Math.abs(distance) > stepRef.current * swipeDistanceRatio;

    if (isFlick || isSwipe) {
      const towardNext = isFlick ? velocity < 0 : distance < 0;
      target = towardNext
        ? Math.floor(position) + 1
        : Math.ceil(position) - 1;
    }

    snapToSlot(target);
  };

  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    // Our own link.click() from a tap is untrusted: always let it through.
    if (!event.nativeEvent.isTrusted) return;

    const now = performance.now();
    if (
      now < suppressClickUntilRef.current ||
      now < tapHandledUntilRef.current
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
    suppressClickUntilRef.current = 0;
    tapHandledUntilRef.current = 0;
  };

  const onFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    focusRef.current = true;

    // Bring a keyboard-focused card fully into view.
    const viewport = viewportRef.current;
    const card = (event.target as HTMLElement).closest("a");
    if (viewport && card) {
      viewport.scrollLeft = 0;
      const viewportRect = viewport.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      if (cardRect.left < viewportRect.left + 24) {
        offsetRef.current += viewportRect.left + 24 - cardRect.left;
      } else if (cardRect.right > viewportRect.right - 24) {
        offsetRef.current -= cardRect.right - (viewportRect.right - 24);
      }
      applyTransformRef.current();
    }
  };

  const onBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      focusRef.current = false;
      resumeAtRef.current = performance.now() + resumeDelayAfterHoverMs;
    }
  };

  const controlClassName =
    "h-12 w-12 items-center justify-center rounded-full bg-[#0C1C36] text-white shadow-[0_8px_20px_rgba(12,28,54,0.18)] transition-colors hover:bg-[#081428] hover:text-[#C8A96A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]";

  const renderSet = (isLoopCopy: boolean) => (
    <>
      {caseStudies.map((caseStudy) => (
        <CaseCarouselCard
          key={isLoopCopy ? `${caseStudy.slug}-loop` : caseStudy.slug}
          caseStudy={caseStudy}
          isLoopCopy={isLoopCopy}
        />
      ))}
      <CaseCarouselMoreCard {...moreCard} isLoopCopy={isLoopCopy} />
    </>
  );

  return (
    <div>
      <div
        ref={viewportRef}
        className="touch-pan-y overflow-hidden lg:cursor-grab lg:[&_a]:cursor-grab lg:data-[dragging=true]:cursor-grabbing lg:data-[dragging=true]:[&_a]:cursor-grabbing"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endTouch(event, false)}
        onPointerCancel={(event) => endTouch(event, true)}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <div
          ref={trackRef}
          className="flex w-max gap-4 px-6 py-6 will-change-transform lg:gap-6"
        >
          <div ref={firstSetRef} className="flex gap-4 lg:gap-6">
            {renderSet(false)}
          </div>
          <div
            ref={secondSetRef}
            aria-hidden="true"
            className="flex gap-4 lg:gap-6"
          >
            {renderSet(true)}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 flex w-full max-w-6xl items-center justify-between gap-6 px-6">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <p
            className="shrink-0 font-semibold tabular-nums tracking-wide text-[#0C1C36]"
            aria-label={`${caseCount}개 중 ${activeIndex + 1}번째 사례`}
          >
            <span className="text-lg">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>
            <span className="mx-1.5 text-sm text-zinc-400">/</span>
            <span className="text-sm text-zinc-500">
              {String(caseCount).padStart(2, "0")}
            </span>
          </p>
          <span
            aria-hidden="true"
            className="relative block h-[3px] w-full max-w-60 overflow-hidden rounded-full bg-[#DDE3EB] sm:max-w-80"
          >
            <span
              ref={progressRef}
              className="absolute inset-0 origin-left scale-x-0 bg-[#C8A96A]"
            />
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {reducedMotion ? null : (
            <button
              type="button"
              className={`${controlClassName} inline-flex`}
              onClick={onTogglePaused}
              aria-pressed={userPaused}
              aria-label={userPaused ? "자동 넘김 다시 시작" : "자동 넘김 멈춤"}
            >
              {userPaused ? (
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                  <path d="M6.5 4.8v10.4L15 10 6.5 4.8Z" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                  <rect x="5.5" y="4.5" width="3" height="11" rx="0.6" />
                  <rect x="11.5" y="4.5" width="3" height="11" rx="0.6" />
                </svg>
              )}
            </button>
          )}
          <button
            type="button"
            className={`${controlClassName} hidden lg:inline-flex`}
            onClick={() => shiftByCards(-1)}
            aria-label="이전 사례"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12.5 4.5 7 10l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={`${controlClassName} hidden lg:inline-flex`}
            onClick={() => shiftByCards(1)}
            aria-label="다음 사례"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M7.5 4.5 13 10l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
