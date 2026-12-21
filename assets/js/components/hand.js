// Hand illustration for tala actions, adapted from the original practice apps.
// Same geometry; colours come from CSS classes (hand-skin, hand-tip, hand-mark) so
// the drawing follows the theme and works under a strict Content-Security-Policy.

const SVG_NS = 'http://www.w3.org/2000/svg';
const FINGERS = [
  [72, 44, 26],
  [101, 30, 27],
  [131, 40, 26],
  [160, 64, 23],
];

/** Markup for action a: 'clap' | 'wave' | 'f0' … 'f4'. */
export function handMarkup(a) {
  const wave = a === 'wave';
  const skin = (on) => `hand-skin${on ? ' is-on' : wave ? ' is-wave' : ''}`;
  const act = a[0] === 'f' ? Number(a[1]) : -1;
  const fingers = FINGERS.map(([x, y, w], i) => {
    const down = act === 3 - i;
    const yy = down ? y + 18 : y;
    const tip = down ? `<circle class="hand-tip" cx="${x + w / 2}" cy="${y + 6}" r="7"/>` : '';
    return `<rect class="${skin(down)}" x="${x}" y="${yy}" width="${w}" height="${150 - yy}" rx="${w / 2}"/>${tip}`;
  }).join('');
  const thumb = `<rect class="${skin(act === 4)}" x="20" y="120" width="28" height="78" rx="14" transform="rotate(-38 34 160)"/>`;
  const palm = `<rect class="${skin(a === 'clap')}" x="56" y="110" width="140" height="112" rx="36"/>`;
  let extra = '';
  if (a === 'clap')
    extra = `<g class="hand-mark" stroke-width="5"><path d="M210 140 q18 26 0 52"/><path d="M226 128 q28 38 0 76"/><path d="M42 236 h170"/></g>`;
  if (wave)
    extra = `<g class="hand-mark" stroke-width="6"><path d="M200 70 q48 40 6 96"/><path d="M196 154 l12 16 l10 -20"/></g>`;
  const flip = wave ? ' transform="translate(260 0) scale(-1 1)"' : '';
  return `<g${flip}>${thumb}${fingers}${palm}</g>${extra}`;
}

export function drawHand(svg, a) {
  svg.innerHTML = handMarkup(a);
}

/** Create the <svg> element for a hand figure. */
export function createHandSvg(label = 'Hand action') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 260 250');
  svg.setAttribute('class', 'hand-figure');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  return svg;
}
