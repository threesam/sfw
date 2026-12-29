import { afterEach, expect, it, vi } from 'vitest'
import { variables } from '../../env'
import { getProducts } from './printful'

vi.mock('$app/env/private', () => ({
  PRINTFUL_API_ENDPOINT: '',
  PRINTFUL_PRIVATE_ACCESS_KEY: '',
  PRINTFUL_STORE_ID: ''
}))

afterEach(() => vi.unstubAllGlobals())

it('allows the app to start without Printful settings', async () => {
  for (const name of [
    'PRINTFUL_API_ENDPOINT',
    'PRINTFUL_PRIVATE_ACCESS_KEY',
    'PRINTFUL_STORE_ID'
  ] as const) {
    expect(await variables[name].schema['~standard'].validate(undefined)).toEqual({ value: '' })
  }
})

it('stops before requesting the shop catalog if Printful is not configured', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  await expect(getProducts()).rejects.toThrow('Printful is not configured')
  expect(request).not.toHaveBeenCalled()
})
