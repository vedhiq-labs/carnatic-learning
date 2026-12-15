// Runs in the page (page.evaluate): measurable accessibility and layout checks.
// Shared by the browser tests (tests/e2e/design-system.spec.js) and the visual QA
// script (scripts/visual-qa.mjs). Must stay self-contained: no imports or closures.
//   - text contrast below WCAG 2.2 AA (4.5:1, or 3:1 for large text)
//   - controls smaller than 44 × 44 px (AGENTS.md section 4; inline prose links exempt)
//   - horizontal page overflow, and content spilling out of components
export function audit() {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number);
    return { r, g, b, a };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const blend = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const bgOf = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const c of layers.reverse()) bg = blend(c, bg);
    return bg;
  };
  const name = (el) =>
    el.tagName.toLowerCase() +
    (el.id ? `#${el.id}` : '') +
    (el.className && typeof el.className === 'string'
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '');
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return (
      s.visibility !== 'hidden' &&
      s.display !== 'none' &&
      r.width > 0 &&
      r.height > 0 &&
      +s.opacity > 0.1
    );
  };

  const contrast = [];
  for (const el of document.querySelectorAll('body *')) {
    if (
      !visible(el) ||
      el.closest('.proto-note, .sr-only, .skip-link, [aria-hidden="true"], noscript')
    )
      continue;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hasText) continue;
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    if (!fg) continue;
    const bg = bgOf(el);
    const fgb = blend(fg, bg);
    const [l1, l2] = [lum(fgb), lum(bg)].sort((a, b) => b - a);
    const ratio = (l1 + 0.05) / (l2 + 0.05);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    if (ratio < need)
      contrast.push(
        `${name(el)} "${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}:1 (needs ${need})`,
      );
  }

  const targets = [];
  for (const el of document.querySelectorAll('a[href], button, input, select, [role="tab"]')) {
    if (!visible(el) || el.closest('.proto-note, .skip-link')) continue;
    let r = el.getBoundingClientRect();
    // A visually hidden radio/checkbox is sized by its label.
    if (el.matches('input[type=radio], input[type=checkbox]') && el.closest('label')) {
      r = el.closest('label').getBoundingClientRect();
    }
    const inline =
      el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p');
    const min = document.querySelector('.proto-note') ? 24 : 44;
    if (!inline && (Math.round(r.width) < min || Math.round(r.height) < min))
      targets.push(`${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }

  const vw = document.documentElement.clientWidth;
  const overflow = [];
  // Content spilling out of a component (clipped by the page, so not page overflow).
  for (const box of document.querySelectorAll(
    '[data-player], .wrap, .page, .player, .card, .dialog[open]',
  )) {
    if (!visible(box)) continue;
    const b = box.getBoundingClientRect();
    for (const el of box.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (visible(el) && r.width > 0 && (r.right > b.right + 1 || r.left < b.left - 1))
        overflow.push(
          `${name(el)} spills out of ${name(box)} by ${Math.round(Math.max(r.right - b.right, b.left - r.left))}px`,
        );
    }
  }
  if (document.documentElement.scrollWidth > vw) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && visible(el))
        overflow.push(`${name(el)} right=${Math.round(r.right)}`);
    }
  }
  return {
    contrast: [...new Set(contrast)],
    targets: [...new Set(targets)],
    overflow: overflow.slice(0, 8),
    scrollWidth: document.documentElement.scrollWidth,
    vw,
  };
}
