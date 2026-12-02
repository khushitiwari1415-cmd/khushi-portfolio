import { useEffect, useRef, useState } from 'react';
import { caseStudies } from './case-studies.js';
import { LetterFooter } from './LetterFooter.jsx';
import { SiteHeader } from './SiteHeader.jsx';
import { StudyCompare } from './StudyCompare.jsx';
import './case-study.css';

const themeKey = 'portfolio.caseStudyTheme';

function readTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Reading modes still work when storage is unavailable.
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function StudyFigure({ image }) {
  return <figure className="study-figure">
    <a href={image.src} target="_blank" rel="noreferrer" aria-label={'Open full-size image: ' + image.caption}>
      <img src={image.src} alt={image.caption} width={image.width} height={image.height} loading="lazy" />
    </a>
    <figcaption>{image.caption}</figcaption>
  </figure>;
}

function StudySection({ section }) {
  const images = section.images?.map(image => <StudyFigure key={image.src} image={image} />);

  return <section className="study-section" id={section.id} aria-labelledby={section.id + '-title'}>
    <h2 id={section.id + '-title'}>{section.title}</h2>
    {section.heading && <h3>{section.heading}</h3>}
    {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    {section.items && <ul className="study-list">{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
    {section.audit && <div className="study-audit">
      {section.audit.map(([task, before, after, rationale]) => <div className="study-audit-row" key={task}>
        <h3>{task}</h3>
        <dl>
          <div><dt>Before</dt><dd>{before}</dd></div>
          <div><dt>After</dt><dd>{after}</dd></div>
          <div><dt>Why it matters</dt><dd>{rationale}</dd></div>
        </dl>
      </div>)}
    </div>}
    {section.metrics && <dl className="study-metrics">
      {section.metrics.map(([value, label, explanation]) => <div key={label}>
        <dt>{label}</dt>
        <dd><strong>{value}</strong><span>{explanation}</span></dd>
      </div>)}
    </dl>}
    {section.groups && <div className="study-groups">
      {section.groups.map(([name, items]) => <div key={name}>
        <h3>{name}</h3>
        <ul className="study-list">{items.map(item => <li key={item}>{item}</li>)}</ul>
      </div>)}
    </div>}
    {section.quote && <aside className="study-note" aria-label="Design note">
      <span>Design note</span>
      <blockquote>{section.quote}</blockquote>
    </aside>}
    {section.compare
      ? <a className="study-compare-link" href="#before-after">Revisit the before and after <span aria-hidden="true">↑</span></a>
      : section.gallery ? <div className="study-gallery" data-gallery={section.gallery}>{images}</div> : images}
    {section.note && <aside className="study-note study-note-detail">
      <h3>{section.note[0]}</h3>
      <p>{section.note[1]}</p>
    </aside>}
    {section.evidence && <p className="study-evidence">{section.evidence}</p>}
  </section>;
}

function ContentsLinks({ sections, active, onNavigate }) {
  return <ul>{sections.map(section => <li key={section.id}>
    <a href={'#' + section.id} aria-current={active === section.id ? 'location' : undefined}
      onClick={onNavigate}>{section.navTitle ?? section.title}</a>
  </li>)}</ul>;
}

export function CaseStudy({ slug }) {
  const study = caseStudies[slug];
  const banner = study.banner ?? study.cover;
  const comparison = study.sections.find(section => section.id === study.compareSection);
  const related = Object.entries(caseStudies).filter(([id]) => id !== slug);
  const [active, setActive] = useState(study.sections[0].id);
  const [theme, setTheme] = useState(readTheme);
  const article = useRef(null);
  const progress = useRef(null);

  function chooseTheme(value) {
    setTheme(value);
    try {
      localStorage.setItem(themeKey, value);
    } catch {
      // The current page can still use the selected theme.
    }
  }

  useEffect(() => {
    document.title = study.name + ' — Khushi Tiwari';
    const sections = study.sections.map(({ id }) => document.getElementById(id));
    let frame;
    const sync = () => {
      frame = undefined;
      const readingLine = Math.min(160, window.innerHeight * .22);
      const current = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
      setActive(current?.id ?? sections[0].id);
      const { top, height } = article.current.getBoundingClientRect();
      const range = Math.max(1, height - window.innerHeight + readingLine);
      const ratio = Math.min(1, Math.max(0, (readingLine - top) / range));
      progress.current.style.setProperty('--reading-progress', ratio);
    };
    const schedule = () => {
      if (frame === undefined) frame = requestAnimationFrame(sync);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [study]);

  return <>
    <div className="study-page" data-theme={theme}>
      <a className="skip" href="#study-main">Skip to case study</a>
      <SiteHeader />
      <main className="study" id="study-main">
        <div className="study-toolbar">
          <a href="/#case-studies"><span aria-hidden="true">←</span> Case studies</a>
          <div className="study-theme" role="group" aria-label="Reading theme">
            <button type="button" aria-pressed={theme === 'light'} onClick={() => chooseTheme('light')}>Light</button>
            <button type="button" aria-pressed={theme === 'dark'} onClick={() => chooseTheme('dark')}>Dark</button>
          </div>
        </div>
        <section className="study-hero" aria-labelledby="study-title">
          <div className="study-hero-copy">
            <span className="study-kicker">{study.category}</span>
            <h1 id="study-title">{study.displayTitle ?? study.title}</h1>
            {study.subtitle && <p className="study-subtitle">{study.subtitle}</p>}
            <div className="study-intro">
              <p>{study.intro}</p>
              <a href={comparison ? '#before-after' : '#' + study.sections[0].id}>
                {comparison ? 'See before and after' : 'Read the case study'} <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <figure className="study-cover" data-cover={slug}>
            <a href={banner.src} target="_blank" rel="noreferrer" aria-label={'Open full-size image: ' + banner.caption}>
              <img src={banner.src} alt={banner.caption} width={banner.width} height={banner.height} fetchPriority="high" />
            </a>
          </figure>
          <dl className="study-facts">{Object.entries(study.facts).map(([name, value]) =>
            <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
          )}</dl>
        </section>
        {comparison && <div className="study-comparison">
          <StudyCompare key={slug} {...comparison.compare} before={comparison.images[0]} after={comparison.images[1]} />
          <a className="study-compare-link" href={'#' + study.sections[0].id}>Continue to the case study <span aria-hidden="true">↓</span></a>
        </div>}
        <div className="study-layout">
          <aside className="study-sidebar">
            <nav aria-label="Case study contents">
              <p>On this page</p>
              <div className="study-reading-progress" aria-hidden="true" ref={progress} />
              <ContentsLinks sections={study.sections} active={active} />
              <a className="study-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
            </nav>
          </aside>
          <details className="study-mobile-contents">
            <summary>On this page</summary>
            <nav aria-label="Case study contents">
              <ContentsLinks sections={study.sections} active={active}
                onNavigate={event => event.currentTarget.closest('details').removeAttribute('open')} />
            </nav>
          </details>
          <article className="study-article" aria-label={study.name + ' case study'} ref={article}>
            {study.sections.map(section => <StudySection key={section.id} section={section} />)}
            {study.source && <a className="study-source" href={study.source} target="_blank" rel="noreferrer">
              View original in Notion <span aria-hidden="true">↗</span>
            </a>}
          </article>
        </div>
        <section className="study-more" aria-labelledby="study-more-title">
          <h2 id="study-more-title">More projects</h2>
          <div className="study-more-links">
            {related.map(([id, project]) => {
              const image = project.banner ?? project.featuredScreen;
              return <a key={id} href={'/work/' + id}>
                <img src={image.src} alt="" width={image.width} height={image.height} loading="lazy" />
                <span>{project.name} <span aria-hidden="true">↗</span></span>
              </a>;
            })}
          </div>
        </section>
      </main>
    </div>
    <LetterFooter />
  </>;
}
