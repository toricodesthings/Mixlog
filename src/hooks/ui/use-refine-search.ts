import { useNavigate } from '@tanstack/react-router'

/** Writes a list's browse state to the URL. Refining replaces the entry (typing shouldn't flood Back); pass
 *  `replace: false` when opening a dialog, so Back closes it. */
export function useRefineSearch<T>(parse: (search: Record<string, unknown>) => T) {
  const navigate = useNavigate()
  return (next: Partial<T>, replace = true) =>
    void navigate({
      to: '.',
      search: (prev: Record<string, unknown>) => parse({ ...prev, ...next }) as never,
      replace,
      resetScroll: false,
    })
}
