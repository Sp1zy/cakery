import { DEFAULT_CAKE } from '../data/cake-options.js'
import { PRODUCTS } from '../data/products.js'
import { drawCake } from '../ui/cake-preview.js'
import { createProductDialog, productCard } from '../ui/product-card.js'
import { initSite } from '../ui/site.js'

initSite()

const dialog = createProductDialog()
document.getElementById('featured-grid')?.replaceChildren(
  ...PRODUCTS.filter((p) => p.featured).map((p) => productCard(p, { onDetails: dialog.open })),
)

const teaser = document.getElementById('teaser-cake')
if (teaser) drawCake(teaser, { ...DEFAULT_CAKE, size: 'grand', flavour: 'vanilla-raspberry', finish: 'floral' })
