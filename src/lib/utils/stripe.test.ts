import { beforeEach, describe, expect, it, vi } from 'vitest'

const retrieve = vi.hoisted(() => vi.fn())
vi.mock('$app/env/private', () => ({ STRIPE_SECRET_KEY: 'sk_test_x' }))
vi.mock('./printful', () => ({ getId: vi.fn() }))
vi.mock('stripe', () => ({
  default: class {
    checkout = { sessions: { retrieve } }
  }
}))

import { getPaidOrder } from './stripe'

describe('getPaidOrder', () => {
  beforeEach(() => retrieve.mockReset())

  it('returns the amount in dollars for a paid session', async () => {
    retrieve.mockResolvedValue({ payment_status: 'paid', amount_total: 5000, currency: 'usd' })
    expect(await getPaidOrder('cs_1')).toEqual({ value: 50, currency: 'USD' })
  })

  it('is null when unpaid or unknown to Stripe', async () => {
    retrieve.mockResolvedValueOnce({ payment_status: 'unpaid' })
    expect(await getPaidOrder('cs_1')).toBeNull()
    retrieve.mockRejectedValueOnce(new Error('No such session'))
    expect(await getPaidOrder('cs_1')).toBeNull()
  })

  it('never asks Stripe about something that is not a session id', async () => {
    expect(await getPaidOrder(null)).toBeNull()
    expect(await getPaidOrder('nope')).toBeNull()
    expect(retrieve).not.toHaveBeenCalled()
  })
})
