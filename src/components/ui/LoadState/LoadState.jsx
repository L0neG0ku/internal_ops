import Icon from "../../../icons/Icon.jsx";
import Button from "../Button/Button.jsx";
import "./LoadState.css";

/** Skeleton rows shown the first time a table loads. */
export function TableSkeleton({ rows = 6, columns = 6 }) {
  return (
    <div className="load-state__skeleton" aria-hidden="true">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div className="load-state__row" key={rowIndex}>
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <span key={columnIndex} className="load-state__bar" />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * What a failed request looks like.
 *
 * The message comes from the API's own error envelope, so an admin sees
 * "You do not have access to this" rather than a generic "Error 403".
 */
export function ErrorState({ error, onRetry, title }) {
  const offline = error?.isOffline;

  return (
    <div className="load-state__error" role="alert">
      <span className="load-state__error-icon">
        <Icon name={offline ? "alertCircle" : "xCircle"} size={22} />
      </span>
      <h3>{title || (offline ? "Can't reach the server" : "That didn't load")}</h3>
      <p>{error?.message || "Something went wrong."}</p>
      {offline ? (
        <small className="load-state__hint">
          Start the API with <code>uvicorn app.main:app --reload</code>, then try again.
        </small>
      ) : null}
      {onRetry ? (
        <Button variant="secondary" size="sm" icon="rotateCcw" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/** A thin progress line for a refetch, so the table can stay on screen. */
export function InlineLoader({ active }) {
  if (!active) return null;
  return <span className="load-state__inline" role="status" aria-label="Loading" />;
}
