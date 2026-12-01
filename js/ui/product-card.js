import { ALLERGEN_LABELS, CATEGORIES } from '../data/products.js'
import { MAX_QTY } from '../lib/bag.js'
import { formatSek } from '../lib/money.js'
import { h, icon, photo } from './dom.js'
import { addAndNotify } from './site.js'

/** Menu card. The photo opens the details dialog; "Add to bag" adds one. */
export function productCard(product, { onDetails, headingLevel = 'h3' } = {}) {
  return h('article', { class: 'product-card', dataset: { category: product.category } },
    h('button', {
      type: 'button', class: 'product-card__media', 'aria-label': `View details: ${product.name}`,
      'aria-haspopup': 'dialog', onclick: (e) => onDetails?.(product, e.currentTarget),
    }, photo(product.image, { sizes: '(min-width: 1100px) 260px, (min-width: 600px) 33vw, 50vw' })),
    h('div', { class: 'product-card__body' },
      h(headingLevel, { class: 'product-card__title' }, product.name),
      h('p', { class: 'product-card__desc' }, product.description),
      h('div', { class: 'product-card__footer' },
        h('p', { class: 'price' }, formatSek(product.priceSek), h('small', {}, product.serves ? `Serves ${product.serves}` : 'Per cupcake')),
        h('button', { type: 'button', class: 'btn btn--small', onclick: () => addAndNotify(product.id, product.name) },
          icon('plus', 'icon icon--sm'), h('span', {}, 'Add', h('span', { class: 'sr-only' }, ` ${product.name}`), ' to bag')),
      ),
    ),
  )
}

/** One shared <dialog> showing a product's full details, allergens and a quantity picker. */
export function createProductDialog() {
  const media = h('div', { class: 'product-dialog__media' })
  const kicker = h('p', { class: 'eyebrow' })
  const title = h('h2', { id: 'product-dialog-title', class: 'product-dialog__title' })
  const price = h('p', { class: 'price price--large' })
  const desc = h('p', {})
  const facts = h('ul', { class: 'facts', role: 'list' })
  const qty = h('input', { type: 'number', min: 1, max: MAX_QTY, value: 1, inputmode: 'numeric', class: 'stepper__input', id: 'dialog-qty' })
  const addBtn = h('button', { type: 'button', class: 'btn btn--primary' })
  const closeBtn = h('button', { type: 'button', class: 'icon-btn product-dialog__close', 'aria-label': 'Close' }, icon('close'))

  const step = (d) => { qty.value = String(Math.min(MAX_QTY, Math.max(1, (Number(qty.value) || 1) + d))) }
  const dialog = h('dialog', { class: 'product-dialog', 'aria-labelledby': 'product-dialog-title' },
    closeBtn,
    media,
    h('div', { class: 'product-dialog__body' },
      kicker, title, price, desc, facts,
      h('div', { class: 'product-dialog__actions' },
        h('label', { class: 'sr-only', for: 'dialog-qty' }, 'Quantity'),
        h('div', { class: 'stepper' },
          h('button', { type: 'button', class: 'stepper__btn', 'aria-label': 'One less', onclick: () => step(-1) }, icon('minus')),
          qty,
          h('button', { type: 'button', class: 'stepper__btn', 'aria-label': 'One more', onclick: () => step(1) }, icon('plus')),
        ),
        addBtn,
      ),
    ),
  )
  document.body.append(dialog)
  closeBtn.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close() })

  let current = null
  let opener = null
  dialog.addEventListener('close', () => opener?.focus())
  addBtn.addEventListener('click', () => {
    const n = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty.value) || 1)))
    addAndNotify(current.id, current.name, n)
    dialog.close()
  })

  return {
    open(product, trigger) {
      current = product
      opener = trigger
      media.replaceChildren(photo(product.image, { sizes: '(min-width: 800px) 400px, 100vw', eager: true, alt: product.name }))
      kicker.textContent = CATEGORIES.find((c) => c.id === product.category)?.label ?? ''
      title.textContent = product.name
      price.textContent = formatSek(product.priceSek) + (product.category === 'cupcakes' ? ' each' : '')
      desc.textContent = product.description
      facts.replaceChildren(
        ...(product.serves ? [h('li', {}, icon('people', 'icon icon--sm'), `Serves ${product.serves}`)] : []),
        h('li', {}, icon('info', 'icon icon--sm'), `Contains: ${product.allergens.map((a) => ALLERGEN_LABELS[a]).join(', ')}`),
        h('li', {}, icon('clock', 'icon icon--sm'), 'Order 2 days ahead · pick up Tue–Sat'),
      )
      qty.value = '1'
      addBtn.textContent = 'Add to bag'
      dialog.showModal()
      addBtn.focus()
    },
  }
}
