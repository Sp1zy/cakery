import { FINISHES, FLAVOURS, MESSAGE_MAX_LENGTH, SIZES } from '../data/cake-options.js'

/**
 * @typedef {{ size: string, flavour: string, finish: string, message?: string }} CakeConfig
 */

/** Trim, collapse whitespace and cap the length of the message piped on the cake. */
export function cleanMessage(message) {
  return String(message ?? '').replace(/\s+/g, ' ').trim().slice(0, MESSAGE_MAX_LENGTH)
}

/**
 * Look up every option of a config. Returns null if any id is unknown,
 * so a tampered or outdated saved cake can never be priced.
 * @param {CakeConfig} config
 */
export function resolveCake(config) {
  if (!config || typeof config !== 'object') return null
  const size = SIZES.find((s) => s.id === config.size)
  const flavour = FLAVOURS.find((f) => f.id === config.flavour)
  const finish = FINISHES.find((f) => f.id === config.finish)
  if (!size || !flavour || !finish) return null
  return { size, flavour, finish, message: cleanMessage(config.message) }
}

/** Total price of a custom cake in kronor, or null for an invalid config. */
export function priceCake(config) {
  const cake = resolveCake(config)
  return cake ? cake.size.priceSek + cake.flavour.priceSek + cake.finish.priceSek : null
}

/** Stable bag key: the same design added twice becomes one line with quantity 2. */
export function cakeKey(config) {
  const cake = resolveCake(config)
  if (!cake) return null
  return `custom:${cake.size.id}:${cake.flavour.id}:${cake.finish.id}:${encodeURIComponent(cake.message)}`
}

/** One-line description for the bag and the order email. */
export function describeCake(config) {
  const cake = resolveCake(config)
  if (!cake) return ''
  const parts = [cake.flavour.name, cake.finish.name.toLowerCase()]
  if (cake.message) parts.push(`“${cake.message}”`)
  return parts.join(' · ')
}
