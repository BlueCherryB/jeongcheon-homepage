"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { CaseCarouselCard } from "@/components/home/CaseCarouselCard";
import type { CaseStudyCardItem } from "@/components/home/CaseStudyCard";

type CaseCarouselProps = {
  caseStudies: CaseStudyCardItem[];
  // Rendered at the right of the control row (e.g. "전체 사례 보기").
  trailing?: ReactNode;
};

// Auto-scroll speed in px/s. One card passes in roughly 13-16 seconds.
const desktopSpeed = 30;
const mobileSpeed = 22;
const resumeDelayAfterHoverMs = 500;
const resumeDelayAfterTouchMs = 2000;
const dragThresholdPx = 6;

/*
 * Slow, endless case carousel.
 * - Desktop: pauses while the mouse is over the cards or a card has keyboard
 *   focus, resumes 0.5s after the mouse leaves. Arrows move one card.
 * - Touch: pauses while a finger is on the cards; the cards follow a horizontal
 *   drag; resumes 2s after the finger is lifted. Vertical page scroll is untouched.
 * - A pause button stops it for good; reduced-motion users get no auto-scroll.
 * The first set of cards is the real content (server-rendered for SEO); the
 * second set only makes the loop seamless: hidden from assistive tech and
 * keyboard focus, but still clickable.
 */
export function CaseCarousel({ caseStudies, trailing }: CaseCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const secondSetRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const pendingShiftRef = useRef(0);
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
  const userPausedRef = useRef(false);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    dragging: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const ensureRunningRef = useRef<() => void>(() => {});

  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const applyTransform = useCallback(() => {
    const loopWidth = loopWidthRef.current;

    if (loopWidth > 0) {
      while (offsetRef.current > 0) offsetRef.current -= loopWidth;
      while (offsetRef.current <= -loopWidth) offsetRef.current += loopWidth;
    }

    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    const secondSet = secondSetRef.current;

    if (!viewport || !firstSet || !secondSet) {
      return;
    }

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
        const step = pending * Math.min(1, dt * 8);
        pendingShiftRef.current -= step;
        move += step;
      } else {
        move += pending;
        pendingShiftRef.current = 0;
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
  }, [applyTransform]);

  const shiftByCards = (direction: 1 | -1) => {
    pendingShiftRef.current += -direction * stepRef.current;
    ensureRunningRef.current();
  };

  const togglePaused = () => {
    userPausedRef.current = !userPausedRef.current;
    setUserPaused(userPausedRef.current);
  };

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
    if (event.pointerType === "mouse") return;
    touchRef.current = true;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      dragging: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (
      !drag.dragging &&
      Math.abs(event.clientX - drag.startX) > dragThresholdPx
    ) {
      drag.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    if (drag.dragging) {
      offsetRef.current += event.clientX - drag.lastX;
      applyTransform();
    }
    drag.lastX = event.clientX;
  };

  const endTouch = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.dragging) suppressClickRef.current = true;
    dragRef.current = null;
    touchRef.current = false;
    resumeAtRef.current = performance.now() + resumeDelayAfterTouchMs;
  };

  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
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
      applyTransform();
    }
  };

  const onBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      focusRef.current = false;
      resumeAtRef.current = performance.now() + resumeDelayAfterHoverMs;
    }
  };

  const controlClassName =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D3D9E2] bg-white text-[#0C1C36] transition-colors hover:border-[#C8A96A] hover:text-[#8C6A2C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A96A]";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="수행 사례">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={controlClassName}
            onClick={() => shiftByCards(-1)}
            aria-label="이전 사례"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12.5 4.5 7 10l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={controlClassName}
            onClick={() => shiftByCards(1)}
            aria-label="다음 사례"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M7.5 4.5 13 10l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {reducedMotion ? null : (
            <button
              type="button"
              className={controlClassName}
              onClick={togglePaused}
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
        </div>
        {trailing}
      </div>

      <div
        ref={viewportRef}
        className="mt-8 touch-pan-y overflow-hidden"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endTouch}
        onPointerCancel={endTouch}
        onClickCapture={onClickCapture}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <div
          ref={trackRef}
          className="flex w-max gap-4 px-6 py-6 will-change-transform lg:gap-6"
        >
          <div ref={firstSetRef} className="flex gap-4 lg:gap-6">
            {caseStudies.map((caseStudy) => (
              <CaseCarouselCard key={caseStudy.slug} caseStudy={caseStudy} />
            ))}
          </div>
          <div
            ref={secondSetRef}
            aria-hidden="true"
            className="flex gap-4 lg:gap-6"
          >
            {caseStudies.map((caseStudy) => (
              <CaseCarouselCard
                key={`${caseStudy.slug}-loop`}
                caseStudy={caseStudy}
                isLoopCopy
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
