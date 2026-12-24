import { useMemo, useState } from "react";
import Drawer from "../ui/Drawer/Drawer.jsx";
import { DrawerSection } from "../ui/Drawer/DrawerParts.jsx";
import Button from "../ui/Button/Button.jsx";
import TextField from "../ui/TextField/TextField.jsx";
import SearchInput from "../ui/SearchInput/SearchInput.jsx";
import Icon from "../../icons/Icon.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import * as ops from "../../api/ops.js";
import { formatPaise } from "../../utils/format.js";
import "./AssignPlan.css";

/**
 * Put a centre on a listing plan.
 *
 * The API has supported this since the plans table existed; without this
 * drawer there was no way to reach it, and the "Centres on a Plan" tab told
 * people to do something the console could not do.
 *
 * Two choices worth stating:
 *
 * **Status is asked for, not assumed.** A centre put on a plan is usually
 * trialing, not paying, and defaulting to ACTIVE would quietly inflate the
 * listing revenue figure on the screen behind this one.
 *
 * **The negotiated rate is optional and separate.** Leaving it blank means
 * "whatever the plan costs", so a later plan price change reaches this
 * centre. Filling it in pins them, which is what a founding-centre discount
 * actually means.
 */

const STATUSES = ["Trialing", "Active", "Past due", "Cancelled"];
const STATUS_VALUES = {
  Trialing: "TRIALING",
  Active: "ACTIVE",
  "Past due": "PAST_DUE",
  Cancelled: "CANCELLED",
};

export default function AssignPlan({ plans, onClose, onSaved, onError }) {
  const [query, setQuery] = useState("");
  const [centre, setCentre] = useState(null);
  const [planName, setPlanName] = useState(plans[0]?.name ?? "");
  const [status, setStatus] = useState("Trialing");
  const [override, setOverride] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: centres } = useApiResource(
    (signal) => ops.listDaycares({ q: query || undefined, per_page: 10 }, { signal }),
    [query]
  );

  const plan = useMemo(
    () => plans.find((p) => p.name === planName) ?? plans[0],
    [plans, planName]
  );

  const overrideRupees = Number(override);
  const overrideOk =
    override === "" || (Number.isFinite(overrideRupees) && overrideRupees >= 0);

  const save = async () => {
    if (!centre || !plan) return;
    setBusy(true);
    try {
      await ops.assignPlan({
        daycare_id: centre.id,
        plan_id: plan.id,
        status: STATUS_VALUES[status],
        price_override_paise:
          override === "" ? null : Math.round(overrideRupees * 100),
        note: note.trim() || null,
      });
      onSaved();
    } catch (caught) {
      onError?.(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer
      open
      title="Put a centre on a plan"
      subtitle="What this centre pays Kribble"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={save}
            disabled={!centre || !plan || !overrideOk || busy}
          >
            {busy ? "Saving…" : "Assign"}
          </Button>
        </>
      }
    >
      <DrawerSection title="Centre">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by centre name or ID…"
        />

        <ul className="assign__centres">
          {(centres || []).map((row) => {
            const name = row.display_name || row.legal_name || "Unnamed centre";
            const chosen = centre?.id === row.id;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className={`assign__centre${chosen ? " is-chosen" : ""}`}
                  onClick={() => setCentre({ id: row.id, name })}
                >
                  <span className="assign__centre-text">
                    <strong>{name}</strong>
                    <small>
                      {row.public_id}
                      {row.city ? ` · ${row.city}` : ""}
                    </small>
                  </span>
                  {chosen ? <Icon name="checkCircle" size={16} /> : null}
                </button>
              </li>
            );
          })}
          {centres && !centres.length ? (
            <li className="assign__none">No centre matches that.</li>
          ) : null}
        </ul>
      </DrawerSection>

      <DrawerSection title="Plan">
        <div className="assign__fields">
          <TextField
            label="Plan"
            type="select"
            value={planName}
            options={plans.map((p) => p.name)}
            disabled={busy}
            onChange={setPlanName}
          />
          <TextField
            label="Status"
            type="select"
            value={status}
            options={STATUSES}
            disabled={busy}
            onChange={setStatus}
          />
        </div>

        {plan ? (
          <p className="assign__price">
            List price <strong>{formatPaise(plan.price_paise)}</strong>
          </p>
        ) : null}

        <TextField
          label="Negotiated rate (₹, optional)"
          type="number"
          value={override}
          placeholder="Leave blank to use the plan price"
          disabled={busy}
          onChange={setOverride}
        />
        <p className="assign__hint">
          Blank means this centre follows the plan, so a later price change
          reaches them. A number here pins what they pay.
        </p>

        <TextField
          label="Note"
          type="textarea"
          rows={2}
          value={note}
          placeholder="Founding centre rate, agreed with Dev"
          disabled={busy}
          onChange={setNote}
        />

        {status === "Trialing" ? (
          <p className="assign__hint">
            A trial is not counted as listing revenue — it shows separately
            from paying centres.
          </p>
        ) : null}
      </DrawerSection>
    </Drawer>
  );
}
