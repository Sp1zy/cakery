import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cakeKey, cleanMessage, describeCake, priceCake, resolveCake } from '../js/lib/cake.js'

const base = { size: 'petite', flavour: 'chocolate', finish: 'naked' }

test('price is size + flavour + finish', () => {
  assert.equal(priceCake(base), 495)
  assert.equal(priceCake({ size: 'grand', flavour: 'salted-caramel', finish: 'floral' }), 2495 + 125 + 450)
})

test('unknown options cannot be priced', () => {
  assert.equal(priceCake({ ...base, size: 'mega' }), null)
  assert.equal(priceCake(null), null)
  assert.equal(resolveCake({ ...base, finish: undefined }), null)
})

test('message is trimmed, whitespace-collapsed and capped at 30 characters', () => {
  assert.equal(cleanMessage('  Happy\n\n birthday  '), 'Happy birthday')
  assert.equal(cleanMessage('x'.repeat(50)).length, 30)
  assert.equal(cleanMessage(undefined), '')
})

test('the same design gives the same bag key; a different message gives another', () => {
  assert.equal(cakeKey(base), cakeKey({ ...base, message: '' }))
  assert.notEqual(cakeKey(base), cakeKey({ ...base, message: 'Grattis!' }))
  assert.equal(cakeKey({ ...base, size: 'nope' }), null)
})

test('description lists flavour, finish and message', () => {
  assert.equal(describeCake({ ...base, message: 'Hej' }), 'Belgian chocolate · naked · “Hej”')
})
