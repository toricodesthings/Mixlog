import { useCallback, useState } from 'react'

/** The boot screen: on until the page calls `ready`, then leaving until it calls `gone`. */
export function useBoot() {
  const [boot, setBoot] = useState<'on' | 'leaving' | 'off'>('on')
  const ready = useCallback(() => setBoot((b) => (b === 'on' ? 'leaving' : b)), [])
  const gone = useCallback(() => setBoot('off'), [])
  return { boot, ready, gone }
}
