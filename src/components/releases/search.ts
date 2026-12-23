import { isId } from '#/server/input'

type Raw = Record<string, unknown>

/** `?meters=<versionId>` opens a version's meters. */
export const metersSearch = (search: Raw): { meters?: string } => (isId(search.meters) ? { meters: search.meters } : {})

/** A release's tracks: `?meters`, and `?add` for Add a track (an EP or album). */
export const tracksSearch = (search: Raw): { meters?: string; add?: true } => ({
  ...metersSearch(search),
  ...(search.add === true ? { add: true as const } : {}),
})

/** `?license=<versionId>` opens a track's license over the Details form; `?artists=<trackId>` its artists. */
export const detailsSearch = (search: Raw): { license?: string; artists?: string } => ({
  ...(isId(search.license) ? { license: search.license } : {}),
  ...(isId(search.artists) ? { artists: search.artists } : {}),
})
