import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../../icons/Icon.jsx";
import "./KebabMenu.css";

const MENU_HEIGHT_ESTIMATE = 190;

/**
 * The menu renders in a portal because table rows live inside a horizontally
 * scrolling container, which would otherwise clip an absolutely positioned
 * dropdown. Coordinates come from the trigger's bounding rect.
 */
export default function KebabMenu({
  items = [],
  onSelect,
  align = "right",
  className = "",
  trigger,
  triggerClassName = "",
  label = "More actions",
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const place = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const flipUp = rect.bottom + MENU_HEIGHT_ESTIMATE > window.innerHeight;

    setCoords({
      top: flipUp ? undefined : rect.bottom + 6,
      bottom: flipUp ? window.innerHeight - rect.top + 6 : undefined,
      left: align === "left" ? rect.left : undefined,
      right: align === "right" ? window.innerWidth - rect.right : undefined,
    });
  };

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const close = () => setOpen(false);

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  return (
    <div className={`kebab ${className}`.trim()}>
      <button
        type="button"
        ref={triggerRef}
        className={trigger ? triggerClassName : `kebab__trigger ${triggerClassName}`.trim()}
        onClick={(event) => {
          event.stopPropagation();
          if (!open) place();
          setOpen((value) => !value);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
      >
        {trigger || <Icon name="moreVertical" size={16} />}
      </button>

      {open && coords
        ? createPortal(
            <ul className="kebab__menu" role="menu" ref={menuRef} style={coords}>
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    role="menuitem"
                    className={`kebab__item ${item.tone ? `is-${item.tone}` : ""}`.trim()}
                    onClick={(event) => {
                      event.stopPropagation();
                      setOpen(false);
                      onSelect?.(item);
                    }}
                  >
                    {item.icon ? <Icon name={item.icon} size={15} /> : null}
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>,
            document.body
          )
        : null}
    </div>
  );
}
