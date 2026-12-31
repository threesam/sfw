import Stripe from 'stripe'
import { STRIPE_SECRET_KEY } from '$app/env/private'
import { getId } from './printful'
import type { PrintfulProduct } from '#types'

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2026-08-26.dahlia'
})

type CheckoutLineItem = NonNullable<Stripe.Checkout.SessionCreateParams['line_items']>[number]

export async function getAllProducts() {
  return await stripe.products.list({ active: true, limit: 100 })
}

export async function createCheckoutSession({
  items = [] as (PrintfulProduct & { quantity: number })[],
  origin = '',
  pathname = '/'
}) {
  const { data: allProducts } = await getAllProducts()

  const lineItems: CheckoutLineItem[] = []

  allProducts.forEach((p) => {
    const item = items.find((item) => p.id.split('_')[2] === item.external_id)

    if (item) {
      lineItems.push({
        quantity: item.quantity,
        adjustable_quantity: { enabled: true },
        price: p.default_price as string | undefined
      })
    }
  })

  return stripe.checkout.sessions.create({
    allow_promotion_codes: true,
    cancel_url: origin + pathname,
    line_items: lineItems,
    mode: 'payment',
    shipping_address_collection: {
      allowed_countries: ['US']
    },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
  })
}

/** What was paid, or null when Stripe does not know the session or it is unpaid. */
export async function getPaidOrder(sessionId: string | null) {
  if (!sessionId?.startsWith('cs_')) return null
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.payment_status === 'unpaid') return null
    return {
      value: (session.amount_total ?? 0) / 100,
      currency: (session.currency ?? 'usd').toUpperCase()
    }
  } catch {
    return null
  }
}

export async function upsertProduct({ product }: { product: PrintfulProduct }) {
  const { data: allProducts } = await getAllProducts()
  // loop through variants and upsert to stripe
  const variants = await Promise.all(
    product?.variants?.map((variant) => {
      // check if product already exists
      const productExists = allProducts.find((p) => p.id === getId({ product, variant }))

      // if it exists, update it
      if (productExists) {
        return stripe.products.update(getId({ product, variant }), {
          name: variant.name,
          images: product.thumbnail_url ? [product.thumbnail_url] : []
        })
      }

      // otherwise create a new one
      return stripe.products.create({
        active: false,
        id: getId({ product, variant }),
        name: variant.name,
        images: product.thumbnail_url ? [product.thumbnail_url] : [],
        default_price_data: {
          currency: variant.currency,
          // Round: Stripe wants an integer number of cents, and float maths does
          // not give one for plenty of ordinary prices (19.99 * 100 is
          // 1998.9999999999998, 0.29 * 100 is 28.999999999999996). Today's
          // catalogue is whole dollars so this has not bitten yet, but the first
          // .99 price would either be rejected or lose a cent.
          unit_amount: Math.round(+variant.retail_price * 100)
        }
      })
    })
  )

  return { variants }
}

export async function deleteProduct({ id }: { id: string }) {
  // parent product id
  const { data: allProducts } = await getAllProducts()

  // return products that include parent product id
  const productsToDelete = allProducts.filter((p) => p.id.split('_')[1] === id)

  // loop through products, set to inactive
  for (const p of productsToDelete) {
    await stripe.products.update(p.id, { active: false })
  }

  return {
    message: 'Product(s) set to inactive'
  }
}
