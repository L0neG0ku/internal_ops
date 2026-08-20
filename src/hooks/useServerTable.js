import { useEffect, useMemo, useState } from "react";

/**
 * The server-side twin of `useTableControls`.
 *
 * `useTableControls` filters an array the browser already holds. That works
 * for mock data and breaks the moment there are 4,000 centres, so any page
 * backed by a real endpoint uses this instead: it owns the search text, the
 * dropdown values and the page number, and hands back the query parameters
 * for the API. The filtering itself happens in Postgres.
 *
 * filterDefs: [{ key, label, options, param, toParam(value), icon }]
 *   options[0] is the "no filter" choice ("All Status") and is never sent.
 *   `param` is the query-string name; `toParam` converts the human label
 *   into whatever the API expects ("Changes Requested" -> CHANGES_REQUESTED).
 */
export default function useServerTable({
  filterDefs = [],
  initialPageSize = 10,
  searchParam = "q",
  /** Typing shouldn't fire a request per keystroke. */
  searchDelay = 300,
} = {}) {
  const defaults = useMemo(
    () => Object.fromEntries(filterDefs.map((def) => [def.key, def.options[0]])),
    [filterDefs]
  );

  const [query, setQueryState] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [values, setValues] = useState(defaults);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      // A new search term must reset to page 1, or an admin searching from
      // page 6 gets an empty table and assumes there are no matches.
      setPage(1);
    }, searchDelay);
    return () => clearTimeout(timer);
  }, [query, searchDelay]);

  const setQuery = (next) => setQueryState(next);

  const setFilter = (key, next) => {
    setValues((current) => ({ ...current, [key]: next }));
    setPage(1);
    setSelectedIds([]);
  };

  const setPageSize = (next) => {
    setPageSizeState(next);
    setPage(1);
  };

  const reset = () => {
    setQueryState("");
    setDebouncedQuery("");
    setValues(defaults);
    setPage(1);
    setSelectedIds([]);
  };

  /** What to hand to the API call. Memoised so it's safe in a deps array. */
  const params = useMemo(() => {
    const next = { page, per_page: pageSize };
    if (debouncedQuery) next[searchParam] = debouncedQuery;

    for (const def of filterDefs) {
      const value = values[def.key];
      if (!value || value === def.options[0]) continue;
      const converted = def.toParam ? def.toParam(value) : value;
      if (converted !== null && converted !== undefined && converted !== "") {
        next[def.param || def.key] = converted;
      }
    }
    return next;
  }, [page, pageSize, debouncedQuery, values, filterDefs, searchParam]);

  /** A stable string of `params`, for the useApiResource dependency array. */
  const paramsKey = useMemo(() => JSON.stringify(params), [params]);

  const toggleRow = (id) =>
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  const toggleAllIn = (rows, checked) =>
    setSelectedIds(checked ? rows.map((row) => row.id) : []);

  const isDirty =
    query.trim() !== "" || filterDefs.some((def) => values[def.key] !== def.options[0]);

  return {
    query,
    setQuery,
    values,
    setFilter,
    reset,
    isDirty,
    filters: filterDefs.map((def) => ({ ...def, value: values[def.key] })),
    page,
    setPage,
    pageSize,
    setPageSize,
    params,
    paramsKey,
    selectedIds,
    setSelectedIds,
    toggleRow,
    toggleAllIn,
    clearSelection: () => setSelectedIds([]),
  };
}
