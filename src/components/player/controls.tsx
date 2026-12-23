import { Pause, Play, RotateCcw, RotateCw, Volume1, Volume2, VolumeX } from 'lucide-react'
import type { CSSProperties } from 'react'

import { cn } from '../../lib/utils'
import { Tip } from '../primitives/Tooltip'
import { Transfer } from '../primitives/Transfer'
import { formatLength } from '../releases/browse'
import type { Side } from './ab'
import { readiness, usePlayer, usePlayhead, useVolume } from './Player'

/** The transport's controls, shared by the bar and the listening room, so they look and behave the same everywhere. */

export const clock = (seconds: number) => formatLength(seconds * 1000)

/** While the file is on its way: the download ring around the button's edge, filling as the next seconds arrive, the
 *  arrow coming in. Shared by the transport and a version's own Play, so waiting looks the same everywhere. */
export function Fetching({ side, className }: { side?: Side; className?: string }) {
  return <Transfer direction="down" value={readiness(usePlayhead(side))} className={className} />
}

/** Play or pause what's loaded: the one solid Signal fill in the transport. Waiting on the file, it fetches visibly. */
export function PlayToggle({
  size = 'md',
  className,
  ...rest
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  'data-room-play'?: boolean
}) {
  const { playing, loading, toggle } = usePlayer()
  const box = { sm: 'size-11', md: 'size-10', lg: 'size-16' }[size]
  const icon = size === 'lg' ? 26 : 18
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={loading ? 'Loading. Pause' : playing ? 'Pause' : 'Play'}
      aria-busy={loading}
      {...rest}
      className={cn('accent-fill press flex shrink-0 items-center justify-center rounded-full', box, className)}
    >
      {loading ? (
        <Fetching className="size-[88%] text-current" />
      ) : playing ? (
        <Pause size={icon} aria-hidden="true" fill="currentColor" />
      ) : (
        <Play size={icon} aria-hidden="true" fill="currentColor" className="translate-x-[1.5px]" />
      )}
    </button>
  )
}

/** Back or ahead by `by` seconds (negative is back): the circling arrow with the count inside, as on any player. */
export function SkipButton({ by, size = 'md' }: { by: number; size?: 'md' | 'lg' }) {
  const { skip } = usePlayer()
  const label = `${by < 0 ? 'Back' : 'Ahead'} ${Math.abs(by)} seconds`
  const Icon = by < 0 ? RotateCcw : RotateCw
  return (
    <Tip label={label}>
      <button
        type="button"
        onClick={() => skip(by)}
        aria-label={label}
        className={cn(
          'press relative flex shrink-0 items-center justify-center rounded-full text-ink-soft hover:text-ink',
          size === 'lg' ? 'size-12' : 'size-10',
        )}
      >
        <Icon size={size === 'lg' ? 30 : 24} strokeWidth={1.6} aria-hidden="true" />
        <span
          aria-hidden="true"
          data-numeric
          className={cn('absolute pt-px font-semibold', size === 'lg' ? 'text-[0.59375rem]' : 'text-[0.5rem]')}
        >
          {Math.abs(by)}
        </span>
      </button>
    </Tip>
  )
}

/**
 * The playhead: a native range (keyboard, screen reader and touch for free) with the time either side, in tabular
 * figures so they never jitter while playing. `deck`: one A/B side's, standing in for its unmeasured wave (seeking
 * there listens to it, as the wave does), at the wave's height.
 */
export function Scrubber({ deck, className }: { deck?: Side; className?: string }) {
  const player = usePlayer()
  const { time, duration, buffered } = usePlayhead(deck)
  const share = duration ? time / duration : 0
  const go = (value: number) =>
    deck ? (player.seekTo((value / 1000) * duration, deck), player.listen(deck)) : player.seek(value / 1000)
  return (
    <div className={cn('flex w-full items-center gap-3', deck && 'h-[67.2px]', className)}>
      <span data-numeric className="w-10 shrink-0 text-right text-xs text-ink-muted">
        {clock(time)}
      </span>
      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(share * 1000)}
        disabled={!duration}
        onChange={(event) => go(Number(event.target.value))}
        aria-label={deck ? `${deck.toUpperCase()} · Playhead` : 'Playhead'}
        aria-valuetext={`${clock(time)} of ${clock(duration)}`}
        data-playhead={deck ?? true}
        className="scrubber min-w-0 flex-1"
        style={
          {
            '--fill': `${share * 100}%`,
            '--buffered': `${duration ? (buffered / duration) * 100 : 0}%`,
          } as CSSProperties
        }
      />
      <span data-numeric className="w-10 shrink-0 text-xs text-ink-muted">
        {duration ? clock(duration) : '–:––'}
      </span>
    </div>
  )
}

/** Mute, and the level: louder sounds better, so it's always in reach and always the listener's call. */
export function VolumeControl({ className }: { className?: string }) {
  const { volume, muted, setVolume, setMuted } = useVolume()
  const level = muted ? 0 : volume
  const Icon = level === 0 ? VolumeX : level < 0.5 ? Volume1 : Volume2
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Tip label={muted ? 'Unmute' : 'Mute'}>
        <button
          type="button"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="press flex size-10 items-center justify-center rounded-full text-ink-soft hover:text-ink"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      </Tip>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(level * 100)}
        onChange={(event) => setVolume(Number(event.target.value) / 100)}
        aria-label="Volume"
        className="scrubber w-24"
        style={{ '--fill': `${level * 100}%` } as CSSProperties}
      />
    </div>
  )
}
