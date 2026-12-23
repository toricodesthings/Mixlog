import { useEffect, useState, type CSSProperties } from 'react'

import { previewUrl } from '../../lib/files'

/** The side of the square the artwork is sampled at, unsmoothed, so its colours aren't averaged into mud first. */
const SAMPLE = 48
const BINS = 24
const BIN = 360 / BINS

/** sRGB (0–255) to OKLCH: [lightness 0–1, chroma, hue in degrees]. */
function oklch(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(a, bb),
    ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  ]
}

const ring = (i: number) => (i + BINS) % BINS
const clampK = (v: number) => Math.max(0, Math.min(1.25, v))
/** 0 below `edge0`, 1 above `edge1`, eased between: how much a share of colour counts toward the room's own k. */
const smoothstep = (edge0: number, edge1: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/** The strongest hue bin with at least 1% of pixels at C ≥ 0.08 (a small, strong colour: a red coat, a neon sign),
 *  for the night's lights when the cover itself is otherwise grey. Its own mean hue, unweighted. */
function spotOf(count: number[], sx: number[], sy: number[], seen: number): number | null {
  let best = -1
  for (let i = 0; i < count.length; i++) if (count[i] / seen >= 0.01 && (best < 0 || count[i] > count[best])) best = i
  return best < 0 ? null : ((Math.atan2(sy[best], sx[best]) * 180) / Math.PI + 360) % 360
}

/**
 * An artwork's colours, as the room's custom properties: `--art-h` (its dominant hue: the accent and the glow),
 * `--art-h2` (a second strong hue, or a neighbour of the first: the sky and the grounds), `--art-k` (how colourful it
 * is, continuous, 0–1.25), and for a cover of two to five tones `--art-h3` (the near hills, which fade from the
 * sky's hue into it), `--art-light-h` (the lamps), `--art-beacon-h` and `--art-mix` (how strong the other tones are
 * beside the first, 0–1: the hills and sky carry them more) and, when the cover is otherwise grey, `--art-spot-h`/`--art-spot-k` (a small strong colour
 * for the night's lights alone). Hue comes from OKLCH hue bins weighted by chroma, so a blue cover with a red stripe
 * reads blue, not purple; `--art-k` follows how much of the cover is actually colourful (`cover`, a smoothstep of its
 * share) and the cover's overall tint (`cast`, the mean OKLab a/b over every opaque pixel), so a grey cover gives a
 * grey room instead of borrowing a hue, and a cover lit in one strong colour stays fully coloured. Only hue and
 * chroma are taken; app.css sets every lightness, so text keeps its contrast whatever the cover. A cover with no
 * dominant hue and no real cast either (noise, a rainbow: colourful everywhere, cancelling out) returns nothing, so
 * the id's hue stands in at full colour.
 */
export function paletteOf(pixels: Uint8ClampedArray): Record<string, string> {
  const weight = new Array<number>(BINS).fill(0)
  const x = new Array<number>(BINS).fill(0)
  const y = new Array<number>(BINS).fill(0)
  const chroma = new Array<number>(BINS).fill(0)
  const count = new Array<number>(BINS).fill(0)
  const spotCount = new Array<number>(BINS).fill(0)
  const spotX = new Array<number>(BINS).fill(0)
  const spotY = new Array<number>(BINS).fill(0)
  let seen = 0
  let coverCount = 0
  let castCount = 0
  let castX = 0
  let castY = 0
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    seen++
    const [L, C, h] = oklch(pixels[i], pixels[i + 1], pixels[i + 2])
    const rad = (h * Math.PI) / 180
    const [cos, sin] = [Math.cos(rad), Math.sin(rad)]
    if (C >= 0.04) coverCount++
    if (C >= 0.08) {
      const bin = Math.floor(h / BIN) % BINS
      spotCount[bin]++
      spotX[bin] += cos
      spotY[bin] += sin
    }
    if (L < 0.12 || L > 0.95) continue
    castX += C * cos
    castY += C * sin
    castCount++
    if (C < 0.04) continue
    const w = C * (1 - Math.abs(L - 0.6))
    const bin = Math.floor(h / BIN) % BINS
    weight[bin] += w
    count[bin]++
    x[bin] += cos * w
    y[bin] += sin * w
    chroma[bin] += C * w
  }
  if (!seen) return { '--art-k': '0' }

  const share = coverCount / seen
  const cover = smoothstep(0.03, 0.3, share)
  const castC = castCount ? Math.hypot(castX, castY) / castCount : 0
  const castH = castCount ? ((Math.atan2(castY, castX) * 180) / Math.PI + 360) % 360 : 0
  const spot = spotOf(spotCount, spotX, spotY, seen)

  const smooth = weight.map((w, i) => weight[ring(i - 1)] * 0.25 + w * 0.5 + weight[ring(i + 1)] * 0.25)
  const total = smooth.reduce((sum, w) => sum + w, 0)
  const mean = total / BINS
  const top = smooth.indexOf(Math.max(...smooth))
  const gap = (a: number, b: number) => Math.min(Math.abs(a - b), BINS - Math.abs(a - b)) * BIN
  // The cover's tones: peaks standing well above the mean (a rainbow's even spread has none), strongest first, each
  // at least 40° from a stronger one, up to five
  const peaks: number[] = []
  for (const i of smooth.map((_, i) => i).sort((a, b) => smooth[b] - smooth[a])) {
    if (peaks.length === 5 || smooth[i] < Math.max(mean * 1.5, smooth[top] * 0.25)) break
    if (smooth[i] >= smooth[ring(i - 1)] && smooth[i] >= smooth[ring(i + 1)] && peaks.every((p) => gap(p, i) >= 40))
      peaks.push(i)
  }
  // A few clear tones (red and green, five swatches) can cancel out like a rainbow, but most of the colour sits in them
  const held = peaks.reduce((sum, p) => sum + weight[ring(p - 1)] + weight[p] + weight[ring(p + 1)], 0)
  const tonal = peaks.length >= 2 && held >= total * 0.6
  // Hues all the way round (noise, a rainbow) cancel out; two strong ones don't, they stand far above the mean.
  const spread = mean
    ? Math.hypot(
        x.reduce((a, b) => a + b, 0),
        y.reduce((a, b) => a + b, 0),
      ) / total
    : 0
  const noDominant = !mean || (!tonal && (smooth[top] < mean * 1.5 || (spread < 0.2 && smooth[top] < mean * 2.5)))

  const withSpot = (props: Record<string, string>, k: number) =>
    k < 0.35 && spot !== null ? { ...props, '--art-spot-h': spot.toFixed(1), '--art-spot-k': '0.75' } : props

  if (noDominant) {
    // Genuinely colourful, all the way round, in no one hue: the title's own colours stand in, at full strength.
    if (share >= 0.3) return {}
    const k = clampK(castC / 0.05)
    return withSpot({ '--art-h': castH.toFixed(1), '--art-h2': castH.toFixed(1), '--art-k': k.toFixed(2) }, k)
  }

  /** The weighted circular mean hue of a bin and its neighbours. */
  const hueAround = (bin: number) => {
    const near = [ring(bin - 1), bin, ring(bin + 1)]
    const sum = (list: number[]) => near.reduce((total, i) => total + list[i], 0)
    return ((Math.atan2(sum(y), sum(x)) * 180) / Math.PI + 360) % 360
  }
  const h = hueAround(top)
  const near = [ring(top - 1), top, ring(top + 1)]
  const c = near.reduce((sum, i) => sum + chroma[i], 0) / near.reduce((sum, i) => sum + weight[i], 0)
  const k = clampK(Math.max((c / 0.12) * cover, castC / 0.05))
  const base = { '--art-h': h.toFixed(1), '--art-k': k.toFixed(2) }
  if (peaks.length < 2) {
    // A small contrasting tone (teal eyes in a red cover) never stands above the mean the first sets, but the eye still
    // sees two colours: at least 1% of the pixels, 90° or more away, it lights the lamps and leaves the sky to the first.
    const share3 = (i: number) => (count[ring(i - 1)] + count[i] + count[ring(i + 1)]) / seen
    const far = smooth.map((_, i) => i).filter((i) => gap(i, top) >= 90)
    const minor = far.length ? far.reduce((a, b) => (share3(b) > share3(a) ? b : a)) : -1
    const props = { ...base, '--art-h2': ((h + 340) % 360).toFixed(1) }
    return withSpot(
      minor >= 0 && share3(minor) >= 0.01 ? { ...props, '--art-light-h': hueAround(minor).toFixed(1) } : props,
      k,
    )
  }

  // The other tones, nearest the accent's hue first. The big quiet areas take the near ones, so the sky and hills drift
  // from the accent instead of clashing with it; the farthest, the accent's counterpoint, is kept to the small lights
  // (echoed in the clouds' lit edges, so it belongs to the sky too), and a middle one to the beacon.
  const arc = (a: number) => Math.min(Math.abs(a - h), 360 - Math.abs(a - h))
  const tones = peaks
    .slice(1)
    .map((p) => ({ h: hueAround(p), r: smooth[p] / smooth[top] }))
    .sort((a, b) => arc(a.h) - arc(b.h))
  const hue = (i: number) => tones[i].h.toFixed(1)
  const last = tones.length - 1
  const props: Record<string, string> = {
    ...base,
    '--art-h2': hue(0),
    '--art-mix': smoothstep(0.25, 0.6, Math.max(...tones.map((t) => t.r))).toFixed(2),
  }
  if (tones.length >= 2) props['--art-h3'] = hue(1)
  if (tones[last].r >= 0.4) props['--art-light-h'] = hue(last)
  if (tones.length >= 3) props['--art-beacon-h'] = hue(last - 1)
  return withSpot(props, k)
}

