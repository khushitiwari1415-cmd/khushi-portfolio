import { LetterFooter } from './LetterFooter.jsx';
import { DesignNotes } from './DesignNotes.jsx';
import { work } from './work.js';
import { caseStudies } from './case-studies.js';
import { useEffect, useRef, useState } from 'react';
import { useHeroMotion } from './hero-motion.js';
import { HeroCollage } from './HeroCollage.jsx';
import workspace from './assets/workspace-background.png';
import intent from './assets/intent-background.png';
import './portfolio.css';

const scenes = [workspace, intent];
const projects = [
  ...work,
  { id: 'pinnasys', href: '/case-3', index: '03', title: 'Beyond the Hype', summary: caseStudies.pinnasys.intro },
];

const caseHighlights = {
  organisation: {
    subtitle: 'A shared workspace for WebToNative teams',
    outcomes: [
      'Clear ownership for every app',
      'Explicit roles and permissions for team members',
      'Invitations scoped to the apps a teammate needs',
    ],
  },
  intent: {
    subtitle: 'A safer way to delete apps in WebToNative',
    outcomes: [
      'Fewer accidental deletions reported in the case study',
      'A dedicated Danger Zone for high-risk actions',
      'A confirmation that identifies the app and explains what will be lost',
    ],
  },
  pinnasys: {
    subtitle: 'A website redesign for Pinnasys',
    label: 'Design changes',
    outcomes: [
      'Five service categories arranged in two rows',
      'A dedicated section for five governance topics',
      'An enquiry form directly on the page',
    ],
  },
};

function Hero({ workRef }) {
  const collage = useRef(null);
  const [paused, setPaused] = useState(false);
  useHeroMotion(collage, workRef, paused);

  return <section className="intro-stage" aria-labelledby="intro-title">
    <div className="intro-sticky">
      <div className="intro-layout">
        <HeroCollage ref={collage} />
        <div className="intro-copy">
          <p className="intro-kicker">Khushi Tiwari <span>· Product Designer</span></p>
          <h1 id="intro-title"><span>I make <span className="intro-subject">complex tools</span></span><span>easier to use.</span></h1>
          <div className="intro-summary">
            <p>I design clearer ways for people to work together and make decisions in complex products.</p>
            <a className="folio-button" href="#work">Explore selected work</a>
          </div>
        </div>
        <button className="hero-motion-toggle" type="button" onClick={() => setPaused(value => !value)}>
          {paused ? 'Play motion' : 'Pause motion'}
        </button>
      </div>
    </div>
  </section>;
}

function PinnedWork() {
  const section = useRef(null);
  const stage = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const { top, height } = section.current.getBoundingClientRect();
      const travel = Math.max(1, height - stage.current.offsetHeight);
      const progress = Math.max(0, Math.min(1, (parseFloat(getComputedStyle(stage.current).top) - top) / travel));
      stage.current.style.setProperty('--progress', progress.toFixed(4));
      setActive(progress >= .5 ? 1 : 0);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  function goTo(index) {
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - parseFloat(getComputedStyle(stage.current).top) + index * (section.current.offsetHeight - stage.current.offsetHeight) });
  }

  return <div className="folio-scroll" ref={section}>
    <div className="folio-stage" ref={stage} data-active={active}>
      <div className="folio-scenes" aria-hidden="true">
        {scenes.map((image, index) => <div key={image} className={active === index ? 'is-active' : ''}>
          <img src={image} alt="" />
        </div>)}
      </div>
      <div className="folio-stage-inner">
        <div className="folio-deck">
          {work.map((project, index) => <article key={project.id} className="folio-glass" data-offset={index - active} inert={index !== active}>
            <div className="folio-glass-copy">
              <h3>{project.title}</h3>
              <p>{caseStudies[project.id].intro}</p>
              <a className="folio-button" href={project.href}>Read case study <span aria-hidden="true">↗</span></a>
            </div>
            <ul className="folio-tiles">
              {[...project.topics, index === 0 ? 'Workspace design' : 'Confirmation design'].map(topic => <li key={topic}>{topic}</li>)}
            </ul>
          </article>)}
        </div>
        <div className="folio-scene-controls">
          <a className="folio-outline" href="#case-studies">All case studies</a>
          <div className="folio-scene-status">
            <div className="folio-scene-reel" aria-hidden="true">
              {work.map(project => <span key={project.id}>{project.title}</span>)}
            </div>
            <span className="folio-scene-count" aria-hidden="true">{active + 1} / {work.length}</span>
            <span className="sr-only" aria-live="polite">{work[active].title}, project {active + 1} of {work.length}</span>
          </div>
          <button className="folio-arrow" type="button" disabled={active === 0} onClick={() => goTo(0)} aria-label="Previous project scene">↑</button>
          <button className="folio-arrow" type="button" disabled={active === 1} onClick={() => goTo(1)} aria-label="Next project scene">↓</button>
        </div>
      </div>
    </div>
  </div>;
}

