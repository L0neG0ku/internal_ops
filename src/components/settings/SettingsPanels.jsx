import Card from "../ui/Card/Card.jsx";
import TextField from "../ui/TextField/TextField.jsx";
import Toggle from "../ui/Toggle/Toggle.jsx";
import Badge from "../ui/Badge/Badge.jsx";
import Button from "../ui/Button/Button.jsx";
import Icon from "../../icons/Icon.jsx";
import { formatCurrency } from "../../utils/format.js";
import {
  currencies,
  dateFormats,
  passwordPolicies,
  sessionTimeouts,
  timezones,
  twoFactorPolicies,
} from "../../data/settings.js";
import { cycleLabels } from "../../data/pools.js";
import "./SettingsPanels.css";

function Panel({ title, description, children }) {
  return (
    <Card className="settings-panel">
      <header className="settings-panel__head">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </header>
      {children}
    </Card>
  );
}

export function GeneralPanel({ values, onChange }) {
  return (
    <Panel title="General" description="Basic platform details used across invoices, emails and the apps.">
      <div className="settings-grid">
        <TextField label="Platform name" value={values.platformName} onChange={(v) => onChange("platformName", v)} />
        <TextField label="Support email" type="email" value={values.supportEmail} onChange={(v) => onChange("supportEmail", v)} />
        <TextField label="Support phone" value={values.supportPhone} onChange={(v) => onChange("supportPhone", v)} />
        <TextField label="Timezone" type="select" options={timezones} value={values.timezone} onChange={(v) => onChange("timezone", v)} />
        <TextField label="Currency" type="select" options={currencies} value={values.currency} onChange={(v) => onChange("currency", v)} />
        <TextField label="Date format" type="select" options={dateFormats} value={values.dateFormat} onChange={(v) => onChange("dateFormat", v)} />
      </div>
    </Panel>
  );
}

export function PlansPanel({ plans, commission, onPlanChange, onCommissionChange }) {
  return (
    <>
      <Panel
        title="Listing Plans"
        description="What a daycare center pays Kinderly to be listed. Parents' fees are set by each center."
      >
        <div className="settings-plans">
          {plans.map((plan) => (
            <div key={plan.id} className="settings-plan">
              <header>
                <Badge tone={plan.id === "premium" ? "brand" : "info"}>{plan.name}</Badge>
                <strong>{formatCurrency(plan.monthly)} / month</strong>
              </header>

              <TextField
                label="Monthly price (₹)"
                type="number"
                value={plan.monthly}
                onChange={(value) => onPlanChange(plan.id, "monthly", Number(value) || 0)}
              />
              <TextField
                label="Listing priority"
                type="select"
                options={["Standard", "Top of search"]}
                value={plan.listingPriority}
                onChange={(value) => onPlanChange(plan.id, "listingPriority", value)}
              />
              <TextField
                label="Photo limit"
                type="number"
                value={plan.maxPhotos}
                onChange={(value) => onPlanChange(plan.id, "maxPhotos", Number(value) || 0)}
              />

              <Toggle
                checked={plan.analytics}
                onChange={(value) => onPlanChange(plan.id, "analytics", value)}
                label="Analytics dashboard"
              />
              <Toggle
                checked={plan.featured}
                onChange={(value) => onPlanChange(plan.id, "featured", value)}
                label="Featured placement"
              />
            </div>
          ))}
        </div>

        <p className="settings-note">
          Available billing cycles: {cycleLabels.join(", ")}. Quarterly is discounted 5% and yearly 15%.
        </p>
      </Panel>

      <Panel title="Commission" description="Kinderly's cut of every fee a parent pays through the app.">
        <div className="settings-grid">
          <TextField
            label="Commission rate (%)"
            type="number"
            value={commission}
            onChange={(value) => onCommissionChange(Number(value) || 0)}
            hint="Applied at the time of collection, before payout to the daycare."
          />
          <TextField label="Payout schedule" type="select" options={["T+2 days", "Weekly", "Fortnightly"]} value="T+2 days" />
        </div>
      </Panel>
    </>
  );
}

