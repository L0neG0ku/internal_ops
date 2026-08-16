import { useMemo, useState } from "react";

/**
 * Search + filter + paginate + select, shared by every list page.
 *
 * filterDefs: [{ key, label, options, accessor(row), predicate(row, value), icon }]
 *   options[0] is treated as the "no filter" value (e.g. "All Status").
 *   Use `predicate` when a value can't be matched by simple equality
 *   (date ranges, numeric bands, "any of" style filters).
 * searchFields: [(row) => string]
 */
export default function useTableControls({
  rows,
  searchFields = [],
  filterDefs = [],
  initialPageSize = 10,
}) {
  const defaults = useMemo(
    () => Object.fromEntries(filterDefs.map((def) => [def.key, def.options[0]])),
    [filterDefs]
  );

  const [query, setQueryState] = useState("");
  const [values, setValues] = useState(defaults);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [selectedIds, setSelectedIds] = useState([]);

  const setQuery = (next) => {
    setQueryState(next);
    setPage(1);
  };

  const setFilter = (key, next) => {
    setValues((current) => ({ ...current, [key]: next }));
    setPage(1);
  };

  const setPageSize = (next) => {
    setPageSizeState(next);
    setPage(1);
  };

  const reset = () => {
    setQueryState("");
    setValues(defaults);
    setPage(1);
    setSelectedIds([]);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesQuery =
        !needle ||
        searchFields.some((field) => String(field(row) ?? "").toLowerCase().includes(needle));

      const matchesFilters = filterDefs.every((def) => {
        const value = values[def.key];
        if (!value || value === def.options[0]) return true;
        return def.predicate ? def.predicate(row, value) : def.accessor(row) === value;
      });

      return matchesQuery && matchesFilters;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, query, values, filterDefs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleRow = (id) =>
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  const toggleAll = (checked) =>
    setSelectedIds(checked ? pageRows.map((row) => row.id) : []);

  const clearSelection = () => setSelectedIds([]);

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
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    total: filtered.length,
    rows: pageRows,
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
  };
}
