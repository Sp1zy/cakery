/**
 * The one shared bag for the whole site. Pages call `updateBag(fn)` and
 * `onBagChange(listener)`; saving and cross-tab sync happen here.
 */
import { BAG_KEY, loadBag, saveBag } from '../lib/storage.js'

let bag = loadBag()
const listeners = new Set()

export const getBag = () => bag

export function updateBag(change) {
  bag = change(bag)
  saveBag(bag)
  listeners.forEach((fn) => fn(bag))
}

export function onBagChange(fn) {
  listeners.add(fn)
  fn(bag)
  return () => listeners.delete(fn)
}

// Another tab changed the bag → follow along.
window.addEventListener('storage', (e) => {
  if (e.key !== BAG_KEY) return
  bag = loadBag()
  listeners.forEach((fn) => fn(bag))
})
