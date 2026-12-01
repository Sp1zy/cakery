/**
 * Shopping-bag logic as pure functions. The bag is a list of entries:
 *   { key: 'munamii-mint', qty: 2 }                                  — a menu product
 *   { key: 'custom:petite:chocolate:naked:', qty: 1, cake: {...} }    — a builder cake
 *
 * Prices and names are never stored; they are looked up from the menu data
 * every time, so a stale or edited localStorage value can't change a price.
 */
import { findProduct } from '../data/products.js'
import { cakeKey, describeCake, priceCake, resolveCake } from './cake.js'

export const MAX_QTY = 99

const clampQty = (qty) => Math.max(0, Math.min(MAX_QTY, Math.floor(Number(qty) || 0)))

/** Add `qty` of a product id or a custom cake config. Returns a new bag. */
export function addToBag(bag, item, qty = 1) {
  const entry = typeof item === 'string' ? toProductEntry(item) : toCakeEntry(item)
  if (!entry) return bag
  const existing = bag.find((e) => e.key === entry.key)
  if (existing) return setQty(bag, entry.key, existing.qty + qty)
  const added = clampQty(qty)
  return added > 0 ? [...bag, { ...entry, qty: added }] : bag
}

/** Set a line's quantity. 0 (or anything that isn't a number) removes it. */
export function setQty(bag, key, qty) {
  const next = clampQty(qty)
  if (next === 0) return removeFromBag(bag, key)
  return bag.map((e) => (e.key === key ? { ...e, qty: next } : e))
}

export const removeFromBag = (bag, key) => bag.filter((e) => e.key !== key)

export const countItems = (bag) => bag.reduce((n, e) => n + e.qty, 0)

/**
 * Turn bag entries into display lines with current names and prices.
 * @returns {{ key: string, name: string, detail: string, image: string | null, unitPrice: number, qty: number, lineTotal: number }[]}
 */
export function bagLines(bag) {
  return bag.flatMap((entry) => {
    if (entry.cake) {
      const cake = resolveCake(entry.cake)
      if (!cake) return []
      const unitPrice = priceCake(entry.cake)
      return [{
        key: entry.key,
        name: `Custom ${cake.size.name} cake`,
        detail: describeCake(entry.cake),
        image: null,
        unitPrice,
        qty: entry.qty,
        lineTotal: unitPrice * entry.qty,
      }]
    }
    const product = findProduct(entry.key)
    if (!product) return []
    return [{
      key: entry.key,
      name: product.name,
      detail: product.serves ? `Serves ${product.serves}` : 'Cupcake',
      image: product.image,
      unitPrice: product.priceSek,
      qty: entry.qty,
      lineTotal: product.priceSek * entry.qty,
    }]
  })
}

export const bagTotal = (bag) => bagLines(bag).reduce((sum, l) => sum + l.lineTotal, 0)

/**
 * Rebuild a bag from untrusted data (localStorage, another tab).
 * Drops anything malformed, unknown products and invalid cakes, merges duplicates.
 */
export function sanitizeBag(raw) {
  if (!Array.isArray(raw)) return []
  let bag = []
  for (const e of raw) {
    if (!e || typeof e !== 'object') continue
    const qty = clampQty(e.qty)
    if (qty === 0) continue
    if (e.cake) bag = addToBag(bag, e.cake, qty)
    else if (typeof e.key === 'string') bag = addToBag(bag, e.key, qty)
  }
  return bag
}

function toProductEntry(id) {
  return findProduct(id) ? { key: id } : null
}

function toCakeEntry(config) {
  const key = cakeKey(config)
  if (!key) return null
  const { size, flavour, finish, message } = resolveCake(config)
  return { key, cake: { size: size.id, flavour: flavour.id, finish: finish.id, message } }
}
