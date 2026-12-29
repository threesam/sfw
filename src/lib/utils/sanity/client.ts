import { createClient } from '@sanity/client'
import { PUBLIC_SANITY_DATASET, PUBLIC_SANITY_PROJECT_ID } from '$app/env/private'
import type { Project, SiteSettings } from '#types'

const client = createClient({
  projectId: PUBLIC_SANITY_PROJECT_ID,
  dataset: PUBLIC_SANITY_DATASET,
  apiVersion: '2021-10-21',
  // Read path for every visitor request. The live API is metered and starts
  // returning 402 once the plan's request quota is hit, which took this site
  // down; the CDN has its own far larger allowance. Published content only,
  // no token, so the CDN is the right endpoint here.
  useCdn: true
})

export async function getProject({ handle }: { handle: string }): Promise<Project | null> {
  return await client.fetch<Project | null>(
    `*[_type == "project" && slug.current == $handle][0]{
      ...,
      title,
      description,
      body,
      status,
      "image": {
        "src": image.asset->url,
        "alt": image.alt,
        "caption": image.caption,
        "color": image.asset->metadata.palette.lightVibrant.background,
      },
      "links": links[]{
        title,
        href
      },
      "color": image.asset->metadata.palette.lightVibrant.background,
      "cast": cast[]{
        castname,
        "name": person->name,
        "link": person->link
      },
      "crew": crew[]{
        "role": role->title,
        "name": person->name,
        "link": person->link
      },
      "posters": posters[]{
        "src": asset->url,
        "alt": alt,
        "caption": caption,
      }
    }`,
    {
      handle
    }
  )
}

export async function getAllProjects(): Promise<Project[]> {
  return await client.fetch<Project[]>(`*[_type == "project"]{
    _id,
    _updatedAt,
    isFeatured,
    title,
    description,
    status,
    "slug": slug.current,
    "image": {
      "src": image.asset->url,
      "alt": image.alt,
      "caption": image.caption,
      "color": image.asset->metadata.palette.lightVibrant.background,
    },
    "posters": posters[].asset->{url}
  }`)
}

export async function getSettings({
  hostname
}: {
  hostname: string
}): Promise<SiteSettings | null> {
  return await client.fetch<SiteSettings | null>(
    `*[_type == "siteSettings" && hostname == $hostname][0]{
      title,
      description,
      body,
      "links": links[]{
        title,
        href
      },
      image{asset->{url}},
      "icons": icons[].asset->{
        "src": url,
        alt,
        caption
      },
      founders[]->{
        name,
        link,
        image{asset->{url}}
      }
    }`,
    {
      hostname
    }
  )
}
