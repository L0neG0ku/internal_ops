import { useEffect } from "react";
import Icon from "../../../icons/Icon.jsx";
import "./Drawer.css";

/**
 * Right-hand detail panel. On desktop it sits alongside the page (the page
 * itself reserves room for it), on small screens it covers the view.
 */
export default function Drawer({ open, title, subtitle, onClose, footer, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="drawer__scrim" onClick={onClose} role="presentation" />

      <aside className="drawer" role="dialog" aria-modal="false" aria-label={title}>
        <header className="drawer__head">
          <div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close panel">
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="drawer__body">{children}</div>

        {footer ? <footer className="drawer__foot">{footer}</footer> : null}
      </aside>
    </>
  );
}
