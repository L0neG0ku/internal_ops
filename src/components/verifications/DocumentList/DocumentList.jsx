import Icon from "../../../icons/Icon.jsx";
import "./DocumentList.css";

const STATUS_ICON = {
  Verified: "checkCircle",
  Rejected: "xCircle",
  Pending: "clock",
};

/** 248192 -> "242 KB" */
function fileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * The uploaded documents, each with its own verify / reject buttons.
 *
 * `downloadUrl` is a short-lived presigned R2 link built by the API. It is
 * null until R2 credentials are configured, so "View" is disabled rather
 * than opening a dead link.
 */
export default function DocumentList({ documents, canReview, busyId, onReview }) {
  if (!documents.length) {
    return <p className="doc-list__none">No documents uploaded yet.</p>;
  }

  return (
    <ul className="doc-list">
      {documents.map((doc) => {
        const tone =
          doc.status === "Verified" ? "verified" : doc.status === "Rejected" ? "rejected" : "pending";
        const busy = busyId === doc.id;

        return (
          <li key={doc.id} className={`doc-list__row is-${tone} ${busy ? "is-busy" : ""}`.trim()}>
            <Icon name={STATUS_ICON[doc.status] || "clock"} size={15} />

            <span className="doc-list__text">
              <strong title={doc.note}>
                {doc.name}
                {doc.required ? <em className="doc-list__required">required</em> : null}
              </strong>
              <small>
                {doc.fileName}
                {doc.fileSize ? ` · ${fileSize(doc.fileSize)}` : ""}
              </small>
            </span>

            <span className="doc-list__actions">
              {doc.downloadUrl ? (
                <a
                  className="doc-list__view"
                  href={doc.downloadUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  View
                </a>
              ) : (
                <span className="doc-list__view is-disabled" title="File storage is not configured">
                  View
                </span>
              )}

              {canReview ? (
                <>
                  <button
                    type="button"
                    className="doc-list__act is-approve"
                    disabled={busy || doc.status === "Verified"}
                    onClick={() => onReview(doc.id, "VERIFIED")}
                    aria-label={`Verify ${doc.name}`}
                    title="Mark verified"
                  >
                    <Icon name="check" size={13} strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    className="doc-list__act is-reject"
                    disabled={busy || doc.status === "Rejected"}
                    onClick={() => onReview(doc.id, "REJECTED")}
                    aria-label={`Reject ${doc.name}`}
                    title="Mark rejected"
                  >
                    <Icon name="close" size={13} strokeWidth={2.6} />
                  </button>
                </>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
