import Drawer from "../../ui/Drawer/Drawer.jsx";
import {
  DrawerEntity,
  DrawerField,
  DrawerFields,
  DrawerSection,
} from "../../ui/Drawer/DrawerParts.jsx";
import Button from "../../ui/Button/Button.jsx";
import StatusPill from "../../ui/StatusPill/StatusPill.jsx";
import Icon from "../../../icons/Icon.jsx";
import { formatCurrency } from "../../../utils/format.js";
import "./CenterDrawer.css";

export default function CenterDrawer({ center, onClose, onToggleStatus }) {
  if (!center) return null;

  const isActive = center.status === "Active";

  return (
    <Drawer
      open
      title="Center Details"
      subtitle="Profile, plan and verification status"
      onClose={onClose}
      footer={
        <>
          <Button
            variant={isActive ? "danger" : "success"}
            size="sm"
            onClick={() => onToggleStatus(center.id)}
          >
            {isActive ? "Suspend" : "Reactivate"}
          </Button>
          <Button variant="secondary" size="sm" icon="mail">
            Message
          </Button>
          <Button variant="primary" size="sm">
            Full Profile
          </Button>
        </>
      }
    >
      <DrawerEntity
        icon={center.logo.icon}
        tone={center.logo.tone}
        title={center.name}
        subtitle={`ID: ${center.id}`}
        badge={<StatusPill status={center.status} />}
      />

      <DrawerSection title="Center Information">
        <DrawerFields>
          <DrawerField label="Owner Name" value={center.owner.name} />
          <DrawerField label="Joined On" value={center.joinedOn} />
          <DrawerField label="Email" value={center.owner.email} />
          <DrawerField label="Phone" value={center.owner.phone} />
          <DrawerField label="City" value={`${center.city}, ${center.state}`} />
          <DrawerField label="Address" value={center.address} />
        </DrawerFields>
      </DrawerSection>

      <DrawerSection title="Subscription">
        <div className="center-drawer__plan">
          <span className="center-drawer__plan-mark">
            <Icon name="card" size={18} />
          </span>
          <div>
            <strong>{center.plan.name}</strong>
            <small>{formatCurrency(center.plan.price)} / month</small>
          </div>
          <StatusPill status={center.plan.name} />
        </div>
      </DrawerSection>

      <DrawerSection title="Verification">
        <DrawerFields>
          <DrawerField label="Status" value={<StatusPill status={center.verification.status} />} />
          <DrawerField label="Updated" value={center.verification.note} />
        </DrawerFields>
      </DrawerSection>

      <DrawerSection title="At a glance">
        <ul className="center-drawer__stats">
          <li>
            <span>Children Enrolled</span>
            <strong>{center.children}</strong>
          </li>
          <li>
            <span>Account Status</span>
            <strong>{center.status}</strong>
          </li>
          <li>
            <span>Activity</span>
            <strong>{center.activity}</strong>
          </li>
        </ul>
      </DrawerSection>
    </Drawer>
  );
}
