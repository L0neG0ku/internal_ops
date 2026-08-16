import Icon from "../../../icons/Icon.jsx";
import "./Pagination.css";

const pageSizes = ["10 / page", "25 / page", "50 / page"];

/** Builds the 1 2 3 4 5 … 125 layout. */
function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (current >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

export default function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <div className="pagination">
      <p className="pagination__count">
        Showing {first} to {last} of {total.toLocaleString("en-IN")} results
      </p>

      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__arrow"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <Icon name="chevronLeft" size={15} />
        </button>

        {buildPages(page, totalPages).map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} className="pagination__gap">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`pagination__page ${item === page ? "is-active" : ""}`.trim()}
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="pagination__arrow"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >
          <Icon name="chevronRight" size={15} />
        </button>

        <label className="pagination__size">
          <span>{pageSize} / page</span>
          <Icon name="chevronDown" size={14} />
          <select
            value={`${pageSize} / page`}
            onChange={(event) => onPageSizeChange(Number(event.target.value.split(" ")[0]))}
            aria-label="Rows per page"
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
