import { useState } from "react";
import Drawer from "../ui/Drawer/Drawer.jsx";
import { DrawerSection } from "../ui/Drawer/DrawerParts.jsx";
import Button from "../ui/Button/Button.jsx";
import TextField from "../ui/TextField/TextField.jsx";
import Toggle from "../ui/Toggle/Toggle.jsx";
import Icon from "../../icons/Icon.jsx";
import * as ops from "../../api/ops.js";
import "./PlanEditor.css";

/**
 * Where Kribble's pricing actually gets decided.
 *
 * This drawer exists so that no price lives in code. The backend stores the
 * amount and the interval on the plan row; this is the form that writes
 * them. Changing what a centre pays is a save, not a deploy.
 *
 * **Rupees in, paise out.** Every amount on the platform is stored as an
 * integer number of paise — a price held as a float eventually bills
 * somebody 1999.9999. The conversion happens here, once, on the way out.
 */

const INTERVALS = ["Monthly", "Quarterly", "Yearly"];
const INTERVAL_VALUES = { Monthly: "MONTHLY", Quarterly: "QUARTERLY", Yearly: "YEARLY" };
const INTERVAL_LABELS = { MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" };

export default function PlanEditor({ plan, onClose, onSaved, onError }) {
  const editing = Boolean(plan);

  const [name, setName] = useState(plan?.name ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [rupees, setRupees] = useState(
    plan ? String((plan.price_paise ?? 0) / 100) : ""
  );
  const [interval, setInterval] = useState(
    INTERVAL_LABELS[plan?.interval] ?? "Monthly"
  );
  const [features, setFeatures] = useState((plan?.features ?? []).join("\n"));
  const [isActive, setIsActive] = useState(plan?.is_active ?? true);
  const [busy, setBusy] = useState(false);

  const amount = Number(rupees);
  const priceOk = rupees !== "" && Number.isFinite(amount) && amount >= 0;
  const canSave = name.trim().length > 0 && priceOk && !busy;

  const save = async () => {
    setBusy(true);
    try {
      const body = {
        name: name.trim(),
        description: description.trim() || null,
        // Rounded, not truncated: 199.995 rupees should not quietly become
        // 19999 paise.
        price_paise: Math.round(amount * 100),
        interval: INTERVAL_VALUES[interval],
        features: features
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (editing) {
        await ops.updatePlan(plan.id, { ...body, is_active: isActive });
      } else {
        await ops.createPlan(body);
      }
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
      title={editing ? plan.name : "New listing plan"}
      subtitle="What a centre pays Kribble"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={save} disabled={!canSave}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create plan"}
          </Button>
        </>
      }
    >
      <DrawerSection title="The plan">
        <div className="plan-editor__fields">
          <TextField
            label="Name"
            value={name}
            placeholder="Growth"
            disabled={busy}
            onChange={setName}
          />

          <TextField
            label="Price (₹)"
            type="number"
            value={rupees}
            placeholder="2999"
            disabled={busy}
            onChange={setRupees}
          />

          <TextField
            label="Billed"
            type="select"
            value={interval}
            options={INTERVALS}
            disabled={busy}
            onChange={setInterval}
          />
        </div>

        <TextField
          label="Description"
          type="textarea"
          rows={2}
          value={description}
          placeholder="For a centre with more than one room."
          disabled={busy}
          onChange={setDescription}
        />

        <TextField
          label="What it includes"
          type="textarea"
          rows={4}
          value={features}
          placeholder={"Listing in the directory\nAdmissions queue\nPriority support"}
          disabled={busy}
          onChange={setFeatures}
        />
        <p className="plan-editor__hint">
          One per line. These are shown to whoever is choosing the plan — nothing
          reads them to decide what a centre can actually do.
        </p>
      </DrawerSection>

      {editing ? (
        <DrawerSection title="Availability">
          <div className="plan-editor__row">
            <div>
              <strong>Offered to new centres</strong>
              <p>
                Turning this off retires the plan. Centres already on it keep it
                and keep paying it — nothing is deleted.
              </p>
            </div>
            <Toggle checked={isActive} disabled={busy} onChange={setIsActive} />
          </div>

          {plan.centres ? (
            <p className="plan-editor__note">
              <Icon name="alertTriangle" size={14} /> {plan.centres} centre
              {plan.centres === 1 ? " is" : "s are"} on this plan. A price change
              applies to all of them except any with a negotiated rate.
            </p>
          ) : null}
        </DrawerSection>
      ) : null}
    </Drawer>
  );
}
