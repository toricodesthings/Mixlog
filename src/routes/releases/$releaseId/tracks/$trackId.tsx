import { createFileRoute } from '@tanstack/react-router'

import { TrackPage } from '#/components/releases/ReleaseTracks'
import { loadTrack, trackHead } from '#/components/releases/loaders'
import { metersSearch } from '#/components/releases/search'

export const Route = createFileRoute('/releases/$releaseId/tracks/$trackId')({
  validateSearch: metersSearch,
  loader: async ({ params, parentMatchPromise }) =>
    loadTrack('released', (await parentMatchPromise).loaderData!, params.trackId),
  head: trackHead,
  component: Track,
})

function Track() {
  return <TrackPage {...Route.useLoaderData()} />
}
