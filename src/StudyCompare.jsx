import { useEffect, useId, useRef, useState } from 'react';

const restingSplit = 50;
const previewDuration = 2000;

function ease(value) {
  const progress = Math.max(0, Math.min(1, value));
  return progress * progress * (3 - 2 * progress);
}

export function StudyCompare({ before, after, title, description }) {
  const [divider, setDivider] = useState({ value: restingSplit, direction: 0 });
  const hintId = useId();
  const stage = useRef(null);
  const previewUsed = useRef(false);
  const frame = useRef(0);

  function takeControl() {
    previewUsed.current = true;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    let ready = false;
    let visible = false;
    let disposed = false;
    let startedAt;

    function animate(time) {
      startedAt ??= time;
      const elapsed = time - startedAt;
      const reveal = ease((elapsed - 260) / 1150);
      const settle = ease((elapsed - 1550) / 450);
      const value = Math.round(94 - 82 * reveal + 38 * settle);
      setDivider(previous => previous.value === value ? previous : { value, direction: 0 });
      frame.current = elapsed < previewDuration ? requestAnimationFrame(animate) : 0;
    }

    function sync() {
      if (disposed) return;
      if (!visible || document.hidden || motion.matches) {
        if (frame.current) {
          cancelAnimationFrame(frame.current);
          frame.current = 0;
          setDivider({ value: restingSplit, direction: 0 });
        }
        return;
      }
      if (!ready || previewUsed.current) return;
      previewUsed.current = true;
      frame.current = requestAnimationFrame(animate);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.65;
      sync();
    }, { threshold: 0.65 });
    observer.observe(stage.current);
    Promise.all([...stage.current.querySelectorAll('img')].map(image => image.decode())).then(() => {
      ready = true;
      sync();
    }).catch(() => {
      // Keep the slider available if a screenshot is slow or unavailable.
    });
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  function moveDivider(event) {
    takeControl();
    const value = event.currentTarget.valueAsNumber;
    setDivider(previous => ({ value, direction: Math.sign(value - previous.value) }));
  }

  return <figure className="study-compare" id="before-after">
    <div className="study-compare-stage" ref={stage} data-before={divider.value >= 18} data-after={divider.value <= 82} style={{
      '--split': divider.value + '%',
      '--drag-bend': divider.direction * 7 + 'px',
      aspectRatio: after.width + ' / ' + Math.max(before.height * after.width / before.width, after.height),
    }}>
      <img src={before.src} alt={before.caption} width={before.width} height={before.height} />
      <div className="study-compare-after">
        <img src={after.src} alt={after.caption} width={after.width} height={after.height} />
      </div>
      <span className="study-compare-label study-compare-before-label" aria-hidden="true">Before</span>
      <span className="study-compare-label study-compare-after-label" aria-hidden="true">After</span>
      <span className="study-compare-divider" aria-hidden="true" />
      <span className="study-compare-grip" aria-hidden="true"><span>‹</span><span>›</span></span>
      <input type="range" min="0" max="100" step="1" value={divider.value} onChange={moveDivider}
        onPointerDown={takeControl} onFocus={takeControl}
        aria-label={title + ' comparison'} aria-describedby={hintId}
        aria-valuetext={divider.value + '% before, ' + (100 - divider.value) + '% after'} />
    </div>
    <figcaption>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="study-compare-actions">
        <p id={hintId}>Drag to compare or use the arrow keys.</p>
        <div role="group" aria-label="Full-size comparison images">
          <a href={before.src} target="_blank" rel="noreferrer" aria-label="Open full-size before image">Before <span aria-hidden="true">↗</span></a>
          <a href={after.src} target="_blank" rel="noreferrer" aria-label="Open full-size after image">After <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </figcaption>
  </figure>;
}
