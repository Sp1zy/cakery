/**
 * The bakery's menu. Every page renders products from this one list:
 * add an object here and it shows up on the menu (and on the home page if `featured`).
 *
 * image: base path under assets/img/ — the site loads `${image}-480.webp` and `${image}-960.webp`.
 * priceSek: whole kronor.
 */

/** @typedef {'cupcakes' | 'celebration' | 'wedding'} CategoryId */
/** @typedef {'gluten' | 'egg' | 'milk' | 'nuts'} Allergen */
/**
 * @typedef {object} Product
 * @property {string} id
 * @property {string} name
 * @property {CategoryId} category
 * @property {number} priceSek
 * @property {string} image
 * @property {string} description
 * @property {Allergen[]} allergens
 * @property {string} [serves]
 * @property {boolean} [featured]
 */

/** @type {{ id: CategoryId, label: string, blurb: string }[]} */
export const CATEGORIES = [
  { id: 'cupcakes', label: 'Cupcakes', blurb: 'Baked every morning. Priced per cupcake.' },
  { id: 'celebration', label: 'Celebration cakes', blurb: 'Birthdays, graduations, Tuesdays. Serves 8–12.' },
  { id: 'wedding', label: 'Wedding cakes', blurb: 'Tiered showpieces. We confirm every detail with you before baking.' },
]

/** @type {Product[]} */
export const PRODUCTS = [
  // Cupcakes
  {
    id: 'munamii-mint',
    name: 'Munamii Mint',
    category: 'cupcakes',
    priceSek: 45,
    image: 'menu/munamii-mint',
    description: 'Our signature: vanilla sponge, fresh-mint buttercream and a sprinkle collar.',
    allergens: ['gluten', 'egg', 'milk'],
    featured: true,
  },
  {
    id: 'candy-swirl',
    name: 'Candy Swirl',
    category: 'cupcakes',
    priceSek: 45,
    image: 'menu/candy-swirl',
    description: 'Blueberry-vanilla sponge with a two-tone rose swirl of teal and lilac buttercream.',
    allergens: ['gluten', 'egg', 'milk'],
  },
  {
    id: 'honey-vanilla',
    name: 'Honey Vanilla',
    category: 'cupcakes',
    priceSek: 45,
    image: 'menu/honey-vanilla',
    description: 'Madagascar vanilla sponge sweetened with Skåne wildflower honey.',
    allergens: ['gluten', 'egg', 'milk'],
  },
  {
    id: 'double-chocolate',
    name: 'Double Chocolate',
    category: 'cupcakes',
    priceSek: 49,
    image: 'menu/double-chocolate',
    description: 'Dark chocolate sponge, milk-chocolate whipped ganache and fresh blueberries.',
    allergens: ['gluten', 'egg', 'milk'],
    featured: true,
  },
  {
    id: 'cookies-cream',
    name: 'Cookies & Cream',
    category: 'cupcakes',
    priceSek: 49,
    image: 'menu/cookies-cream',
    description: 'Cocoa sponge with a cream-cheese swirl and crushed cookie crumble.',
    allergens: ['gluten', 'egg', 'milk'],
  },
  {
    id: 'salted-caramel',
    name: 'Salted Caramel Pretzel',
    category: 'cupcakes',
    priceSek: 52,
    image: 'menu/salted-caramel',
    description: 'Caramel sponge with a soft caramel centre, topped with a salted pretzel.',
    allergens: ['gluten', 'egg', 'milk'],
  },
  {
    id: 'hazelnut-crunch',
    name: 'Hazelnut Crunch',
    category: 'cupcakes',
    priceSek: 55,
    image: 'menu/hazelnut-crunch',
    description: 'Chocolate-hazelnut sponge, praline buttercream and roasted hazelnut crunch.',
    allergens: ['gluten', 'egg', 'milk', 'nuts'],
  },

  // Celebration cakes
  {
    id: 'simply-white',
    name: 'Simply White',
    category: 'celebration',
    priceSek: 495,
    image: 'menu/simply-white',
    description: 'Vanilla bean sponge, lemon curd and textured white buttercream. Quietly perfect.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '8–10',
  },
  {
    id: 'chocolate-berry',
    name: 'Chocolate Berry',
    category: 'celebration',
    priceSek: 595,
    image: 'menu/chocolate-berry',
    description: 'Three layers of chocolate fudge sponge crowned with fresh berries.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '10–12',
    featured: true,
  },
  {
    id: 'strawberry-naked',
    name: 'Strawberry Meadow',
    category: 'celebration',
    priceSek: 625,
    image: 'menu/strawberry-naked',
    description: 'Naked vanilla sponge, strawberry jam and whipped cream, finished with chamomile flowers.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '10–12',
  },
  {
    id: 'pink-strawberry',
    name: 'Pink Strawberry',
    category: 'celebration',
    priceSek: 645,
    image: 'menu/pink-strawberry',
    description: 'Strawberry sponge with white-chocolate shards and pink buttercream rosettes.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '10–12',
  },

  // Wedding cakes
  {
    id: 'blue-garden',
    name: 'Blue Garden',
    category: 'wedding',
    priceSek: 2995,
    image: 'menu/blue-garden',
    description: 'Two tiers in powder-blue lace with hand-piped sugar roses.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '30–40',
  },
  {
    id: 'winter-berry',
    name: 'Winter Berry',
    category: 'wedding',
    priceSek: 3295,
    image: 'menu/winter-berry',
    description: 'Three soft-white tiers with sugared strawberries, blueberries and redcurrants.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '40–50',
  },
  {
    id: 'garden-wedding',
    name: 'Garden Party',
    category: 'wedding',
    priceSek: 3495,
    image: 'menu/garden-wedding',
    description: 'Four ridged tiers with fresh berries, peonies and eucalyptus.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '60–80',
    featured: true,
  },
  {
    id: 'love-story',
    name: 'Love Story',
    category: 'wedding',
    priceSek: 3995,
    image: 'menu/love-story',
    description: 'A storybook cake with a hand-painted silhouette tier and a garden of sugar flowers.',
    allergens: ['gluten', 'egg', 'milk'],
    serves: '60–80',
  },
]

export const ALLERGEN_LABELS = { gluten: 'Gluten', egg: 'Egg', milk: 'Milk', nuts: 'Nuts' }

/** @param {string} id */
export const findProduct = (id) => PRODUCTS.find((p) => p.id === id)
