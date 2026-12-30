import { error } from '@sveltejs/kit'
import { getProduct } from '#lib/utils/printful.ts'
import type { RouteParams } from './$types'

export async function load({ params }: { params: RouteParams }) {
  const { id } = params
  const product = /^\d+$/.test(id) ? await getProduct({ id }) : null

  if (product) {
    return {
      body: {
        product
      }
    }
  }

  throw error(404)
}
