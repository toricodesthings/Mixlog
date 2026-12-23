import { createFileRoute, getRouteApi } from '@tanstack/react-router'

import { ReleaseTracks } from '#/components/releases/ReleaseTracks'
import { tracksSearch } from '#/components/releases/search'

const release = getRouteApi('/upcoming/$releaseId')

export const Route = createFileRoute('/upcoming/$releaseId/tracks/')({
  validateSearch: tracksSearch,
  component: Part,
})

function Part() {
  return <ReleaseTracks {...release.useLoaderData()} />
}
