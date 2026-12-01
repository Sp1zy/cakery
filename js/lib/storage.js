/**
 * Saves the bag in localStorage so it survives page changes and reloads,
 * and keeps open tabs in sync. Everything read back goes through sanitizeBag.
 */
import { sanitizeBag } from './bag.js'

export const BAG_KEY = 'munamii-bag-v1'

export function loadBag(storage = globalThis.localStorage) {
  try {
    return sanitizeBag(JSON.parse(storage?.getItem(BAG_KEY) ?? '[]'))
  } catch {
    return [] // corrupted JSON or storage disabled (private mode)
  }
}

export function saveBag(bag, storage = globalThis.localStorage) {
  try {
    storage?.setItem(BAG_KEY, JSON.stringify(bag))
  } catch {
    /* storage full or disabled: the bag still works for this page view */
  }
}
