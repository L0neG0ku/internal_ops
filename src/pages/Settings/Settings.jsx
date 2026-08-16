import { useState } from "react";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import Tabs from "../../components/ui/Tabs/Tabs.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import Icon from "../../icons/Icon.jsx";
import {
  GeneralPanel,
  IntegrationsPanel,
  NotificationsPanel,
  PlansPanel,
  SecurityPanel,
  VerificationPanel,
} from "../../components/settings/SettingsPanels.jsx";
import {
  COMMISSION_RATE,
  generalSettings,
  integrations as seedIntegrations,
  notificationSettings,
  platformPlans,
  securitySettings,
  verificationRules,
} from "../../data/settings.js";
import "./Settings.css";

const tabs = [
  { id: "general", label: "General" },
  { id: "plans", label: "Plans & Pricing" },
  { id: "verification", label: "Verification Rules" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security" },
  { id: "integrations", label: "Integrations" },
];

export default function Settings() {
  const [tab, setTab] = useState("general");
  const [dirty, setDirty] = useState(false);

  const [general, setGeneral] = useState(generalSettings);
  const [plans, setPlans] = useState(platformPlans);
  const [commission, setCommission] = useState(COMMISSION_RATE * 100);
  const [rules, setRules] = useState(verificationRules);
  const [notifications, setNotifications] = useState(notificationSettings);
  const [security, setSecurity] = useState(securitySettings);
  const [integrations, setIntegrations] = useState(seedIntegrations);

  const touch = (setter) => (...args) => {
    setDirty(true);
    setter(...args);
  };

  const updateGeneral = touch((key, value) => setGeneral((c) => ({ ...c, [key]: value })));
  const updateSecurity = touch((key, value) => setSecurity((c) => ({ ...c, [key]: value })));
  const updateRules = touch((key, value) => setRules((c) => ({ ...c, [key]: value })));

  const updatePlan = touch((id, key, value) =>
    setPlans((c) => c.map((plan) => (plan.id === id ? { ...plan, [key]: value } : plan)))
  );

  const toggleDocument = touch((id) =>
    setRules((c) => ({
      ...c,
      requiredDocuments: c.requiredDocuments.map((doc) =>
        doc.id === id ? { ...doc, required: !doc.required } : doc
      ),
    }))
  );

  const toggleNotification = touch((id, channel) =>
    setNotifications((c) =>
      c.map((row) => (row.id === id ? { ...row, [channel]: !row[channel] } : row))
    )
  );

  const toggleIntegration = touch((id) =>
    setIntegrations((c) =>
      c.map((row) => (row.id === id ? { ...row, connected: !row.connected } : row))
    )
  );

  return (
    <div className="page settings">
      <PageHeader
        title="Settings"
        subtitle="Platform configuration, pricing and the rules your team works to."
      />

      <Tabs tabs={tabs} active={tab} onChange={setTab} className="tabs--underline" />

      <div className="settings__panels">
        {tab === "general" ? <GeneralPanel values={general} onChange={updateGeneral} /> : null}
        {tab === "plans" ? (
          <PlansPanel
            plans={plans}
            commission={commission}
            onPlanChange={updatePlan}
            onCommissionChange={touch(setCommission)}
          />
        ) : null}
        {tab === "verification" ? (
          <VerificationPanel rules={rules} onToggleDocument={toggleDocument} onChange={updateRules} />
        ) : null}
        {tab === "notifications" ? (
          <NotificationsPanel rows={notifications} onToggle={toggleNotification} />
        ) : null}
        {tab === "security" ? <SecurityPanel values={security} onChange={updateSecurity} /> : null}
        {tab === "integrations" ? (
          <IntegrationsPanel rows={integrations} onToggle={toggleIntegration} />
        ) : null}
      </div>

      {dirty ? (
        <div className="settings__savebar">
          <span>
            <Icon name="alertCircle" size={15} />
            You have unsaved changes
          </span>
          <div>
            <Button variant="ghost" size="sm" onClick={() => setDirty(false)}>
              Discard
            </Button>
            <Button variant="primary" size="sm" icon="check" onClick={() => setDirty(false)}>
              Save changes
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
