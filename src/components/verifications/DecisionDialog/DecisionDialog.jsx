import { useEffect, useState } from "react";
import Button from "../../ui/Button/Button.jsx";
import Checkbox from "../../ui/Checkbox/Checkbox.jsx";
import Icon from "../../../icons/Icon.jsx";
import "./DecisionDialog.css";

/**
 * The confirmation step for the three decisions that cannot be undone.
 *
 * The API's own rules are mirrored here so a reviewer finds out BEFORE
 * submitting, not after a 400 comes back:
 *   reject          — note required, minimum 10 characters
 *   request changes — note required, minimum 10 characters
 *   approve         — note optional; publishing is a separate choice
 */
const CONFIG = {
  approve: {
    title: "Approve this centre",
    body: "The owner is emailed an activation link and the centre becomes eligible to appear in the parent app.",
    label: "Note (optional)",
    placeholder: "Anything worth recording about this decision…",
    confirm: "Approve",
    variant: "success",
    icon: "shieldCheck",
    required: false,
  },
  reject: {
    title: "Reject this application",
    body: "This closes the request. The owner has to start a fresh submission, so say clearly what was wrong.",
    label: "Reason for rejection",
    placeholder: "e.g. The fire safety NOC has expired and the premises failed inspection.",
    confirm: "Reject",
    variant: "danger",
    icon: "xCircle",
    required: true,
  },
  changes: {
    title: "Send back for changes",
    body: "The owner's form reopens so they can fix what you list. Tick any document they need to re-upload.",
    label: "What needs fixing",
    placeholder: "e.g. The GST certificate is unreadable — please upload a clearer scan.",
    confirm: "Request changes",
    variant: "warning",
    icon: "message",
    required: true,
  },
};

const MIN_NOTE = 10;

export default function DecisionDialog({ kind, documents = [], onCancel, onSubmit }) {
  const config = CONFIG[kind];

  const [note, setNote] = useState("");
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [documentIds, setDocumentIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel, submitting]);

  const tooShort = config.required && note.trim().length < MIN_NOTE;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);
    if (tooShort) return;

    setSubmitting(true);
    try {
      await onSubmit({
        note: note.trim() || null,
        publishImmediately,
        documentIds,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleDocument = (id) =>
    setDocumentIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  return (
    <div className="decision" role="presentation" onClick={onCancel}>
      <form
        className="decision__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decision-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <header className={`decision__head decision__head--${config.variant}`}>
          <span className="decision__icon">
            <Icon name={config.icon} size={19} />
          </span>
          <div>
            <h2 id="decision-title">{config.title}</h2>
            <p>{config.body}</p>
          </div>
        </header>

        <label className="decision__field">
          <span>
            {config.label}
            {config.required ? <em> · required</em> : null}
          </span>
          <textarea
            value={note}
            rows={4}
            autoFocus
            placeholder={config.placeholder}
            onChange={(event) => setNote(event.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={touched && tooShort}
          />
          {touched && tooShort ? (
            <small className="decision__error">
              Please write at least {MIN_NOTE} characters — the owner reads this.
            </small>
          ) : null}
        </label>

        {kind === "changes" && documents.length ? (
          <fieldset className="decision__docs">
            <legend>Documents to re-upload</legend>
            <ul>
              {documents.map((document) => (
                <li key={document.id}>
                  <Checkbox
                    checked={documentIds.includes(document.id)}
                    onChange={() => toggleDocument(document.id)}
                    label={document.name}
                    text={document.name}
                  />
                </li>
              ))}
            </ul>
          </fieldset>
        ) : null}

        {kind === "approve" ? (
          <div className="decision__publish">
            <Checkbox
              checked={publishImmediately}
              onChange={setPublishImmediately}
              label="Publish immediately"
              text="Publish immediately"
            />
            <small>
              {publishImmediately
                ? "The listing goes live for parents as soon as you approve."
                : "The centre is approved but stays hidden until someone publishes it."}
            </small>
          </div>
        ) : null}

        <footer className="decision__foot">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={config.variant}
            size="sm"
            disabled={submitting || (touched && tooShort)}
          >
            {submitting ? "Working…" : config.confirm}
          </Button>
        </footer>
      </form>
    </div>
  );
}
