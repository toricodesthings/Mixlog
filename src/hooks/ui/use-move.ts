import { useState } from 'react'

/** A move between Upcoming and Releases: where it stands, and why it failed. `fallback` speaks for a bare error. */
export function useMove() {
  const [state, setState] = useState<{ status: 'idle' | 'moving' } | { status: 'failed'; message: string }>({
    status: 'idle',
  })
  const run = async (task: () => Promise<unknown>, fallback: string) => {
    setState({ status: 'moving' })
    try {
      await task()
    } catch (error) {
      setState({ status: 'failed', message: (error instanceof Error && error.message) || fallback })
    }
  }
  return { state, run }
}
