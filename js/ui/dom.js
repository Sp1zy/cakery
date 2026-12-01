/**
 * h('p', { class: 'note' }, 'Hello ', h('b', {}, 'there'))
 * Small element builder. Text children become text nodes, so data is never parsed as HTML.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag)
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue
    if (name.startsWith('on') && typeof value === 'function') el.addEventListener(name.slice(2), value)
    else if (name === 'dataset') Object.assign(el.dataset, value)
    else el.setAttribute(name, value === true ? '' : String(value))
  }
  el.append(...children.flat().filter((c) => c != null && c !== false))
  return el
}

const SVG_NS = 'http://www.w3.org/2000/svg'

export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG_NS, tag)
  for (const [name, value] of Object.entries(attrs)) if (value != null) el.setAttribute(name, String(value))
  el.append(...children.flat().filter(Boolean))
  return el
}

/** Responsive <img> for a photo in assets/img (480w + 960w WebP). */
export function photo(image, { alt = '', sizes = '(min-width: 900px) 25vw, 50vw', eager = false, width = 480, height = 600 } = {}) {
  return h('img', {
    src: `assets/img/${image}-480.webp`,
    srcset: `assets/img/${image}-480.webp 480w, assets/img/${image}-960.webp 960w`,
    sizes,
    alt,
    width,
    height,
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
  })
}

/** Screen-reader announcement through the page's polite live region. */
export function announce(message) {
  const region = document.getElementById('live-region')
  if (!region) return
  region.textContent = ''
  // A fresh text node in a new task makes repeated identical messages announce again.
  setTimeout(() => { region.textContent = message }, 50)
}

export const icon = (name, cls = 'icon') =>
  svg('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false' }, svg('use', { href: `assets/icons.svg#${name}` }))
