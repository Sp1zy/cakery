/**
 * Draws the custom cake as SVG from the builder's choices: number of tiers,
 * sponge/filling colours per flavour, and the finish (naked, gold leaf, flowers).
 */
import { resolveCake } from '../lib/cake.js'
import { svg } from './dom.js'

const W = 320
const TIER = [ // bottom → top
  { w: 220, h: 78 },
  { w: 164, h: 66 },
  { w: 112, h: 56 },
]
const FROSTING = '#fffaf3'
const ROSES = ['#e7849b', '#f3b6c2', '#fbe3e8', '#d6487f']

export function drawCake(target, config) {
  const cake = resolveCake(config)
  if (!cake) return
  const { tiers } = cake.size
  const children = [svg('ellipse', { cx: W / 2, cy: 286, rx: 140, ry: 12, fill: '#4a2c1d', opacity: 0.12 })]
  // Cake stand
  children.push(
    svg('rect', { x: W / 2 - 14, y: 262, width: 28, height: 22, rx: 4, fill: '#cfd8dc' }),
    svg('ellipse', { cx: W / 2, cy: 284, rx: 54, ry: 7, fill: '#b0bec5' }),
    svg('ellipse', { cx: W / 2, cy: 262, rx: 138, ry: 10, fill: '#eceff1', stroke: '#b0bec5', 'stroke-width': 2 }),
  )

  let y = 256
  for (let i = 0; i < tiers; i++) {
    const { w, h } = TIER[i]
    y -= h
    children.push(tier(W / 2 - w / 2, y, w, h, cake, i))
  }
  children.push(topper(W / 2, y, cake))

  target.replaceChildren(...children)
  target.setAttribute('viewBox', `0 0 ${W} 300`)
  target.classList.remove('is-updated')
  void target.getBoundingClientRect() // restart the "pop" animation
  target.classList.add('is-updated')
}

function tier(x, y, w, h, cake, index) {
  const g = svg('g', { class: 'tier' })
  const { sponge, filling } = cake.flavour
  if (cake.finish.id === 'naked') {
    // Sponge layers with filling stripes, thinly scraped buttercream on top.
    g.append(svg('rect', { x, y, width: w, height: h, rx: 6, fill: sponge }))
    const layers = 3
    for (let l = 1; l < layers; l++) {
      g.append(svg('rect', { x, y: y + (h / layers) * l - 3, width: w, height: 6, fill: filling }))
    }
    g.append(svg('rect', { x, y, width: w, height: h, rx: 6, fill: FROSTING, opacity: 0.45 }))
    g.append(svg('rect', { x, y, width: w, height: 9, rx: 4, fill: FROSTING }))
    // Greenery sprigs
    for (let s = 0; s < 3; s++) g.append(leaf(x + 18 + s * (w - 36) / 2, y + 4, s % 2 ? 1 : -1))
  } else {
    g.append(svg('rect', { x, y, width: w, height: h, rx: 6, fill: FROSTING, stroke: '#ead9c6', 'stroke-width': 1.5 }))
    // A hint of the flavour as a thin drip band at the top.
    g.append(svg('path', { d: drip(x, y, w), fill: filling, opacity: 0.9 }))
    if (cake.finish.id === 'gold') {
      for (let d = 0; d < 7; d++) {
        const gx = x + 14 + ((d * 37 + index * 19) % (w - 28))
        const gy = y + 22 + ((d * 23 + index * 11) % (h - 30))
        g.append(svg('path', { d: `M${gx} ${gy} l6 -3 l5 4 l-4 6 l-7 -1 z`, fill: '#d4a537' }))
      }
      g.append(svg('rect', { x, y: y + h - 6, width: w, height: 6, fill: '#d4a537' }))
    }
    if (cake.finish.id === 'floral') {
      // Cascade running diagonally down the right side of each tier.
      for (let f = 0; f < 3; f++) {
        g.append(rose(x + w - 26 - f * 22, y + 14 + f * ((h - 22) / 2), 9 - f, ROSES[(f + index) % ROSES.length]))
      }
      g.append(leaf(x + w - 46, y + h - 12, 1))
    }
  }
  return g
}

function topper(cx, topY, cake) {
  if (cake.finish.id === 'floral') {
    return svg('g', {}, rose(cx - 18, topY + 2, 11, ROSES[0]), rose(cx + 4, topY - 4, 13, ROSES[1]), rose(cx + 24, topY + 3, 9, ROSES[3]), leaf(cx - 34, topY + 4, -1))
  }
  if (cake.finish.id === 'gold') {
    return svg('g', {}, svg('circle', { cx, cy: topY - 6, r: 8, fill: '#d4a537' }), svg('circle', { cx: cx - 16, cy: topY - 2, r: 5, fill: '#e8c766' }), svg('circle', { cx: cx + 15, cy: topY - 1, r: 4, fill: '#e8c766' }))
  }
  // Berries for naked cakes
  return svg('g', {},
    svg('circle', { cx: cx - 14, cy: topY - 3, r: 7, fill: '#c62828' }),
    svg('circle', { cx: cx + 2, cy: topY - 6, r: 8, fill: '#b71c1c' }),
    svg('circle', { cx: cx + 17, cy: topY - 2, r: 6, fill: '#3949ab' }),
    leaf(cx - 28, topY - 2, -1),
  )
}

const drip = (x, y, w) => {
  let d = `M${x + 3} ${y} H${x + w - 3} V${y + 8}`
  for (let px = x + w - 3; px > x + 3; px -= 18) {
    const len = 8 + ((px * 7) % 14)
    d += ` Q${px - 4} ${y + 8} ${px - 5} ${y + len} Q${px - 9} ${y + len + 6} ${px - 13} ${y + len} Q${px - 14} ${y + 8} ${px - 18} ${y + 8}`
  }
  return `${d} V${y} Z`
}

const rose = (cx, cy, r, fill) => svg('g', {},
  svg('circle', { cx, cy, r, fill }),
  svg('circle', { cx, cy, r: r * 0.55, fill: '#fff', opacity: 0.35 }),
  svg('path', { d: `M${cx - r * 0.4} ${cy} q${r * 0.4} ${-r * 0.5} ${r * 0.8} 0`, stroke: '#fff', 'stroke-width': 1.2, fill: 'none', opacity: 0.7 }),
)

const leaf = (x, y, dir) => svg('path', {
  d: `M${x} ${y} q${10 * dir} -12 ${20 * dir} -4 q${-10 * dir} 10 ${-20 * dir} 4 z`,
  fill: '#5f8f6b',
})
