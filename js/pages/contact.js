import { bagLines } from '../lib/bag.js'
import { formatSek } from '../lib/money.js'
import { earliestPickup, latestPickup, orderMailto, orderText, PICKUP_TIMES, validateOrder } from '../lib/order.js'
import { getBag, onBagChange } from '../ui/bag-store.js'
import { h } from '../ui/dom.js'
import { initSite } from '../ui/site.js'

const site = initSite()

const form = document.getElementById('order-form')
const summaryList = document.getElementById('order-lines')
const summaryTotal = document.getElementById('order-total')
const summaryEmpty = document.getElementById('order-empty')
const summaryFull = document.getElementById('order-full')
const done = document.getElementById('order-done')
const doneText = document.getElementById('order-text')

// Date picker limits follow the shop rules (2 days' notice, 3 months ahead).
const now = new Date()
const dateInput = form.elements.namedItem('pickupDate')
dateInput.min = earliestPickup(now)
dateInput.max = latestPickup(now)
document.getElementById('pickup-hint').textContent =
  `Tuesday–Saturday. Earliest: ${new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${dateInput.min}T00:00:00Z`))}.`

form.elements.namedItem('pickupTime').append(...PICKUP_TIMES.map((t) => h('option', { value: t }, t)))

onBagChange((bag) => {
  const lines = bagLines(bag)
  summaryEmpty.hidden = lines.length > 0
  summaryFull.hidden = lines.length === 0
  summaryList.replaceChildren(...lines.map((l) =>
    h('li', {},
      h('span', {}, `${l.qty} × ${l.name}`, h('small', {}, l.detail)),
      h('strong', {}, formatSek(l.lineTotal)),
    ),
  ))
  summaryTotal.textContent = formatSek(lines.reduce((s, l) => s + l.lineTotal, 0))
})
document.getElementById('edit-bag')?.addEventListener('click', (e) => site.openBag(e.currentTarget))

const FIELDS = ['name', 'email', 'phone', 'pickupDate', 'pickupTime']

function showErrors(errors) {
  for (const field of FIELDS) {
    const input = form.elements.namedItem(field)
    const slot = document.getElementById(`${field}-error`)
    const msg = errors[field] ?? ''
    slot.textContent = msg
    input.setAttribute('aria-invalid', String(Boolean(msg)))
  }
}

// Re-validate a field as soon as the user fixes it (not while they first type).
form.addEventListener('change', (e) => {
  if (e.target.getAttribute('aria-invalid') !== 'true') return
  const errors = validateOrder(readForm(), new Date())
  const field = e.target.name
  document.getElementById(`${field}-error`).textContent = errors[field] ?? ''
  e.target.setAttribute('aria-invalid', String(Boolean(errors[field])))
})

const readForm = () => Object.fromEntries(new FormData(form))

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const values = readForm()
  const errors = validateOrder(values, new Date())
  showErrors(errors)
  const first = FIELDS.find((f) => errors[f])
  if (first) {
    form.elements.namedItem(first).focus()
    return
  }
  // No backend: the order goes out as a pre-filled email from the customer's own mail app.
  const lines = bagLines(getBag())
  doneText.value = orderText(lines, values)
  done.hidden = false
  done.focus()
  window.location.href = orderMailto(lines, values)
})

document.getElementById('copy-order')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget
  try {
    await navigator.clipboard.writeText(doneText.value)
    btn.textContent = 'Copied!'
  } catch {
    doneText.select()
    btn.textContent = 'Press ⌘C / Ctrl+C to copy'
  }
})
