import { getProducts } from '#lib/utils/printful.ts'
import { getAllProjects } from '#lib/utils/sanity/client.ts'
import { error } from '@sveltejs/kit'

export async function load() {
  const projects = await getAllProjects()
  const products = await getProducts()

  if (projects && products) {
    return {
      body: {
        projects,
        products
      }
    }
  }

  throw error(404)
}
