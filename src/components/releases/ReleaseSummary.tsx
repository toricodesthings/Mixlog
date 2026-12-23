import { Link } from '@tanstack/react-router'
import { Pause, Play } from 'lucide-react'
import { useReducedMotionConfig } from 'framer-motion'
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import { isFinal } from '#/server/files'
import { playOf } from '#/server/lanes'
import { useShellMode } from '../../hooks/ui/use-shell-mode'
import { deviceZone, formatDay, todayIn } from '../../lib/time'
import { cn } from '../../lib/utils'
import { Fetching } from '../player/controls'
import { useListenParam, usePlayer, usePlayhead, type Playable } from '../player/Player'
import { Led } from '../primitives/Led'
import { Meter } from '../primitives/Meter'
import { useHoverSlide } from '../primitives/HoverSlide'
import { useScenePointer } from '../../hooks/ui/use-scene-pointer'
import { frameOf, sceneOf, ZONES } from '../scene/generate'
import { Land } from '../scene/Land'
import { Sky } from '../scene/Sky'
import { MetaLine } from '../shared/MetaLine'
import { ArtworkButton } from './ArtworkButton'
import { dateLabel, formatLength, releaseFacts } from './browse'
import type { ReleaseData } from './loaders'
import { FORMAT_LABEL, releaseLink, sectionOf, trackLink, type Section } from './sections'
import { formatOf, playableOf, stationsOf, versionLabel, type Station } from './stacks'

/**
 * A release at a glance, as its own place rather than a dashboard: a whole night in its artwork's colours (the room is
 * set by ReleaseLayout), the signal path of how far it has come floating in the sky, and on the ground, like a player's now
 * playing, the cover (the way to its artwork), the title, its facts once, Play, and a strip with a segment per track.
 * The tracklist follows below. Every fact appears once on the screen.
 */
