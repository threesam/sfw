import { getProducts } from '#lib/utils/printful.ts'
import { getAllProjects } from '#lib/utils/sanity/client.ts'
import { error } from '@sveltejs/kit'

export async function load() {
  const [projects, products] = await Promise.all([getAllProjects(), getProducts()])

  if (projects && products) {
    return {
      body: {
        projects,
        // Only the first variant supplies a price and currency for the tiles.
        products: products.map(({ id, name, thumbnail_url, variants }) => ({
          id,
          name,
          thumbnail_url,
          variants: variants
            .slice(0, 1)
            .map(({ retail_price, currency }) => ({ retail_price, currency }))
        }))
      }
    }
  }

  throw error(404)
}
