import { afterEach, expect, it, vi } from 'vitest'
import { load } from './+page.server'
import { getProducts } from '#lib/utils/printful.ts'

vi.mock('$app/env/private', () => ({
  PRINTFUL_API_ENDPOINT: 'https://printful.test',
  PRINTFUL_PRIVATE_ACCESS_KEY: 'key',
  PRINTFUL_STORE_ID: 'store'
}))

afterEach(() => vi.unstubAllGlobals())

const missing = { code: 404, result: 'Not Found' }
const shirt = {
  code: 200,
  result: { sync_product: { id: 1, name: 'Shirt', thumbnail_url: 't.png' }, sync_variants: [] }
}

function printful(answers: Record<string, unknown>) {
  const request = vi.fn(async (url: string) =>
    Response.json(answers[url.replace('https://printful.test/store/products', '')])
  )
  vi.stubGlobal('fetch', request)
  return request
}

it('loads a product Printful knows', async () => {
  printful({ '/1': shirt })
  expect((await load({ params: { id: '1' } })).body.product.name).toBe('Shirt')
})

it('answers 404 for a product Printful does not have', async () => {
  printful({ '/999': missing })
  await expect(load({ params: { id: '999' } })).rejects.toMatchObject({ status: 404 })
})

it('answers 404 without asking Printful when the id is not a number', async () => {
  const request = printful({})
  await expect(load({ params: { id: '../orders' } })).rejects.toMatchObject({ status: 404 })
  expect(request).not.toHaveBeenCalled()
})

it('does not call a product missing when Printful is failing', async () => {
  printful({ '/1': { code: 429, result: 'Too many requests' } })
  const outcome = await load({ params: { id: '1' } }).catch((e: unknown) => e)
  expect(outcome).not.toMatchObject({ status: 404 })
})

it('leaves a product removed mid-request out of the shop', async () => {
  printful({ '': { code: 200, result: [{ id: 1 }, { id: 999 }] }, '/1': shirt, '/999': missing })
  expect((await getProducts()).map((p) => p.name)).toEqual(['Shirt'])
})