/** Each artwork's colours, once read. ponytail: one small entry per artwork seen this session, never evicted. */
const palettes = new Map<string, Record<string, string>>()
const reading = new Map<string, Promise<Record<string, string>>>()

/** Reads an artwork's colours once per session (a list's cover calls this as it loads, so opening its release is a
 *  cache hit). A failed decode is forgotten, so the next ask tries again. */
export function readPalette(url: string): Promise<Record<string, string>> {
  const known = palettes.get(url)
  if (known) return Promise.resolve(known)
  let pending = reading.get(url)
  if (!pending) {
    const image = new Image()
    image.src = url
    // Decoded off the main thread first, so drawing it to the sample is a copy, not a decode
    pending = image.decode().then(() => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = SAMPLE
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('no canvas')
      context.imageSmoothingEnabled = false
      context.drawImage(image, 0, 0, SAMPLE, SAMPLE)
      const read = paletteOf(context.getImageData(0, 0, SAMPLE, SAMPLE).data)
      palettes.set(url, read)
      return read
    })
    pending.catch(() => {}).finally(() => reading.delete(url))
    reading.set(url, pending)
  }
  return pending
}

/** The artwork's colours (above), and whether they've settled: read, failed, absent, or 300 ms passed. A failed read
 *  tries once more when the page regains focus. */
