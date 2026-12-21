import { unstable_cache } from 'next/cache'
import { CATALOG_TAG, SETTINGS_TAG } from '@/lib/catalog-cache'
import { getStoreSettings, listProducts } from '@/lib/db'
import Storefront from '@/components/Storefront'

const getCachedCatalog = unstable_cache(
  async () => {
    const products = await listProducts({ onlyActive: true })
    return products.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      color: p.color,
      category: p.category,
      description: p.description,
      featured: p.featured,
      price: p.priceCents,
      sale:
        p.salePriceCents !== null && p.salePriceCents < p.priceCents
          ? p.salePriceCents
          : null,
      sizes: p.variants,
      photos: p.photos,
    }))
  },
  ['mi-fitness-catalog-v2'],
  { tags: [CATALOG_TAG] },
)

const getCachedSettings = unstable_cache(
  async () => getStoreSettings(),
  ['mi-fitness-settings-v2'],
  { tags: [SETTINGS_TAG] },
)

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    getCachedCatalog(),
    getCachedSettings(),
  ])

  return <Storefront products={products} settings={settings} />
}
