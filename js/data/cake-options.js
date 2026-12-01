/**
 * Options for the custom cake builder. Prices are added together:
 * total = size + flavour + finish.
 * The colours drive the live SVG preview on builder.html.
 */

export const SIZES = [
  { id: 'petite', name: '1-tier Petite', tiers: 1, priceSek: 495, serves: '8–12' },
  { id: 'celebration', name: '2-tier Celebration', tiers: 2, priceSek: 1195, serves: '20–30' },
  { id: 'grand', name: '3-tier Grand', tiers: 3, priceSek: 2495, serves: '50–70' },
]

export const FLAVOURS = [
  {
    id: 'chocolate',
    name: 'Belgian chocolate',
    detail: 'Fudge sponge, dark ganache',
    priceSek: 0,
    sponge: '#6b3f2a',
    filling: '#3a2016',
  },
  {
    id: 'vanilla-raspberry',
    name: 'Vanilla & raspberry',
    detail: 'Vanilla bean sponge, raspberry jam',
    priceSek: 75,
    sponge: '#f1dcae',
    filling: '#c8385e',
  },
  {
    id: 'salted-caramel',
    name: 'Salted caramel',
    detail: 'Brown-butter sponge, caramel, praline',
    priceSek: 125,
    sponge: '#d9a86c',
    filling: '#8a4b1c',
  },
]

export const FINISHES = [
  { id: 'naked', name: 'Naked', detail: 'Scraped buttercream & greenery', priceSek: 0 },
  { id: 'gold', name: 'Gold leaf', detail: 'Smooth white with edible gold', priceSek: 250 },
  { id: 'floral', name: 'Floral cascade', detail: 'Hand-made sugar flowers', priceSek: 450 },
]

export const MESSAGE_MAX_LENGTH = 30

export const DEFAULT_CAKE = { size: 'petite', flavour: 'chocolate', finish: 'naked', message: '' }