function useArtPalette(url: string | null) {
  const [palette, setPalette] = useState<Record<string, string> | null>(() => (url && palettes.get(url)) || null)
  const [settled, setSettled] = useState(() => !url || palettes.has(url))
  const [seen, setSeen] = useState(url)
  if (seen !== url) {
    const known = url ? palettes.get(url) : undefined
    setSeen(url)
    setPalette(known ?? null)
    setSettled(!url || Boolean(known))
  }
  useEffect(() => {
    if (!url || palettes.has(url)) return
    let live = true
    const timer = setTimeout(() => live && setSettled(true), 300)
    const attempt = (retry: boolean) =>
      readPalette(url).then(
        (read) => live && (setPalette(read), setSettled(true)),
        () => {
          if (!live) return
          setSettled(true)
          if (retry) window.addEventListener('focus', () => live && void attempt(false), { once: true })
        },
      )
    void attempt(true)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [url])
  return { palette, settled }
}

/** A release's own hue, stable across visits and a rename: cyan through violet to magenta, the Blue Hour family.
 *  Keyed by id, not title, so a rename never changes the room or the monogram (1.3.0). */
export function idHue(id: string) {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.codePointAt(0)!) | 0
  return 180 + (Math.abs(hash) % 150)
}

/**
 * The room a release's artwork makes (`.art-room` in app.css): its hues and how colourful it is, as custom properties
 * for whatever stands in that room (a release's pages, the listening room). The id's hue stands in until the artwork
 * is read, or when the release has no artwork at all.
 */
export function useRoomStyle(id: string, artworkId: string | null) {
  return useRoom(id, artworkId).style
}

/** The room's style and whether its colours have settled: the scene holds back until they have, so a night never
 *  pops from the stand-in hue to the artwork's. */
export function useRoom(id: string, artworkId: string | null) {
  const { palette, settled } = useArtPalette(artworkId && previewUrl(artworkId))
  const hue = idHue(id)
  return { style: { '--art-h': hue, '--art-h2': hue - 20, '--art-k': 1, ...palette } as CSSProperties, settled }
}
