/**
 * Shared behaviour for every page: mobile nav, current-page link,
 * the bag button + drawer, "added to bag" toasts and the footer year.
 */
import { addToBag, bagLines, bagTotal, countItems, MAX_QTY, removeFromBag, setQty } from '../lib/bag.js'
import { formatSek } from '../lib/money.js'
import { getBag, onBagChange, updateBag } from './bag-store.js'
import { announce, h, icon, photo } from './dom.js'

export function initSite() {
  markCurrentPage()
  initMobileNav()
  const drawer = createBagDrawer()
  document.querySelectorAll('[data-bag-open]').forEach((btn) => btn.addEventListener('click', () => drawer.open(btn)))
  onBagChange((bag) => {
    const n = countItems(bag)
    document.querySelectorAll('[data-bag-count]').forEach((el) => { el.textContent = String(n) })
    document.querySelectorAll('[data-bag-open]').forEach((btn) => {
      btn.setAttribute('aria-label', `Open bag, ${n} ${n === 1 ? 'item' : 'items'}`)
    })
  })
  const year = document.querySelector('[data-year]')
  if (year) year.textContent = String(new Date().getFullYear())
  return { openBag: drawer.open }
}

/** Add a product id or cake config and tell the user, without throwing them into the drawer. */
export function addAndNotify(item, label, qty = 1) {
  updateBag((bag) => addToBag(bag, item, qty))
  const text = qty > 1 ? `${qty} × ${label} added to your bag` : `${label} added to your bag`
  announce(text)
  showToast(text)
}

function markCurrentPage() {
  const page = location.pathname.split('/').pop() || 'index.html'
  document.querySelectorAll('.site-nav a').forEach((a) => {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page')
  })
}

function initMobileNav() {
  const header = document.querySelector('.site-header')
  const toggle = header?.querySelector('.nav-toggle')
  if (!toggle) return
  const setOpen = (open) => {
    header.classList.toggle('nav-open', open)
    toggle.setAttribute('aria-expanded', String(open))
  }
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
  header.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) {
      setOpen(false)
      toggle.focus()
    }
  })
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && setOpen(false))
}

/* ---------- Toast ---------- */

let toastTimer
function showToast(text) {
  let toast = document.querySelector('.toast')
  if (!toast) {
    toast = h('div', { class: 'toast', 'aria-hidden': 'true' })
    document.body.append(toast)
  }
  toast.replaceChildren(
    icon('check'),
    h('span', {}, text),
    h('button', { type: 'button', class: 'toast__action', tabindex: '-1', onclick: () => document.querySelector('[data-bag-open]')?.click() }, 'View bag'),
  )
  toast.classList.add('is-visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200)
}

/* ---------- Bag drawer ---------- */

function createBagDrawer() {
  const list = h('ul', { class: 'bag-lines', role: 'list' })
  const total = h('strong', { class: 'bag-total__amount' })
  const footer = h('div', { class: 'bag-footer' },
    h('p', { class: 'bag-total' }, h('span', {}, 'Estimated total'), total),
    h('p', { class: 'bag-note' }, 'You pay when you pick up. We confirm every order by email.'),
    h('a', { class: 'btn btn--primary btn--block', href: 'contact.html#order' }, 'Continue to order request'),
  )
  const empty = h('div', { class: 'bag-empty' },
    icon('bag', 'icon icon--xl'),
    h('p', {}, 'Your bag is empty.'),
    h('a', { class: 'btn btn--secondary', href: 'products.html' }, 'Browse the menu'),
  )
  const closeBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close bag' }, icon('close'))
  const dialog = h('dialog', { class: 'drawer', 'aria-labelledby': 'bag-title' },
    h('div', { class: 'drawer__inner' },
      h('header', { class: 'drawer__header' }, h('h2', { id: 'bag-title' }, 'Your bag'), closeBtn),
      h('div', { class: 'drawer__body' }, list, empty),
      footer,
    ),
  )
  document.body.append(dialog)

  let opener = null
  const close = () => dialog.close()
  closeBtn.addEventListener('click', close)
  // Clicking the dimmed backdrop (the dialog element itself, outside the panel) closes it.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close() })
  dialog.addEventListener('close', () => opener?.focus())

  const render = (bag) => {
    const lines = bagLines(bag)
    const focusKey = document.activeElement?.closest?.('[data-line]')?.dataset.line
    const focusRole = document.activeElement?.dataset?.role
    list.replaceChildren(...lines.map(lineItem))
    total.textContent = formatSek(bagTotal(bag))
    empty.hidden = lines.length > 0
    footer.hidden = lines.length === 0
    // Keep keyboard focus on the same control after a re-render (e.g. pressing + repeatedly).
    if (focusKey && dialog.open) {
      const row = list.querySelector(`[data-line="${CSS.escape(focusKey)}"]`)
      ;(row?.querySelector(`[data-role="${focusRole}"]`) ?? row?.querySelector('button') ?? closeBtn).focus()
    }
  }
  onBagChange(render)

  return {
    open(trigger) {
      opener = trigger ?? document.activeElement
      render(getBag())
      dialog.showModal()
    },
  }
}

function lineItem(line) {
  const change = (qty) => updateBag((bag) => setQty(bag, line.key, qty))
  const qtyInput = h('input', {
    type: 'number', inputmode: 'numeric', min: 1, max: MAX_QTY, value: line.qty,
    class: 'stepper__input', 'aria-label': `Quantity of ${line.name}`, dataset: { role: 'qty' },
  })
  qtyInput.addEventListener('change', () => change(qtyInput.value))
  return h('li', { class: 'bag-line', dataset: { line: line.key } },
    line.image ? photo(line.image, { sizes: '64px', width: 64, height: 80 }) : h('span', { class: 'bag-line__cake', 'aria-hidden': 'true' }, icon('cake')),
    h('div', { class: 'bag-line__info' },
      h('p', { class: 'bag-line__name' }, line.name),
      h('p', { class: 'bag-line__detail' }, line.detail),
      h('p', { class: 'bag-line__unit' }, `${formatSek(line.unitPrice)} each`),
    ),
    h('div', { class: 'bag-line__controls' },
      h('div', { class: 'stepper' },
        h('button', { type: 'button', class: 'stepper__btn', 'aria-label': `One less ${line.name}`, dataset: { role: 'minus' }, onclick: () => change(line.qty - 1) }, icon('minus')),
        qtyInput,
        h('button', { type: 'button', class: 'stepper__btn', 'aria-label': `One more ${line.name}`, dataset: { role: 'plus' }, disabled: line.qty >= MAX_QTY, onclick: () => change(line.qty + 1) }, icon('plus')),
      ),
      h('strong', { class: 'bag-line__total' }, formatSek(line.lineTotal)),
      h('button', {
        type: 'button', class: 'link-btn', dataset: { role: 'remove' },
        onclick: () => { updateBag((bag) => removeFromBag(bag, line.key)); announce(`${line.name} removed from your bag`) },
      }, 'Remove', h('span', { class: 'sr-only' }, ` ${line.name}`)),
    ),
  )
}