export function VerificationPanel({ rules, onToggleDocument, onChange }) {
  return (
    <Panel
      title="Verification Rules"
      description="What a daycare must supply during onboarding, and how quickly you promise to review it."
    >
      <ul className="settings-docs">
        {rules.requiredDocuments.map((doc) => (
          <li key={doc.id}>
            <span>{doc.label}</span>
            <Toggle
              checked={doc.required}
              onChange={() => onToggleDocument(doc.id)}
              label={`${doc.label} required`}
            />
          </li>
        ))}
      </ul>

      <div className="settings-grid">
        <TextField
          label="Review SLA (hours)"
          type="number"
          value={rules.slaHours}
          onChange={(value) => onChange("slaHours", Number(value) || 0)}
        />
        <TextField
          label="Minimum facility photos"
          type="number"
          value={rules.minPhotos}
          onChange={(value) => onChange("minPhotos", Number(value) || 0)}
        />
        <TextField
          label="Re-verify every (months)"
          type="number"
          value={rules.reVerifyMonths}
          onChange={(value) => onChange("reVerifyMonths", Number(value) || 0)}
        />
      </div>

      <div className="settings-toggles">
        <Toggle
          checked={rules.autoAssign}
          onChange={(value) => onChange("autoAssign", value)}
          label="Auto-assign new applications to the reviewer with the smallest queue"
        />
        <Toggle
          checked={rules.requirePhotos}
          onChange={(value) => onChange("requirePhotos", value)}
          label="Require facility photos before a center can be approved"
        />
      </div>
    </Panel>
  );
}

export function NotificationsPanel({ rows, onToggle }) {
  return (
    <Panel title="Notifications" description="Which events reach your team, and how.">
      <table className="settings-table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Email</th>
            <th>Push</th>
            <th>SMS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.label}</td>
              {["email", "push", "sms"].map((channel) => (
                <td key={channel}>
                  <Toggle
                    checked={row[channel]}
                    onChange={() => onToggle(row.id, channel)}
                    label={`${row.label} via ${channel}`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

export function SecurityPanel({ values, onChange }) {
  return (
    <Panel title="Security" description="Policies applied to every Kinderly operations account.">
      <div className="settings-grid">
        <TextField
          label="Two-factor authentication"
          type="select"
          options={twoFactorPolicies}
          value={values.twoFactorPolicy}
          onChange={(value) => onChange("twoFactorPolicy", value)}
        />
        <TextField
          label="Session timeout"
          type="select"
          options={sessionTimeouts}
          value={values.sessionTimeout}
          onChange={(value) => onChange("sessionTimeout", value)}
        />
        <TextField
          label="Password policy"
          type="select"
          options={passwordPolicies}
          value={values.passwordPolicy}
          onChange={(value) => onChange("passwordPolicy", value)}
        />
        <TextField
          label="Audit log retention"
          type="select"
          options={["6 months", "12 months", "24 months"]}
          value={values.auditLogRetention}
          onChange={(value) => onChange("auditLogRetention", value)}
        />
      </div>

      <div className="settings-toggles">
        <Toggle
          checked={values.ipAllowlist}
          onChange={(value) => onChange("ipAllowlist", value)}
          label="Restrict admin access to allowlisted IP addresses"
        />
      </div>
    </Panel>
  );
}

export function IntegrationsPanel({ rows, onToggle }) {
  return (
    <Panel title="Integrations" description="Third-party services the platform depends on.">
      <ul className="settings-integrations">
        {rows.map((row) => (
          <li key={row.id}>
            <span className={`settings-integrations__icon tone-${row.tone}`}>
              <Icon name={row.icon} size={18} />
            </span>
            <div>
              <strong>{row.name}</strong>
              <p>{row.description}</p>
              <small>{row.meta}</small>
            </div>
            <Button
              size="sm"
              variant={row.connected ? "secondary" : "primary"}
              onClick={() => onToggle(row.id)}
            >
              {row.connected ? "Disconnect" : "Connect"}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
