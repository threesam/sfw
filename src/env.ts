import { defineEnvVars } from '@sveltejs/kit/env'

// An unconfigured integration must not stop the rest of the storefront.
const optional = (value: string | undefined) => value ?? ''

export const variables = defineEnvVars({
  // The Sanity clients run on the server, despite the legacy variable names.
  PUBLIC_SANITY_PROJECT_ID: { schema: optional },
  PUBLIC_SANITY_DATASET: { schema: optional },
  PRINTFUL_API_ENDPOINT: { schema: optional },
  PRINTFUL_PRIVATE_ACCESS_KEY: { schema: optional },
  PRINTFUL_STORE_ID: { schema: optional },
  // Keep Stripe server-only and resolved at build time, as in Kit 2.
  // Unit tests that do not load the payment module run without credentials.
  STRIPE_SECRET_KEY: { static: true, schema: optional },
  SANITY_TOKEN: { schema: optional },
  SENDGRID_API_KEY: { schema: optional },
  SENDGRID_VERIFIED_SENDER: { schema: optional },
  LISTMONK_URL: { schema: optional },
  LISTMONK_LIST_UUID: { schema: optional }
})
