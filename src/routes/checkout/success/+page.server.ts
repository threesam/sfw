import { getPaidOrder } from '#lib/utils/stripe.ts'

export async function load({ url }: { url: URL }) {
  return { order: await getPaidOrder(url.searchParams.get('session_id')) }
}
