/**
 * Pickup rules and the order-request email.
 * The shop is open Tuesday–Saturday 09:00–14:00 and needs 2 days' notice.
 * All dates are calendar dates in Malmö (Europe/Stockholm), as "YYYY-MM-DD".
 */
import { formatSek } from './money.js'

export const SHOP_TZ = 'Europe/Stockholm'
export const NOTICE_DAYS = 2
export const OPEN_WEEKDAYS = [2, 3, 4, 5, 6] // Sun = 0 … Sat = 6
export const PICKUP_TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30']
export const ORDER_EMAIL = 'orders@munamii-cakery.example'

/** Today's date in Malmö, whatever the visitor's time zone. */
export function shopDate(now) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  )
  return `${p.year}-${p.month}-${p.day}`
}

const toUtc = (iso) => new Date(`${iso}T00:00:00Z`)
const toIso = (d) => d.toISOString().slice(0, 10)
const addDays = (iso, n) => {
  const d = toUtc(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return toIso(d)
}
const weekday = (iso) => toUtc(iso).getUTCDay()
const isValidIso = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && toIso(toUtc(iso)) === iso

/** First date that is both ≥ 2 days away and an opening day. */
export function earliestPickup(now) {
  let date = addDays(shopDate(now), NOTICE_DAYS)
  while (!OPEN_WEEKDAYS.includes(weekday(date))) date = addDays(date, 1)
  return date
}

/** Latest bookable date: 3 months ahead keeps the calendar sensible. */
export const latestPickup = (now) => addDays(shopDate(now), 90)

/** @returns {null | 'required' | 'invalid' | 'too-soon' | 'too-late' | 'closed'} */
export function pickupDateError(iso, now) {
  if (!iso) return 'required'
  if (!isValidIso(iso)) return 'invalid'
  if (iso < earliestPickup(now)) return 'too-soon'
  if (iso > latestPickup(now)) return 'too-late'
  if (!OPEN_WEEKDAYS.includes(weekday(iso))) return 'closed'
  return null
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validate the order form. Returns a map of field → message (empty when valid).
 * @param {{ name: string, email: string, phone?: string, pickupDate: string, pickupTime: string }} form
 */
export function validateOrder(form, now) {
  const errors = {}
  if (!form.name?.trim()) errors.name = 'Please tell us your name.'
  if (!form.email?.trim()) errors.email = 'We need an email to confirm your order.'
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'That email address doesn’t look right.'
  if (form.phone?.trim() && !/^\+?[\d\s()-]{6,20}$/.test(form.phone.trim())) {
    errors.phone = 'Use digits only, e.g. 070-123 45 67.'
  }
  const dateError = pickupDateError(form.pickupDate, now)
  if (dateError) {
    errors.pickupDate = {
      required: 'Choose a pickup day.',
      invalid: 'Choose a pickup day.',
      'too-soon': `We need ${NOTICE_DAYS} days’ notice. The earliest pickup is ${formatDay(earliestPickup(now))}.`,
      'too-late': 'We take orders up to 3 months ahead.',
      closed: 'We’re closed Sundays and Mondays. Pick Tuesday–Saturday.',
    }[dateError]
  }
  if (!PICKUP_TIMES.includes(form.pickupTime)) errors.pickupTime = 'Choose a pickup time.'
  return errors
}

/** "2026-12-04" → "Friday 4 December" */
export function formatDay(iso) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(toUtc(iso))
}

/** Plain-text order for the email body (and the copy-to-clipboard fallback). */
export function orderText(lines, form) {
  const total = lines.reduce((s, l) => s + l.lineTotal, 0)
  const rows = lines.map((l) => `- ${l.qty} × ${l.name}${l.detail ? ` (${l.detail})` : ''}: ${formatSek(l.lineTotal)}`)
  return [
    `Order request from ${form.name.trim()}`,
    '',
    ...(rows.length ? [...rows, '', `Estimated total: ${formatSek(total)}`] : ['(No items — question only)']),
    '',
    `Pickup: ${formatDay(form.pickupDate)} at ${form.pickupTime}`,
    `Email: ${form.email.trim()}`,
    ...(form.phone?.trim() ? [`Phone: ${form.phone.trim()}`] : []),
    ...(form.notes?.trim() ? ['', `Notes: ${form.notes.trim()}`] : []),
  ].join('\n').replace(/\u00a0/g, ' ')
}

export function orderMailto(lines, form) {
  const subject = `Order request – ${form.name.trim()} – ${formatDay(form.pickupDate)}`
  return `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(orderText(lines, form))}`
}
