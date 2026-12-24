import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import SectionHeader from "../../components/ui/SectionHeader/SectionHeader.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import TextField from "../../components/ui/TextField/TextField.jsx";
import Toggle from "../../components/ui/Toggle/Toggle.jsx";
import Badge from "../../components/ui/Badge/Badge.jsx";
import Icon from "../../icons/Icon.jsx";
import { ErrorState } from "../../components/ui/LoadState/LoadState.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useAuth from "../../hooks/useAuth.js";
import * as ops from "../../api/ops.js";
import "./Settings.css";

/**
 * Platform settings, and the truth about the running server.
 *
 * The screen has two halves and the split is the whole design:
 *
 * **Editable** — business rules the ops team owns and will change more than
 * once. The commission rate. How long a verification should take. Numbers
 * somebody argues about in a meeting and wants changed the same afternoon.
 *
 * **Read-only** — what the running server believes: which environment, which
 * upload bucket, which providers are configured. These come from the
 * environment, not the database, and they are shown rather than offered. A
 * settings page that could edit a database URL or an API key is a way to
 * take production down from a browser, and would quietly become a place to
 * read secrets out of.
 *
 * Saving is all-or-nothing on the server. A form that saved the valid half
 * of a change would leave this screen showing a state the database is not in.
 */

const GROUP_ICON = {
  General: "settings",
  "Plans & Pricing": "card",
  "Verification Rules": "shieldCheck",
};

export default function Settings() {
  const { can } = useAuth();
  const canEdit = can("manageStaff");

  const [draft, setDraft] = useState({});
  const [busy, setBusy] = useState(false);

  const { data, error, reload } = useApiResource((signal) => ops.getSettings({ signal }), []);

  const groups = useMemo(() => {
    if (!data) return [];
    const byGroup = new Map();
    for (const setting of data.settings) {
      if (!byGroup.has(setting.group)) byGroup.set(setting.group, []);
      byGroup.get(setting.group).push(setting);
    }
    return [...byGroup.entries()].map(([name, settings]) => ({ name, settings }));
  }, [data]);

  const valueOf = (setting) =>
    Object.prototype.hasOwnProperty.call(draft, setting.key) ? draft[setting.key] : setting.value;

  const dirty = Object.keys(draft).length > 0;

  const save = async () => {
    setBusy(true);
    try {
      await ops.updateSettings(draft);
      setDraft({});
      reload();
      toast.success("Settings saved.");
    } catch (caught) {
      // The server refused the whole change, so nothing moved. Keeping the
      // draft means the person can fix the one bad value rather than
      // retyping everything.
      toast.error(caught.message);
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="page">
        <PageHeader title="Settings" />
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <PageHeader title="Settings" subtitle="Reading the platform configuration." />
        <Card>
          <p className="settings__loading" role="status">
            Loading…
          </p>
        </Card>
      </div>
    );
  }

  const runtime = data.runtime;

  return (
    <div className="page">
      <PageHeader
        title="Settings"
        subtitle="Business rules your team owns, and what the running server believes."
        actions={
          canEdit ? (
            <Button
              variant="primary"
              icon="check"
              disabled={!dirty || busy}
              onClick={save}
            >
              {busy ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? (
        <p className="settings__notice">
          <Icon name="lock" size={15} /> These are read-only for your role. A
          super admin can change them.
        </p>
      ) : null}

      {groups.map((group) => (
        <Card key={group.name}>
          <SectionHeader
            title={group.name}
            action={
              <span className="settings__group-icon">
                <Icon name={GROUP_ICON[group.name] || "settings"} size={16} />
              </span>
            }
          />

          <div className="settings__fields">
            {group.settings.map((setting) => (
              <div key={setting.key} className="settings__field">
                <div className="settings__field-head">
                  <span className="settings__field-label">{setting.label}</span>
                  {!setting.is_default ? (
                    <Badge tone="info" size="sm">
                      Changed
                    </Badge>
                  ) : null}
                </div>

                {setting.kind === "bool" ? (
                  <Toggle
                    checked={Boolean(valueOf(setting))}
                    disabled={!canEdit || busy}
                    onChange={(next) => setDraft((d) => ({ ...d, [setting.key]: next }))}
                  />
                ) : (
                  <TextField
                    type={setting.kind === "text" ? "text" : "number"}
                    value={String(valueOf(setting) ?? "")}
                    disabled={!canEdit || busy}
                    onChange={(next) =>
                      setDraft((d) => ({
                        ...d,
                        [setting.key]:
                          setting.kind === "text" ? next : next === "" ? "" : Number(next),
                      }))
                    }
                  />
                )}

                <p className="settings__help">{setting.help}</p>
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Card>
        <SectionHeader
          title="This deployment"
          action={<span className="settings__hint">read-only — set in the environment</span>}
        />

        <div className="settings__runtime">
          <div className="settings__runtime-row">
            <span>Environment</span>
            <strong>{runtime.environment}</strong>
          </div>

          <div className="settings__runtime-row">
            <span>Uploads bucket</span>
            <strong>
              {runtime.uploads_bucket || "not configured"}
              {runtime.uploads_bucket_looks_disposable ? (
                <Badge tone="warning" size="sm">
                  Looks like a scratch bucket
                </Badge>
              ) : null}
            </strong>
          </div>
        </div>

        {runtime.uploads_bucket_looks_disposable ? (
          <p className="settings__warn">
            <Icon name="alertTriangle" size={15} /> Files are going into a bucket
            whose name reads as temporary. Changing it does not move what is
            already uploaded — existing photo links keep pointing at the old
            bucket.
          </p>
        ) : null}

        <SectionHeader title="Providers" />
        <ul className="settings__providers">
          {Object.entries(runtime.providers).map(([name, on]) => (
            <li key={name} className={on ? "is-on" : "is-off"}>
              <Icon name={on ? "checkCircle" : "close"} size={14} />
              <span>{name.replace(/_/g, " ")}</span>
              <strong>{on ? "on" : "off"}</strong>
            </li>
          ))}
        </ul>
        <p className="settings__help">
          A provider that is off fails closed rather than erroring: uploads
          return a clear refusal, one-time codes go to the server log instead
          of a phone. Names only — no keys are readable here.
        </p>
      </Card>
    </div>
  );
}
