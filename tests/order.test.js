import { test } from 'node:test'
import assert from 'node:assert/strict'
import { earliestPickup, formatDay, orderMailto, orderText, pickupDateError, shopDate, validateOrder } from '../js/lib/order.js'

// 2026-12-07 is a Monday.
const at = (iso) => new Date(iso)

test('uses the date in Malmö, not the visitor’s time zone', () => {
  assert.equal(shopDate(at('2026-12-07T23:30:00Z')), '2026-12-08') // 00:30 in Malmö
})

test('earliest pickup is 2 days ahead, skipping Sunday and Monday', () => {
  assert.equal(earliestPickup(at('2026-12-07T10:00:00+01:00')), '2026-12-09') // Mon → Wed
  assert.equal(earliestPickup(at('2026-12-10T10:00:00+01:00')), '2026-12-12') // Thu → Sat
  assert.equal(earliestPickup(at('2026-12-11T10:00:00+01:00')), '2026-12-15') // Fri → (Sun, Mon closed) → Tue
  assert.equal(earliestPickup(at('2026-12-13T10:00:00+01:00')), '2026-12-15') // Sun → Tue
})

test('pickup date rules', () => {
  const now = at('2026-12-07T10:00:00+01:00')
  assert.equal(pickupDateError('', now), 'required')
  assert.equal(pickupDateError('2026-02-30', now), 'invalid')
  assert.equal(pickupDateError('2026-12-08', now), 'too-soon')
  assert.equal(pickupDateError('2026-12-13', now), 'closed') // Sunday
  assert.equal(pickupDateError('2026-12-14', now), 'closed') // Monday
  assert.equal(pickupDateError('2027-06-01', now), 'too-late')
  assert.equal(pickupDateError('2026-12-09', now), null)
})

const valid = { name: 'Sara Ek', email: 'sara@example.com', phone: '070-123 45 67', pickupDate: '2026-12-09', pickupTime: '10:30', notes: '' }

test('a complete form has no errors', () => {
  assert.deepEqual(validateOrder(valid, at('2026-12-07T10:00:00+01:00')), {})
})

test('each field gets a clear message', () => {
  const errors = validateOrder({ name: ' ', email: 'sara@', phone: 'call me', pickupDate: '2026-12-08', pickupTime: '15:00' }, at('2026-12-07T10:00:00+01:00'))
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'name', 'phone', 'pickupDate', 'pickupTime'])
  assert.match(errors.pickupDate, /Wednesday 9 December/)
})

test('order text lists lines, total and pickup; mailto is URL-encoded', () => {
  const lines = [{ qty: 2, name: 'Munamii Mint', detail: 'Cupcake', lineTotal: 90 }, { qty: 1, name: 'Custom 1-tier Petite cake', detail: 'Belgian chocolate · naked', lineTotal: 495 }]
  const text = orderText(lines, valid)
  assert.match(text, /- 2 × Munamii Mint \(Cupcake\): 90 kr/)
  assert.match(text, /Estimated total: 585 kr/)
  assert.match(text, /Pickup: Wednesday 9 December at 10:30/)
  assert.doesNotMatch(text, /\u00a0/)
  const href = orderMailto(lines, valid)
  assert.ok(href.startsWith('mailto:orders@munamii-cakery.example?subject='))
  assert.ok(!href.includes(' '))
  assert.equal(formatDay('2026-12-12'), 'Saturday 12 December')
})

test('an empty bag becomes a question-only email', () => {
  assert.match(orderText([], valid), /No items — question only/)
})
