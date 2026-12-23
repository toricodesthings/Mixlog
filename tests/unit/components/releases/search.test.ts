import { describe, expect, it } from 'vitest'

import { detailsSearch, tracksSearch } from '#/components/releases/search'

describe('release route search', () => {
  it('keeps only well-formed ids and a real add flag', () => {
    const id = crypto.randomUUID()
    expect(tracksSearch({ meters: id, add: true, x: 1 })).toEqual({ meters: id, add: true })
    expect(tracksSearch({ meters: '../nope', add: 'true' })).toEqual({})
    expect(detailsSearch({ license: id, artists: 7 })).toEqual({ license: id })
  })
})
