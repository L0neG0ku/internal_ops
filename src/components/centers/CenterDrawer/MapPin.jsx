import { useState } from "react";
import Button from "../../ui/Button/Button.jsx";
import TextField from "../../ui/TextField/TextField.jsx";
import Icon from "../../../icons/Icon.jsx";
import * as ops from "../../../api/ops.js";

/**
 * A centre's coordinates — the only place on the platform they can be set.
 *
 * `PATCH /daycares/me` is locked the moment a centre leaves draft, so an
 * owner cannot add a pin to a live listing, and every centre that matters is
 * live. Without this panel the parent app's "centres near me" asks for
 * location permission and then sorts by a distance that is null for every
 * centre.
 *
 * Two things here are deliberate rather than decorative:
 *
 *   - Pasting works. Google Maps gives you `28.4595, 77.0266` on the
 *     clipboard as one string, and that is how anyone doing this job will
 *     actually get the numbers. Typing them into two boxes by hand is where
 *     a transposed digit comes from.
 *   - There is a link out to the map. Coordinates are unreadable — nobody
 *     can look at 28.4595 and say whether it is the right building. The
 *     check has to be visual, so the panel offers it one click away and
 *     before saving, not after.
 */
export default function MapPin({ center, canEdit, onSaved }) {
  // The first render seeds from props directly; `seeded` below handles every
  // render after that.
  const [lat, setLat] = useState(center.latitude === null ? "" : String(center.latitude));
  const [lng, setLng] = useState(center.longitude === null ? "" : String(center.longitude));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Re-seed the inputs when the drawer switches to another centre, or after
  // a save reloads the record.
  //
  // Adjusted during render rather than in an effect: an effect would paint
  // one frame of the previous centre's coordinates under the new centre's
  // name, which is the one rendering mistake that actually matters here —
  // somebody reads the stale numbers, believes them, and saves. React
  // re-runs this component immediately on a set during render, before
  // anything reaches the screen.
  const seed = `${center.id}:${center.latitude}:${center.longitude}`;
  const [seeded, setSeeded] = useState(seed);
  if (seeded !== seed) {
    setSeeded(seed);
    setLat(center.latitude === null ? "" : String(center.latitude));
    setLng(center.longitude === null ? "" : String(center.longitude));
    setError(null);
  }

  /**
   * Accept a whole coordinate pair pasted into either box.
   *
   * Handles `28.4595, 77.0266`, `28.4595,77.0266` and the tab-separated form
   * a spreadsheet produces. Anything else falls through unchanged so the
   * field still behaves like a normal input.
   */
  const handlePaste = (raw, setOwn) => {
    const parts = String(raw).split(/[,\t]/).map((part) => part.trim());
    if (parts.length === 2 && parts.every((part) => part !== "" && Number.isFinite(Number(part)))) {
      setLat(parts[0]);
      setLng(parts[1]);
      setError(null);
      return;
    }
    setOwn(raw);
  };

  const bothBlank = lat.trim() === "" && lng.trim() === "";
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  const bothFilled =
    lat.trim() !== "" &&
    lng.trim() !== "" &&
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng);

  const outOfRange =
    bothFilled && (Math.abs(parsedLat) > 90 || Math.abs(parsedLng) > 180);

  const dirty =
    bothBlank
      ? center.latitude !== null
      : bothFilled && (parsedLat !== center.latitude || parsedLng !== center.longitude);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await ops.setDaycareLocation(
        center.id,
        bothBlank ? null : parsedLat,
        bothBlank ? null : parsedLng,
      );
      onSaved();
    } catch (saveError) {
      setError(saveError);
    } finally {
      setBusy(false);
    }
  };

  // Built from what is typed, not from what is saved, so the check happens
  // before the pin goes live rather than after.
  const previewUrl = bothFilled
    ? `https://www.google.com/maps/search/?api=1&query=${parsedLat},${parsedLng}`
    : null;

  if (!canEdit) {
    return (
      <p className="drawer-field">
        <span>Map pin</span>
        <strong>
          {center.latitude === null
            ? "Not set — this centre has no distance in the parent app"
            : `${center.latitude}, ${center.longitude}`}
        </strong>
      </p>
    );
  }

  return (
    <div className="center-drawer__pin">
      {center.latitude === null ? (
        <p className="center-drawer__pin-warn">
          <Icon name="alertTriangle" size={15} /> No pin set. Parents sorting by
          distance will not see this centre ranked, however close it is.
        </p>
      ) : null}

      <div className="center-drawer__pin-fields">
        <TextField
          label="Latitude"
          value={lat}
          placeholder="28.4595"
          onChange={(next) => handlePaste(next, setLat)}
          disabled={busy}
        />
        <TextField
          label="Longitude"
          value={lng}
          placeholder="77.0266"
          onChange={(next) => handlePaste(next, setLng)}
          disabled={busy}
        />
      </div>

      <p className="center-drawer__pin-hint">
        Paste both numbers together from Google Maps — right-click the centre
        on the map and click the coordinates to copy them.
      </p>

      {outOfRange ? (
        <p className="center-drawer__pin-warn">
          <Icon name="alertTriangle" size={15} /> Those numbers are off the
          map. Latitude runs −90 to 90, longitude −180 to 180 — they may be
          the wrong way round.
        </p>
      ) : null}

      {error ? (
        <p className="center-drawer__pin-warn">
          <Icon name="alertTriangle" size={15} /> {error.message}
        </p>
      ) : null}

      <div className="center-drawer__pin-actions">
        <Button
          variant="primary"
          disabled={!dirty || busy || outOfRange || (!bothBlank && !bothFilled)}
          onClick={save}
        >
          {busy ? "Saving…" : bothBlank && center.latitude !== null ? "Remove pin" : "Save pin"}
        </Button>
        {previewUrl ? (
          <a
            className="center-drawer__pin-check"
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="mapPin" size={15} /> Check on the map
          </a>
        ) : null}
      </div>
    </div>
  );
}
