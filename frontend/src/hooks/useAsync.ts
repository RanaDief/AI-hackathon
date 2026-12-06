import { useCallback, useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | undefined
  error: Error | undefined
  isLoading: boolean
  reload: () => void
}

/** Runs an async loader on mount (and on `reload()`), tracking loading and error state. */
export function useAsync<T>(loader: () => Promise<T>): AsyncState<T> {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<Error>()
  const [isLoading, setIsLoading] = useState(true)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let isCancelled = false
    loader()
      .then((result) => {
        if (isCancelled) return
        setData(result)
        setError(undefined)
      })
      .catch((err: unknown) => !isCancelled && setError(err as Error))
      .finally(() => !isCancelled && setIsLoading(false))
    return () => {
      isCancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loader identity is not stable
  }, [reloadToken])

  const reload = useCallback(() => {
    setIsLoading(true)
    setReloadToken((token) => token + 1)
  }, [])

  return { data, error, isLoading, reload }
}