function SelectedWork({ sectionRef }) {
  return <section id="work" className="folio-work" ref={sectionRef} aria-labelledby="selected-work-title" tabIndex={-1}>
    <div className="folio-work-heading">
      <h2 id="selected-work-title">Selected work</h2>
      <p>Two projects on team access and safer app deletion. Scroll to explore each one.</p>
    </div>
    <PinnedWork />
  </section>;
}

function CaseStudies() {
  const [active, setActive] = useState(0);
  const project = projects[active];
  const { subtitle, outcomes, label = 'Outcomes' } = caseHighlights[project.id];
  const thumbnail = caseStudies[project.id].banner;
  const cover = project.screens?.[project.start];
  const detail = project.screens?.[2];
  const move = direction => setActive(index => (index + direction + projects.length) % projects.length);
  return <section className="folio-cases" id="case-studies" aria-labelledby="folio-cases-title">
    <div className="folio-cases-heading">
      <p className="folio-label">From problem to product</p>
      <h2 id="folio-cases-title">Case studies.</h2>
    </div>
    <div className="folio-case-grid">
      <article className="folio-case-copy">
        <h3>{project.title}</h3>
        <p className="folio-case-subtitle">{subtitle}</p>
        <p className="folio-case-summary">{project.summary}</p>
        <div className="folio-case-outcomes">
          <h4><span aria-hidden="true">☆</span> {label}</h4>
          <ul>{outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        </div>
        <div className="folio-case-actions">
          <a className="folio-button" href={project.href}>Read full case study <span aria-hidden="true">↗</span></a>
          <div className="folio-pagination" role="group" aria-label="Choose case study">
            {projects.map((item, index) => <button type="button" className="folio-arrow" key={item.id} aria-label={item.title} aria-pressed={active === index} onClick={() => setActive(index)}>{item.index}</button>)}
          </div>
        </div>
      </article>
      <a className={thumbnail ? 'folio-screens folio-screens-cover' : 'folio-screens'} href={project.href} aria-label={`Read ${project.title} case study`}>
        {thumbnail ? (
          <img src={thumbnail.src} alt={thumbnail.caption} width={thumbnail.width} height={thumbnail.height} loading="lazy" />
        ) : <>
          <img src={cover.src} alt={cover.caption} width={cover.width} height={cover.height} loading="lazy" />
          <img src={detail.src} alt={detail.caption} width={detail.width} height={detail.height} loading="lazy" />
        </>}
      </a>
    </div>
    <div className="folio-carousel-controls">
      <button type="button" className="folio-arrow" onClick={() => move(-1)} aria-label="Previous case study">←</button>
      <button type="button" className="folio-arrow" onClick={() => move(1)} aria-label="Next case study">→</button>
      <span className="sr-only" aria-live="polite">{project.title}, case study {active + 1} of {projects.length}</span>
    </div>
  </section>;
}

export function App() {
  const selectedWork = useRef(null);

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="folio-nav">
      <a className="folio-brand" href="/" aria-label="Khushi Tiwari home">Khushi Tiwari</a>
      <nav aria-label="Main navigation">
        <a href="#work">Work</a><a href="/about">About</a><a href="/resume">Resume</a>
        <a className="folio-contact" href="/contact">Contact <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
    <main id="main" className="folio-home">
      <Hero workRef={selectedWork} />
      <SelectedWork sectionRef={selectedWork} />
      <CaseStudies />
      <DesignNotes />
    </main>
    <LetterFooter />
  </>;
}
