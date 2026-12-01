import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BAG_KEY, loadBag, saveBag } from '../js/lib/storage.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v }, data }
}

test('round-trips the bag through storage', () => {
  const storage = memoryStorage()
  saveBag([{ key: 'candy-swirl', qty: 2 }], storage)
  assert.deepEqual(loadBag(storage), [{ key: 'candy-swirl', qty: 2 }])
})

test('corrupted or missing storage gives an empty bag instead of crashing', () => {
  assert.deepEqual(loadBag(memoryStorage({ [BAG_KEY]: '{oops' })), [])
  assert.deepEqual(loadBag(null), []) // storage unavailable
  const throwing = { getItem() { throw new Error('denied') }, setItem() { throw new Error('full') } }
  assert.deepEqual(loadBag(throwing), [])
  assert.doesNotThrow(() => saveBag([], throwing))
})
