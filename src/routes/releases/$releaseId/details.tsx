import { createFileRoute, getRouteApi } from '@tanstack/react-router'

import { ReleaseDetailsForm } from '#/components/releases/ReleaseDetailsForm'
import { detailsSearch } from '#/components/releases/search'

const release = getRouteApi('/releases/$releaseId')

export const Route = createFileRoute('/releases/$releaseId/details')({
  validateSearch: detailsSearch,
  component: Part,
})

function Part() {
  return <ReleaseDetailsForm {...release.useLoaderData()} />
}
