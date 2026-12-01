/**
 * Content checks that keep the static site honest:
 * every product has valid data and real image files,
 * and every local link, script and image in the HTML exists.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CATEGORIES, PRODUCTS } from '../js/data/products.js'
import { FINISHES, FLAVOURS, SIZES } from '../js/data/cake-options.js'

const ROOT = new URL('..', import.meta.url).pathname
const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html'))

test('product ids are unique and every product is complete', () => {
  const ids = PRODUCTS.map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length, 'duplicate product id')
  const categories = CATEGORIES.map((c) => c.id)
  for (const p of PRODUCTS) {
    assert.match(p.id, /^[a-z0-9-]+$/, p.id)
    assert.ok(categories.includes(p.category), `${p.id}: unknown category`)
    assert.ok(Number.isInteger(p.priceSek) && p.priceSek > 0, `${p.id}: bad price`)
    assert.ok(p.description.length > 20, `${p.id}: description too short`)
    assert.ok(p.allergens.length > 0, `${p.id}: list allergens`)
    for (const size of [480, 960]) {
      assert.ok(existsSync(join(ROOT, 'assets/img', `${p.image}-${size}.webp`)), `${p.id}: missing ${size}px image`)
    }
  }
  for (const c of CATEGORIES) assert.ok(PRODUCTS.some((p) => p.category === c.id), `${c.id} is empty`)
  assert.ok(PRODUCTS.some((p) => p.featured), 'the home page needs featured products')
})

test('builder options have unique ids', () => {
  for (const list of [SIZES, FLAVOURS, FINISHES]) {
    assert.equal(new Set(list.map((o) => o.id)).size, list.length)
  }
})

test('every local href/src in the HTML points at a real file', () => {
  for (const page of pages) {
    const html = readFileSync(join(ROOT, page), 'utf8')
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|#)/.test(url)) continue
      const file = url.split(/[?#]/)[0]
      assert.ok(existsSync(join(ROOT, file)), `${page} → ${url} is missing`)
    }
    for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of set.split(',')) {
        const file = candidate.trim().split(' ')[0]
        assert.ok(existsSync(join(ROOT, file)), `${page} → ${file} is missing`)
      }
    }
  }
})

test('every page has one h1, a description, the skip link and its page script', () => {
  for (const page of pages) {
    const html = readFileSync(join(ROOT, page), 'utf8')
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page}: needs exactly one h1`)
    assert.match(html, /<meta name="description" content=".{50,}">/, `${page}: description`)
    assert.match(html, /class="skip-link" href="#main"/, `${page}: skip link`)
    assert.match(html, /<script type="module" src="js\/pages\/[a-z]+\.js">/, `${page}: page script`)
  }
})
