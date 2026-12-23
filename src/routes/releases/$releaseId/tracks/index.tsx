import { createFileRoute, getRouteApi } from '@tanstack/react-router'

import { ReleaseTracks } from '#/components/releases/ReleaseTracks'
import { tracksSearch } from '#/components/releases/search'

const release = getRouteApi('/releases/$releaseId')

export const Route = createFileRoute('/releases/$releaseId/tracks/')({
  validateSearch: tracksSearch,
  component: Part,
})

function Part() {
  return <ReleaseTracks {...release.useLoaderData()} />
}
