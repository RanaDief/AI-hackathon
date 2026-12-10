/**
 * Small, failure-tolerant wrappers around localStorage (it can be unavailable or full, e.g. in
 * private browsing). Values are JSON; `isValid` guards against stale or tampered data.
 */
export function readStorage<T>(
  key: string,
  isValid: (value: unknown) => value is T,
): T | undefined {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return undefined
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is a convenience in the demo; the app keeps working in memory.
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // See writeStorage.
  }
}
