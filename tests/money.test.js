import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatSek, formatSurcharge } from '../js/lib/money.js'

const plain = (s) => s.replace(/\s/g, ' ') // Intl uses non-breaking spaces

test('formats whole kronor the Swedish way', () => {
  assert.equal(plain(formatSek(45)), '45 kr')
  assert.equal(plain(formatSek(2495)), '2 495 kr')
})

test('surcharges show + or "Included"', () => {
  assert.equal(formatSurcharge(0), 'Included')
  assert.equal(plain(formatSurcharge(125)), '+125 kr')
})
