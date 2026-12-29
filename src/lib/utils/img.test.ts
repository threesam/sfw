import { expect, test } from 'vitest'
import { mobileCover } from './img'

test('mobile banner and film cards share one resized, format-negotiated cover', () => {
  const src = 'https://cdn.sanity.io/images/demo/production/cover.png?rect=1,2,3,4'
  const cover = new URL(mobileCover(src)!)
  expect(Object.fromEntries(cover.searchParams)).toEqual({
    rect: '1,2,3,4',
    w: '640',
    q: '65',
    auto: 'format',
    fit: 'max'
  })
})

test('missing or externally hosted covers keep the existing fallback behavior', () => {
  expect(mobileCover(null)).toBeUndefined()
  expect(mobileCover('/cover.jpg')).toBe('/cover.jpg')
})
