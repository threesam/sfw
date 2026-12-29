import { error } from '@sveltejs/kit'
import { getProject } from '#lib/utils/sanity/client.ts'
import type { RouteParams } from './$types'

export async function load({ params }: { params: RouteParams }) {
  const { handle } = params
  const project = await getProject({ handle })

  if (project) {
    return {
      body: {
        project
      }
    }
  }

  throw error(404)
}
