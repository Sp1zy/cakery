import { CATEGORIES, PRODUCTS } from '../data/products.js'
import { createProductDialog, productCard } from '../ui/product-card.js'
import { h } from '../ui/dom.js'
import { initSite } from '../ui/site.js'

initSite()

const dialog = createProductDialog()
const root = document.getElementById('menu-sections')
const filters = document.getElementById('menu-filters')

// One section per category, built from the product list.
const sections = CATEGORIES.map((cat) => {
  const items = PRODUCTS.filter((p) => p.category === cat.id)
  return h('section', { class: 'menu-section', id: cat.id, 'aria-labelledby': `${cat.id}-title`, dataset: { category: cat.id } },
    h('div', { class: 'menu-section__head' },
      h('h2', { id: `${cat.id}-title` }, cat.label),
      h('p', {}, `${cat.blurb} `, h('span', { class: 'count' }, `${items.length} ${items.length === 1 ? 'item' : 'items'}`)),
    ),
    h('div', { class: 'product-grid' }, items.map((p) => productCard(p, { onDetails: dialog.open }))),
  )
})
root.replaceChildren(...sections)

// Filter buttons: show one category or all. The choice is kept in the URL (?category=…)
// so a filtered menu can be shared and the back button works.
const options = [{ id: 'all', label: 'Everything' }, ...CATEGORIES]
const buttons = options.map((opt) =>
  h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', dataset: { filter: opt.id }, onclick: () => setFilter(opt.id, true) }, opt.label),
)
filters.replaceChildren(...buttons)

function setFilter(id, push) {
  const valid = options.some((o) => o.id === id) ? id : 'all'
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === valid)))
  sections.forEach((s) => { s.hidden = valid !== 'all' && s.dataset.category !== valid })
  if (push) {
    const url = new URL(location.href)
    if (valid === 'all') url.searchParams.delete('category')
    else url.searchParams.set('category', valid)
    url.hash = ''
    history.pushState({}, '', url)
  }
}

const fromUrl = () => new URL(location.href).searchParams.get('category') ?? 'all'
window.addEventListener('popstate', () => setFilter(fromUrl(), false))
setFilter(fromUrl(), false)

// Deep links like products.html#wedding scroll to that section once it exists.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
