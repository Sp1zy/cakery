import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addToBag, bagLines, bagTotal, countItems, MAX_QTY, removeFromBag, sanitizeBag, setQty } from '../js/lib/bag.js'

const cake = { size: 'celebration', flavour: 'vanilla-raspberry', finish: 'gold', message: 'Grattis Ali' }

test('adding the same product twice merges into one line', () => {
  let bag = addToBag([], 'munamii-mint')
  bag = addToBag(bag, 'munamii-mint', 2)
  assert.deepEqual(bag, [{ key: 'munamii-mint', qty: 3 }])
  assert.equal(countItems(bag), 3)
})

test('unknown products are ignored', () => {
  assert.deepEqual(addToBag([], 'free-cake'), [])
})

test('quantities are clamped to 1–99 and 0 removes the line', () => {
  let bag = addToBag([], 'honey-vanilla', 500)
  assert.equal(bag[0].qty, MAX_QTY)
  bag = setQty(bag, 'honey-vanilla', 0)
  assert.deepEqual(bag, [])
  assert.deepEqual(setQty(addToBag([], 'honey-vanilla'), 'honey-vanilla', 'abc'), [])
})

test('functions never mutate the bag they are given', () => {
  const bag = Object.freeze([Object.freeze({ key: 'munamii-mint', qty: 1 })])
  assert.doesNotThrow(() => {
    addToBag(bag, 'munamii-mint')
    setQty(bag, 'munamii-mint', 5)
    removeFromBag(bag, 'munamii-mint')
  })
})

test('lines and totals come from the menu data, for products and custom cakes', () => {
  let bag = addToBag([], 'double-chocolate', 6) // 49 kr
  bag = addToBag(bag, cake) // 1195 + 75 + 250
  const lines = bagLines(bag)
  assert.equal(lines.length, 2)
  assert.equal(lines[0].lineTotal, 294)
  assert.equal(lines[1].name, 'Custom 2-tier Celebration cake')
  assert.equal(lines[1].unitPrice, 1520)
  assert.equal(bagTotal(bag), 294 + 1520)
})

test('a saved bag is rebuilt safely: bad entries dropped, prices never trusted', () => {
  const raw = [
    { key: 'munamii-mint', qty: 2, priceSek: 1 }, // stored price is ignored
    { key: 'munamii-mint', qty: 1 }, // duplicate → merged
    { key: 'deleted-product', qty: 4 },
    { key: 'honey-vanilla', qty: -3 },
    { cake: { ...cake, finish: 'diamonds' }, qty: 1 }, // invalid option
    { cake, qty: 1, key: 'custom:fake' }, // key is recomputed from the cake
    null,
    'garbage',
  ]
  const bag = sanitizeBag(raw)
  assert.equal(bag.length, 2)
  assert.deepEqual(bag[0], { key: 'munamii-mint', qty: 3 })
  assert.ok(bag[1].key.startsWith('custom:celebration:vanilla-raspberry:gold:'))
  assert.equal(bagTotal(bag), 3 * 45 + 1520)
  assert.deepEqual(sanitizeBag({ not: 'an array' }), [])
})
