import { describe, expect, it } from 'vitest'

import { sqlite } from '../../support/cloudflare-workers'
import { call } from '../../support/start'
import {
  addTrack,
  createRelease,
  getRelease,
  listUpcoming,
  moveToUpcoming,
  shipRelease,
  unshipRelease,
} from '#/server/releases'
import { createArtist } from '#/server/artists'
import { getProfile, getSettings, saveDefaultArtist, saveDisplayName, saveKeepDays } from '#/server/settings'
import { erasePruned } from '#/server/versions'

// How long what didn't ship is kept, from Settings through Move to Releases, Move back and the cleanup cron.
async function releaseWithTwoMasters() {
  const {
    id,
    trackIds: [t],
  } = await call(createRelease, { title: crypto.randomUUID(), format: 'single', tracks: [] })
  sqlite.exec(`INSERT INTO versions (id, track_id, kind, number, r2_key, filename, content_type, size) VALUES
    ('${t}-1', '${t}', 'master', 1, 'k-${t}-1', 'a.mp3', 'audio/mpeg', 1), ('${t}-2', '${t}', 'master', 2, 'k-${t}-2', 'a.wav', 'audio/wav', 1);
    INSERT INTO current_pins (version_id, track_id, kind) VALUES ('${t}-2', '${t}', 'master')`)
  return { id, old: `${t}-1` }
}
const pruned = (id: string) =>
  sqlite.prepare('SELECT pruned_at FROM versions WHERE id = ?').get(id) as { pruned_at: string | null } | undefined
const age = (id: string, days: number) =>
  sqlite.exec(
    `UPDATE versions SET pruned_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-${days} days') WHERE id = '${id}'`,
  )
const DAY = 86_400_000

describe('keep after release', () => {
  it('is two weeks until chosen, and takes only the offered choices', async () => {
    expect(await call(getSettings)).toMatchObject({ keepDays: 14 })
    await expect(call(saveKeepDays, 3)).rejects.toThrow(/a week, two weeks, a month, or always/)
    await call(saveKeepDays, 30)
    expect(await call(getSettings)).toMatchObject({ keepDays: 30 })
  })

  it('a week: pruned versions are erased after it, and the release can’t move back', async () => {
    await call(saveKeepDays, 7)
    const { id, old } = await releaseWithTwoMasters()
    await shipRelease(id, '2026-10-01')
    age(old, 6)
    expect(await erasePruned()).toBe(0)
    age(old, 8)
    expect(await erasePruned()).toBe(1)
    expect(pruned(old)).toBeUndefined()
    await expect(unshipRelease(id, Date.now() + 8 * DAY)).rejects.toThrow(/erased/)
  })

  it('always: what didn’t ship is set aside but never erased, and it can move back any time', async () => {
    await call(saveKeepDays, null)
    const { id, old } = await releaseWithTwoMasters()
    await shipRelease(id, '2026-10-01')
    age(old, 400)
    expect((await call(getSettings)).setAside).toHaveLength(1)
    expect(await erasePruned()).toBe(0)
    await unshipRelease(id, Date.now() + 365 * DAY)
    await expect(call(moveToUpcoming, id)).rejects.toThrow(/already in Upcoming/)
  })
})

describe('profile', () => {
  it('has no name and no face until given, then keeps both; a blank name clears it', async () => {
    expect(await call(getProfile)).toEqual({ name: null, email: null, face: null })
    await call(saveDisplayName, '  Kai Lark ')
    const { id } = await call(createArtist, { name: 'Kai', role: null })
    await call(saveDefaultArtist, id)
    expect(await call(getProfile)).toMatchObject({
      name: 'Kai Lark',
      face: { id, name: 'Kai', profile_image_url: null },
    })
    await call(saveDisplayName, '   ')
    expect((await call(getProfile)).name).toBeNull()
    await expect(call(saveDisplayName, 'x'.repeat(101))).rejects.toThrow('100 characters')
  })
})

const onTrack = (trackId: string) =>
  sqlite.prepare('SELECT artist_id, role FROM track_artists WHERE track_id = ?').all(trackId)

describe('the default artist', () => {
  it('starts every new track with them, unless the dialog says otherwise', async () => {
    const { id: shep } = await call(createArtist, { name: 'Shep', role: 'Artist' })
    const { id: guest } = await call(createArtist, { name: 'Guest', role: null })
    await call(saveDefaultArtist, shep)
    expect((await call(getSettings)).defaultArtist).toBe(shep)

    const ep = await call(createRelease, { title: 'Two', format: 'ep', tracks: ['A', 'B'] })
    for (const t of ep.trackIds) expect(onTrack(t)).toEqual([{ artist_id: shep, role: 'artist' }])
    const { id: third } = await call(addTrack, { releaseId: ep.id, title: 'C' })
    expect(onTrack(third)).toEqual([{ artist_id: shep, role: 'artist' }])

    const picked = await call(createRelease, { title: 'Guest Spot', format: 'single', tracks: [], artistId: guest })
    expect(onTrack(picked.trackIds[0])).toEqual([{ artist_id: guest, role: 'artist' }])
    const none = await call(createRelease, { title: 'Alone', format: 'single', tracks: [], artistId: null })
    expect(onTrack(none.trackIds[0])).toEqual([])

    // The list's cards carry each release's main artists, once each
    expect((await call(listUpcoming)).find((r) => r.id === ep.id)?.artists.map((a) => a.name)).toEqual(['Shep'])
    expect((await call(getRelease, ep.id)).release.id).toBe(ep.id)

    await call(saveDefaultArtist, null)
    expect((await call(getSettings)).defaultArtist).toBeNull()
  })
})
