import Checkbox from "../Checkbox/Checkbox.jsx";
import "./DataTable.css";

/**
 * Generic table driven by a column config:
 *   [{ key, header, align, width, render(row) }]
 *
 * Selection and row clicks are optional — pass the handlers only when a page
 * needs them (Verifications uses both, Daycare Centers only uses row clicks).
 */
export default function DataTable({
  columns,
  rows,
  rowKey = "id",
  selectable = false,
  selectedIds = [],
  onToggleRow,
  onToggleAll,
  onRowClick,
  activeRowId,
  minWidth = 900,
  emptyState,
}) {
  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.includes(row[rowKey]));
  const someSelected = rows.some((row) => selectedIds.includes(row[rowKey]));

  if (rows.length === 0 && emptyState) {
    return <div className="data-table__empty">{emptyState}</div>;
  }

  return (
    <div className="data-table">
      <table style={{ minWidth }}>
        <thead>
          <tr>
            {selectable ? (
              <th className="data-table__check">
                <Checkbox
                  checked={allSelected}
                  indeterminate={!allSelected && someSelected}
                  onChange={(checked) => onToggleAll?.(checked)}
                  label="Select all rows"
                />
              </th>
            ) : null}

            {columns.map((column) => (
              <th
                key={column.key}
                style={{ width: column.width, textAlign: column.align || "left" }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => {
            const id = row[rowKey];
            const isSelected = selectedIds.includes(id);

            return (
              <tr
                key={id}
                className={`${isSelected ? "is-selected" : ""} ${activeRowId === id ? "is-active" : ""} ${
                  onRowClick ? "is-clickable" : ""
                }`.trim()}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {selectable ? (
                  <td className="data-table__check" onClick={(event) => event.stopPropagation()}>
                    <Checkbox
                      checked={isSelected}
                      onChange={() => onToggleRow?.(id)}
                      label={`Select ${id}`}
                    />
                  </td>
                ) : null}

                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align || "left" }}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