export function ReleaseSummary({ release, tracks, versions }: ReleaseData) {
  const { isCompact, isDesktop, mode } = useShellMode()
  const player = usePlayer()
  const frame = frameOf(mode)
  const sceneRef = useRef<HTMLElement>(null)
  // The scene notices the pointer, except while the listening room covers it
  useScenePointer(sceneRef, !useListenParam().open)
  const [artFailure, setArtFailure] = useState<string | null>(null)
  const rowSlide = useHoverSlide()
  const section = sectionOf(release)
  const zone = deviceZone()
  const today = todayIn(zone)
  const rows = tracks.map((track) => {
    // What Play plays: the final, else the newest master, else the newest mix.
    const version = playOf(track.id, versions)
    const playable: Playable | null = version ? playableOf(release, track, version, zone) : null
    return { track, version, playable }
  })
  const first = rows.find((r) => r.playable)?.playable ?? null
  const isLive = (playable: Playable | null) => Boolean(playable && playable.versionId === player.item?.versionId)
  const ownsPlayer = rows.some((r) => isLive(r.playable))
  const day =
    section === 'released'
      ? dateLabel(section, release, zone)
      : release.release_date
        ? `Out ${formatDay(release.release_date, today)}`
        : null

  const stations = stationsOf(section, release, tracks, versions)
  // A single's Summary and its listening room share one night: its own track's. An EP or album keeps the release's.
  const sceneId = release.format === 'single' ? (tracks[0]?.id ?? release.id) : release.id
  const scene = release.format === 'single' ? (tracks[0]?.scene ?? null) : release.scene
  const moonZone = isDesktop ? ZONES.summaryDesktop : ZONES.summaryCompact

  return (
    <>
      <section
        ref={sceneRef}
        aria-labelledby="release-title"
        className={cn(
          'art-scene @container relative isolate flex shrink-0 flex-col overflow-hidden',
          isCompact ? 'min-h-full' : release.format === 'single' ? 'h-full min-h-[42.25rem]' : 'h-full min-h-[43.5rem]',
        )}
      >
        {/* Upper left when the signal path sits right; under it, above the ridges, when it spans the sky */}
        <Sky sceneId={sceneId} fp={scene} zone={moonZone} frame={frame} />

        {/* The signal path floats in the sky on its own glass, so it reads the same over any artwork (under the part tabs, when they float here). */}
        {/* Clear of the header (and the part tabs on compact) floating over the top of the sky */}
        <div
          className={cn(
            'shrink-0',
            isCompact ? 'h-[calc(var(--shell-header-h)+env(safe-area-inset-top)+3.5rem)]' : 'h-(--shell-header-h)',
          )}
        />
        <div className="min-h-2 flex-[0.5]" />
        <SignalPath section={section} releaseId={release.id} stations={stations} />

        <div className="min-h-12 flex-1" />
        {/* The land grows with a tall screen, so the sky never outweighs it; on desktop its box gives way (the peaks
            then rise behind the signal path's glass, never cropped) before the page would scroll, so a scene that fits never scrolls, player bar or not. Below the scene at its
            smallest (42.25rem, 43.5rem with an EP's strip) it stops giving way and scrolls instead */}
        <div
          className={cn(
            'scene-horizon relative',
            isCompact ? 'h-[max(15.625cqw,30dvh)] shrink-0' : 'h-[max(15.625cqw,24dvh)] min-h-28 shrink',
          )}
        >
          <Land
            sceneId={sceneId}
            fp={scene}
            zone={moonZone}
            frame={frame}
            seat
            className="relative block h-full w-full"
          />
        </div>

        {/* Now playing: the cover, the title, its facts once, Play, and (for an EP or album) a strip with a segment per
            track. As much room above as below; the title lines up with the cover's top and Play with its bottom (an EP's strip
            runs taller, so its cover is centred on them). A lit horizon line (its glow's x from the land's hamlet) joins the
            land to the ground with no seam. */}
        <div
          className={cn(
            'scene-ground relative -mt-px flex items-stretch gap-4 px-4 sm:gap-8 sm:px-10',
            isCompact ? 'py-8' : 'py-10',
          )}
          style={
            {
              '--scene-glow-x': `${(sceneOf(sceneId, scene, moonZone, frame).land.glowX / frame) * 100}%`,
            } as CSSProperties
          }
        >
          <div className="flex shrink-0 items-center">
            <ArtworkButton
              releaseId={release.id}
              title={release.title}
              artworkId={release.artwork_id}
              onFailure={setArtFailure}
              size="stage"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <MarqueeTitle title={release.title} />
              {artFailure ? (
                <p role="alert" className="mt-2 text-sm text-feedback-error">
                  {artFailure} Tap the cover to try again.
                </p>
              ) : (
                <MetaLine
                  wrap
                  facts={[...releaseFacts(release, FORMAT_LABEL[release.format]), day]}
                  className="mt-2 text-sm text-ink-soft"
                />
              )}
            </div>
            <div className="flex min-w-0 items-center gap-3">
              {first ? (
                <>
                  <button
                    type="button"
                    onClick={() => (ownsPlayer ? player.toggle() : player.play(first))}
                    aria-label={ownsPlayer && player.playing ? 'Pause' : `Play ${first.title}, ${first.label}`}
                    className="accent-fill press flex size-12 shrink-0 items-center justify-center rounded-full sm:size-14"
                  >
                    {ownsPlayer && player.loading ? (
                      <Fetching className="size-[88%] text-current" />
                    ) : ownsPlayer && player.playing ? (
                      <Pause size={20} aria-hidden="true" />
                    ) : (
                      <Play size={20} aria-hidden="true" className="translate-x-0.5" />
                    )}
                  </button>
                  <span className="min-w-0">
                    {/* A single's track is the release, already named above */}
                    {release.format !== 'single' && (
                      <span className="block truncate text-sm font-medium text-ink">
                        {ownsPlayer && player.item ? player.item.title : first.title}
                      </span>
                    )}
                    <span className="readout block truncate text-ink-muted @6xl:text-xs">
                      {ownsPlayer && player.item ? player.item.label : first.label}
                    </span>
                  </span>
                  <Meter live={ownsPlayer && player.playing} bars={5} className="ml-1 shrink-0" />
                </>
              ) : (
                <span className="readout text-ink-muted">Nothing to play yet</span>
              )}
            </div>
            {/* A single is one track, already Play above; the tracklist below numbers an EP's */}
            {release.format !== 'single' && first && (
              <ol aria-label="Tracks to play" className="flex gap-1.5">
                {rows.map(({ track, version, playable }) => (
                  <li key={track.id} style={{ flexGrow: track.duration_ms || 180_000 }} className="min-w-8 basis-0">
                    <button
                      type="button"
                      disabled={!playable}
                      onClick={() => playable && player.play(playable)}
                      aria-label={
                        playable ? `Play ${track.title}, ${playable.label}` : `${track.title}: nothing to play yet`
                      }
                      className="group flex w-full rounded-md py-2 disabled:cursor-default"
                    >
                      <span
                        aria-hidden="true"
                        className="relative h-1.5 w-full overflow-hidden rounded-full bg-line-strong group-enabled:group-hover:bg-ink-muted/40"
                      >
                        {version && <span className="absolute inset-0 bg-accent/45" />}
                        {isLive(playable) && <SegmentLit />}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* A single's release is its track, so it has no tracklist: Play above is all of it */}
      {release.format !== 'single' && (
        <section aria-labelledby="tracklist" className={cn('px-2 pt-6 sm:px-8', isCompact ? 'pb-6' : 'pb-12')}>
          <h2 id="tracklist" className="readout px-2 pb-2 text-ink-muted">
            Tracklist
          </h2>
          {rows.length === 0 ? (
            <p className="px-2 pb-4 text-sm text-ink-muted">No tracks yet.</p>
          ) : (
            <ol className="relative flex flex-col" {...rowSlide.group}>
              {rowSlide.light}
              {rows.map(({ track, version, playable }, i) => {
                const live = isLive(playable)
                return (
                  <li
                    key={track.id}
                    className="group playhead-sweep flex min-h-14 items-center gap-1 rounded-2xl pr-3"
                    {...rowSlide.row}
                  >
                    {/* The number until you point at it, then Play; the button says what plays. */}
                    <button
                      type="button"
                      disabled={!playable}
                      onClick={() => playable && player.play(playable)}
                      aria-label={
                        playable
                          ? live && player.playing
                            ? `Pause ${track.title}`
                            : `Play ${track.title}, ${playable.label}`
                          : `${track.title}: nothing to play yet`
                      }
                      className="press relative flex size-11 shrink-0 items-center justify-center rounded-full text-accent disabled:cursor-default"
                    >
                      {live ? (
                        player.loading ? (
                          <Fetching className="size-7" />
                        ) : player.playing ? (
                          <Meter live bars={3} />
                        ) : (
                          <Play size={16} aria-hidden="true" />
                        )
                      ) : (
                        <>
                          <span
                            className={cn('readout', playable && 'group-hover:opacity-0 group-focus-within:opacity-0')}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {playable && (
                            <Play
                              size={16}
                              aria-hidden="true"
                              className="absolute opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                            />
                          )}
                        </>
                      )}
                    </button>
                    <Link
                      {...(release.format === 'single'
                        ? releaseLink(section, release.id, 'tracks')
                        : trackLink(section, release.id, track.id))}
                      className="press flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl"
                    >
                      <span className={cn('min-w-0 shrink truncate font-medium', live && 'text-accent')}>
                        {track.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="min-w-6 flex-1 self-center border-b border-dotted border-line-strong"
                      />
                      <span className="readout shrink-0 text-ink-muted">
                        {!version
                          ? 'Nothing yet'
                          : section === 'released'
                            ? `${versionLabel(version, section)} · ${formatOf(version.filename)}`
                            : `${versionLabel(version, section)}${isFinal(version.content_type) ? '' : ' · Test'}`}
                      </span>
                      {track.duration_ms ? (
                        <span data-numeric className="w-12 shrink-0 text-right text-[0.8125rem] text-ink-soft">
                          {formatLength(track.duration_ms)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      )}
    </>
  )
}

/** How far the release has come, as a signal path floating on its own glass in the sky, so it reads the same over any
 *  artwork: each station lit or quietly waiting, each a link to its part, the trace lit from the source for as long as
 *  each station on it is done. Five stations in Upcoming, three in Releases; the glass narrows to fit. */
function SignalPath({ section, releaseId, stations }: { section: Section; releaseId: string; stations: Station[] }) {
  const slide = useHoverSlide()
  const dark = stations.findIndex((s) => !s.lit)
  const reached = dark === -1 ? stations.length - 1 : Math.max(0, dark - 1)
  const inset = `${50 / stations.length}%`
  return (
    <nav aria-labelledby="signal-path" className="px-3 sm:px-10">
      <div
        className={cn(
          'scene-glass glass-edge mx-auto w-full rounded-3xl px-2 pt-4 pb-3 sm:px-5 sm:pt-5',
          stations.length > 3 ? 'max-w-[44rem] @6xl:max-w-[52rem]' : 'max-w-[28rem] @6xl:max-w-[32rem]',
        )}
      >
        <h2 id="signal-path" className="readout mb-3 px-2 text-ink-soft sm:px-1 @6xl:text-xs">
          Signal path
        </h2>
        <ol
          className="relative grid gap-x-1 sm:gap-x-3"
          style={{ gridTemplateColumns: `repeat(${stations.length}, minmax(0, 1fr))` }}
          {...slide.group}
        >
          {slide.light}
          <span aria-hidden="true" className="absolute top-6 h-px bg-line-strong" style={{ left: inset, right: inset }}>
            <span
              className="absolute inset-y-0 left-0 bg-accent shadow-[0_0_8px_var(--accent)]"
              style={{ width: `${(reached / (stations.length - 1)) * 100}%` }}
            />
          </span>
          {stations.map(({ part, icon: Icon, label, fact, lit }) => (
            <li key={label} className="relative min-w-0" {...slide.row}>
              <Link
                {...releaseLink(section, releaseId, part)}
                className="group press flex flex-col items-center gap-1.5 rounded-2xl px-1 pt-1 pb-2 text-center"
              >
                <span
                  className={cn(
                    'relative flex size-10 items-center justify-center rounded-full border bg-room-surface transition-colors',
                    lit
                      ? 'border-accent/60 text-accent glow-accent'
                      : 'border-line-strong text-ink-muted group-hover:border-accent/40 group-hover:text-ink-soft',
                  )}
                >
                  <Icon size={17} aria-hidden="true" />
                  <Led lit={lit} className="absolute -top-1 left-1/2 -translate-x-1/2" />
                </span>
                <span className="font-display text-xs font-semibold text-ink sm:text-sm @6xl:text-[0.9375rem]">
                  {label}
                </span>
                <span className="text-[0.71875rem] leading-tight text-balance text-ink-soft sm:text-[0.78125rem] @6xl:text-sm">
                  {fact}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

/** Music-player pace: 32px a second, a 2.5s rest at each end, each leg on a sine ease (no hard start or stop). */
const MARQUEE_SPEED = 32
const MARQUEE_REST = 2500
const MARQUEE_EASE = 'cubic-bezier(0.37, 0, 0.63, 1)'

/**
 * The Summary's big title on one line. A title too long for it rests, glides to its end, rests and glides back, as a
 * music player's does, its edges fading into the scene (`.title-marquee` in app.css). A mouse over it sends it back
 * to its start from wherever it is and holds it there; leaving starts the cycle again. With reduced motion (Settings
 * or the OS) it stays put, cut with an ellipsis. Measured on resize and once the font lands, so it only moves when
 * it must.
 */
function MarqueeTitle({ title }: { title: string }) {
  const h1 = useRef<HTMLHeadingElement>(null)
  const run = useRef<Animation | null>(null)
  const reduced = Boolean(useReducedMotionConfig())
  const [shift, setShift] = useState(0)
  useLayoutEffect(() => {
    const el = h1.current
    if (!el) return
    // scrollWidth − clientWidth is the hidden part with or without the fade's padding (both sides grow by it)
    const measure = () => setShift(Math.max(0, el.scrollWidth - el.clientWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    // The inline text isn't observable; Outfit arriving late changes its width, so measure again once it has
    let live = true
    void document.fonts.ready.then(() => live && measure())
    return () => ((live = false), observer.disconnect())
  }, [title])
  const moving = shift > 1 && !reduced
  const text = () => h1.current?.firstElementChild ?? null

  /** The cycle, from its start: rest, out, rest, back. The rests are fixed seconds, so the offsets follow the length. */
  const loop = useCallback(() => {
    const el = h1.current?.firstElementChild
    if (!el) return
    const glide = (shift / MARQUEE_SPEED) * 1000
    const total = 2 * (glide + MARQUEE_REST)
    const at = (ms: number) => ms / total
    const end = `${-shift}px 0`
    run.current?.cancel()
    run.current = el.animate(
      [
        { translate: '0 0', offset: 0 },
        { translate: '0 0', offset: at(MARQUEE_REST), easing: MARQUEE_EASE },
        { translate: end, offset: at(MARQUEE_REST + glide) },
        { translate: end, offset: at(2 * MARQUEE_REST + glide), easing: MARQUEE_EASE },
        { translate: '0 0', offset: 1 },
      ],
      { duration: total, iterations: Infinity },
    )
  }, [shift])
  useLayoutEffect(() => {
    if (!moving) return
    loop()
    return () => {
      run.current?.cancel()
      run.current = null
    }
  }, [moving, loop])

  /** Hover: back to the start from where it is on screen (never a jump), quicker the closer it is, then held. */
  const rewind = () => {
    const el = text()
    if (!el || !run.current) return
    const from = getComputedStyle(el).translate
    const x = Math.abs(parseFloat(from) || 0)
    run.current.cancel()
    run.current = el.animate([{ translate: from === 'none' ? '0 0' : from }, { translate: '0 0' }], {
      duration: Math.min(700, 200 + x * 1.2),
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    })
  }
  const enter = (event: PointerEvent) => moving && event.pointerType === 'mouse' && rewind()
  const leave = (event: PointerEvent) => {
    if (!moving || event.pointerType !== 'mouse') return
    // Still on its way back: let it land, then start the cycle, so nothing jumps
    const back = run.current
    if (back && back.playState === 'running' && back.effect?.getTiming().iterations === 1)
      void back.finished.then(
        () => run.current === back && loop(),
        () => {},
      )
    else loop()
  }
  return (
    <h1
      ref={h1}
      id="release-title"
      data-overflow={moving || undefined}
      onPointerEnter={enter}
      onPointerLeave={leave}
      className="title-marquee truncate pb-[0.12em] font-display text-[1.75rem] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-5xl @5xl:text-6xl"
    >
      <span>{title}</span>
    </h1>
  )
}

/** The playing segment's lit part: its own component, so only it re-renders with the playhead. It slides (a transform)
 *  rather than widening, so each frame is composited, not laid out. */
function SegmentLit() {
  const { time, duration } = usePlayhead()
  return (
    <span
      data-playhead
      className="absolute inset-0 bg-accent shadow-[0_0_8px_var(--accent)] [translate:calc((var(--share)-1)*100%)_0]"
      style={{ '--share': duration ? Math.min(1, time / duration) : 0 } as CSSProperties}
    />
  )
}
