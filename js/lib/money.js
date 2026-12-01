const sek = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK', maximumFractionDigits: 0 })

/** 2495 → "2 495 kr" (Swedish formatting, with non-breaking spaces). */
export const formatSek = (amount) => sek.format(amount)

/** "+75 kr", or "Included" for 0. Used on option cards. */
export const formatSurcharge = (amount) => (amount === 0 ? 'Included' : `+${formatSek(amount)}`)
