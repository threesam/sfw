import { defineEnvVars } from '@sveltejs/kit/env'

// An unconfigured integration must not stop the rest of the storefront.
const optional = (value: string | undefined) => value ?? ''

export const variables = defineEnvVars({
  // The Sanity clients run on the server, despite the legacy variable names.
  PUBLIC_SANITY_PROJECT_ID: {},
  PUBLIC_SANITY_DATASET: {},
  PRINTFUL_API_ENDPOINT: { schema: optional },
  PRINTFUL_PRIVATE_ACCESS_KEY: { schema: optional },
  PRINTFUL_STORE_ID: { schema: optional },
  STRIPE_SECRET_KEY: {},
  SANITY_TOKEN: { schema: optional },
  SENDGRID_API_KEY: { schema: optional },
  SENDGRID_VERIFIED_SENDER: { schema: optional },
  LISTMONK_URL: { schema: optional },
  LISTMONK_LIST_UUID: { schema: optional }
})
