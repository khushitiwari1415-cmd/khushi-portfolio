import './hero-collage.css';

import designEditor from './assets/hero-design-editor.jpg';
import mobileWireframe from './assets/hero-mobile-wireframe.jpg';
import paperFlow from './assets/hero-paper-flow.jpg';
import paperWireframes from './assets/hero-paper-wireframes.jpg';

// Decorative UI examples, independent of the featured projects.
const artifacts = {
  wireframe: (
    <div className="artifact-paper">
      <span className="artifact-caption">Screen sketch</span>
      <div className="artifact-sketch"><i /><i /><i /></div>
      <div className="artifact-correction"><del>Submit</del><span>Use a clear verb!</span></div>
    </div>
  ),
  dropdown: (
    <div className="artifact-dropdown">
      <div>Sort by <span>⌄</span></div>
      <ul><li>Recently edited <span>✓</span></li><li>Name</li><li>Date created</li></ul>
    </div>
  ),
  flow: (
    <div className="artifact-flow">
      <div><i /><span>Review</span></div>
      <span className="artifact-connector">→</span>
      <div><i /><span>Confirm</span></div>
    </div>
  ),
  field: (
    <div className="artifact-field">
      <span>Email</span>
      <div>name@<i /></div>
      <small>Enter a complete email address.</small>
    </div>
  ),
  contrast: (
    <div className="artifact-contrast">
      <strong>Aa</strong>
      <span><b>8.01:1</b><small>✓ AAA pass</small></span>
    </div>
  ),
  states: (
    <div className="artifact-states">
      {['Default', 'Hover', 'Pressed'].map(label => (
        <div key={label}><span>{label}</span><strong>Save</strong></div>
      ))}
    </div>
  ),
  research: (
    <div className="artifact-sticky">
      <span className="artifact-caption">Research prompt</span>
      <strong>What did you expect to happen?</strong>
    </div>
  ),
  selection: (
    <div className="artifact-selection">
      <i /><i /><i /><i />
      <span>240 × 136</span>
    </div>
  ),
  palette: <div className="artifact-palette"><i /><i /><i /><i /></div>,
};

const placements = [
  ['wireframe', 27, 58, 142, -7],
  ['dropdown', 6, 64, 132, 0],
  ['flow', 59, 83, 169, 0],
  ['research', 91, 16, 121, 5],
  ['contrast', 10, 15, 114, -3],
  ['field', 88, 72, 146, 0],
  ['states', 93, 43, 164, 0],
  ['selection', 73, 10, 124, 0],
  ['palette', 50, 13, 105, 3],
];

const photos = [
  { id: 'wireframes', src: paperWireframes, x: 17, y: 41, width: 212, angle: -3 },
  { id: 'editor', src: designEditor, x: 83, y: 20, width: 220, angle: 2 },
  { id: 'flow', src: paperFlow, x: 26, y: 77, width: 175, angle: 3 },
  { id: 'mobile', src: mobileWireframe, x: 77, y: 63, width: 202, angle: -3 },
];

const notes = [
  { text: 'Show what changed', tone: 'peach', x: 29, y: 8, angle: -7 },
  { text: 'Test with the keyboard', tone: 'mint', x: 46, y: 83, angle: 5 },
  { text: 'Make the next step clear', tone: 'lavender', x: 16, y: 85, angle: -6 },
  { text: 'One action at a time', tone: 'rose', x: 73, y: 44, angle: 7 },
];

export function HeroCollage({ ref }) {
  return <div className="hero-collage" ref={ref} aria-hidden="true">
    {photos.map(({ id, src, x, y, width, angle }) => (
      <div className="hero-tile hero-photo" key={id} data-hero-tile data-photo={id}
        style={{ '--tile-x': `${x}%`, '--tile-y': `${y}%`, '--tile-width': `${width}px`, '--tile-angle': `${angle}deg` }}>
        <img src={src} alt="" width="540" height="360" decoding="async" />
      </div>
    ))}
    {placements.map(([kind, x, y, width, angle]) => (
      <div className="hero-tile hero-artifact" key={kind} data-hero-tile data-artifact={kind}
        style={{ '--tile-x': `${x}%`, '--tile-y': `${y}%`, '--tile-width': `${width}px`, '--tile-angle': `${angle}deg` }}>
        {artifacts[kind]}
      </div>
    ))}
    {notes.map(({ text, tone, x, y, angle }) => (
      <div className="hero-tile hero-note" key={text} data-hero-tile data-tone={tone}
        style={{ '--tile-x': `${x}%`, '--tile-y': `${y}%`, '--tile-angle': `${angle}deg` }}>
        <div className="artifact-sticky"><strong>{text}</strong></div>
      </div>
    ))}
  </div>;
}
