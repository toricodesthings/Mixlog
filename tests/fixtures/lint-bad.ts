// Every rule in tools/oxlint-mixlog.mjs fires here; a test runs oxlint on this file and expects each rule's name.
const save = (id: string) => id

export function loadAndSave(id: string) {
  return save(id)
}

export function persist(id: string) {
  return save(id)
}

// shortcut: no cache
export const cache = new Map<string, string>()
