import { DEFAULT_CAKE, FINISHES, FLAVOURS, MESSAGE_MAX_LENGTH, SIZES } from '../data/cake-options.js'
import { priceCake, resolveCake } from '../lib/cake.js'
import { formatSek, formatSurcharge } from '../lib/money.js'
import { drawCake } from '../ui/cake-preview.js'
import { h } from '../ui/dom.js'
import { addAndNotify, initSite } from '../ui/site.js'

initSite()

const form = document.getElementById('cake-form')
const preview = document.getElementById('cake-preview')
const total = document.getElementById('cake-total')
const summary = {
  size: document.getElementById('summary-size'),
  flavour: document.getElementById('summary-flavour'),
  finish: document.getElementById('summary-finish'),
  message: document.getElementById('summary-message'),
}

// Each step is a group of real radio buttons, so arrow keys, Tab and screen readers work for free.
const groups = [
  { name: 'size', options: SIZES, meta: (o) => `Serves ${o.serves}`, price: (o) => formatSek(o.priceSek) },
  { name: 'flavour', options: FLAVOURS, meta: (o) => o.detail, price: (o) => formatSurcharge(o.priceSek), swatch: (o) => o.sponge },
  { name: 'finish', options: FINISHES, meta: (o) => o.detail, price: (o) => formatSurcharge(o.priceSek) },
]
for (const g of groups) {
  document.getElementById(`options-${g.name}`).replaceChildren(...g.options.map((o) =>
    h('label', { class: 'option' },
      h('input', { type: 'radio', name: g.name, value: o.id, checked: DEFAULT_CAKE[g.name] === o.id }),
      h('span', { class: 'option__card' },
        g.swatch ? h('span', { class: 'option__swatch', style: `background:${g.swatch(o)}`, 'aria-hidden': 'true' }) : null,
        h('span', { class: 'option__name' }, o.name),
        h('span', { class: 'option__meta' }, g.meta(o)),
        h('span', { class: 'option__price' }, g.price(o)),
      ),
    ),
  ))
}

const message = form.elements.namedItem('message')
const counter = document.getElementById('message-count')
message.maxLength = MESSAGE_MAX_LENGTH

const readConfig = () => {
  const data = new FormData(form)
  return { size: data.get('size'), flavour: data.get('flavour'), finish: data.get('finish'), message: data.get('message') }
}

function update() {
  const config = readConfig()
  const cake = resolveCake(config)
  if (!cake) return
  drawCake(preview, config)
  summary.size.textContent = `${cake.size.name} (serves ${cake.size.serves})`
  summary.flavour.textContent = cake.flavour.name
  summary.finish.textContent = cake.finish.name
  summary.message.textContent = cake.message ? `“${cake.message}”` : 'None'
  total.textContent = formatSek(priceCake(config))
  counter.textContent = `${message.value.length}/${MESSAGE_MAX_LENGTH}`
  preview.setAttribute('aria-label', `Preview: ${cake.size.name} ${cake.flavour.name} cake with ${cake.finish.name.toLowerCase()} finish`)
}

form.addEventListener('input', update)
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const config = readConfig()
  const cake = resolveCake(config)
  if (!cake) return
  addAndNotify(config, `Custom ${cake.size.name} cake`)
})
update()
