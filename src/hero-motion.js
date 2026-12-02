import { useEffect, useRef } from 'react';

const tileSpeed = index => 0.85 + (index % 5) * 0.08;
const exitPadding = 26;

export function useHeroMotion(collageRef, workRef, paused) {
  const setMotionPaused = useRef(null);

  useEffect(() => {
    const collage = collageRef.current;
    const hero = collage.parentElement;
    const work = workRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const tiles = Array.from(collage.querySelectorAll('[data-hero-tile]'), (element, index) => ({
      element,
      speed: tileSpeed(index),
      animation: null,
    }));
    let inViewport = false;
    let playing = false;
    let userPaused = false;
    let playbackRate = 1;
    let scrollTimer;

    function setPlaybackRate(rate) {
      if (rate === playbackRate) return;
      playbackRate = rate;
      for (const tile of tiles) tile.animation?.updatePlaybackRate(rate);
    }

    function sync() {
      const shouldPlay = inViewport && !document.hidden && !userPaused && !reducedMotion.matches
        && work.getBoundingClientRect().top > hero.getBoundingClientRect().top;
      if (shouldPlay === playing) return;
      playing = shouldPlay;
      for (const { animation } of tiles) {
        if (playing) animation?.play();
        else animation?.pause();
      }
      if (!playing) setPlaybackRate(1);
    }

    function measure() {
      if (reducedMotion.matches) return;
      const { width, height } = collage.getBoundingClientRect();
      if (!height) return;
      const secondsAcross = width <= 700 ? 4.8 : 3.35;

      for (const tile of tiles) {
        const { element } = tile;
        if (!element.offsetWidth) {
          tile.animation?.cancel();
          tile.animation = null;
          continue;
        }

        const top = element.offsetTop;
        const entryPadding = element.offsetHeight + 38;
        const distance = height + entryPadding + exitPadding;
        const duration = (distance * secondsAcross * 1000) / (height * tile.speed);
        const initialProgress = (top + entryPadding) / distance;
        const progress = tile.animation?.effect.getComputedTiming().progress ?? initialProgress;
        const keyframes = [
          { transform: `translate3d(0, ${-entryPadding - top}px, 0) scale(.84)` },
          { transform: `translate3d(0, ${height + exitPadding - top}px, 0) scale(1.1)` },
        ];
        if (tile.animation) {
          tile.animation.effect.setKeyframes(keyframes);
          tile.animation.effect.updateTiming({ duration });
        } else {
          tile.animation = element.animate(keyframes, { duration, iterations: Infinity });
          tile.animation.updatePlaybackRate(playbackRate);
          if (!playing) tile.animation.pause();
        }
        tile.animation.currentTime = progress * duration;
      }
    }

    function onMotionPreferenceChange() {
      if (reducedMotion.matches) {
        onPointerLeave();
        for (const tile of tiles) {
          tile.animation?.cancel();
          tile.animation = null;
        }
      } else {
        measure();
      }
      sync();
    }

    function onScroll() {
      sync();
      if (!playing) return;
      setPlaybackRate(1.4);
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => setPlaybackRate(1), 240);
    }

    function onPointerMove(event) {
      if (!playing || !finePointer.matches) return;
      const { left, width } = collage.getBoundingClientRect();
      collage.style.setProperty('--hero-sway', `${((event.clientX - left) / width - 0.5) * 30}px`);
    }

    function onPointerLeave() {
      if (!userPaused || reducedMotion.matches) collage.style.removeProperty('--hero-sway');
    }

    setMotionPaused.current = value => {
      userPaused = value;
      sync();
    };

    const heroObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      sync();
    });
    const resizeObserver = new ResizeObserver(measure);
    measure();
    heroObserver.observe(hero);
    resizeObserver.observe(collage);
    for (const { element } of tiles) resizeObserver.observe(element);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave);

    return () => {
      setMotionPaused.current = null;
      clearTimeout(scrollTimer);
      for (const { animation } of tiles) animation?.cancel();
      collage.style.removeProperty('--hero-sway');
      heroObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      window.removeEventListener('scroll', onScroll);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [collageRef, workRef]);

  useEffect(() => setMotionPaused.current?.(paused), [paused]);
}
