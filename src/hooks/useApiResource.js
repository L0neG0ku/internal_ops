import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Load something from the API and keep it in sync with its inputs.
 *
 *   const { data, meta, loading, error, reload } = useApiResource(
 *     (signal) => ops.listDaycares({ page }, { signal }),
 *     [page]
 *   );
 *
 * Three details that matter and are easy to get wrong:
 *
 *   - the in-flight request is aborted when the inputs change, so a slow
 *     page-1 response can never overwrite a fast page-2 one;
 *   - `data` is kept while a refetch runs (`loading` goes true, the table
 *     does not blank out), which is what makes filtering feel instant;
 *   - React StrictMode mounts twice in development. The abort makes the
 *     discarded first pass harmless instead of a double render with stale data.
 *
 * @param {(signal: AbortSignal) => Promise<any>} fetcher
 * @param {any[]} deps  re-run when any of these change
 * @param {{ enabled?: boolean, initialData?: any }} [options]
 */
export default function useApiResource(fetcher, deps = [], options = {}) {
  const { enabled = true, initialData = null } = options;

  const [data, setData] = useState(initialData);
  const [meta, setMeta] = useState(null);
  const [fetching, setFetching] = useState(enabled);
  const [error, setError] = useState(null);

  // Held in a ref so changing the fetcher identity every render (which an
  // inline arrow does) never re-triggers the effect — `deps` decides that.
  // Synced in its own effect, declared FIRST so it has already run by the
  // time the fetch effect below fires.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const [nonce, setNonce] = useState(0);

  /** Refetch on demand — after an approve, a publish, a retry click. */
  const reload = useCallback(() => setNonce((value) => value + 1), []);

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();

    // The lint rule wants no synchronous setState in an effect, but starting
    // a request IS the external side effect being synchronised here — there
    // is no way to enter the loading state without saying so.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFetching(true);
    setError(null);

    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setMeta(result?.meta ?? null);
      })
      .catch((caught) => {
        if (controller.signal.aborted || caught?.name === "AbortError") return;
        setError(caught);
      })
      .finally(() => {
        if (!controller.signal.aborted) setFetching(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, nonce]);

  // Derived rather than stored, so switching `enabled` off can never strand
  // the hook in a permanent loading state.
  return { data, meta, loading: enabled && fetching, error, reload, setData };
}
