import { getSettings } from '#lib/utils/sanity/client.ts'
import { error } from '@sveltejs/kit'

export async function load() {
  const settings = await getSettings({ hostname: 'skeletonflowersandwater' })

  if (settings) {
    return {
      body: {
        settings
      }
    }
  }

  throw error(404)
}
