import { useState } from "react";
import Drawer from "../../ui/Drawer/Drawer.jsx";
import {
  DrawerEntity,
  DrawerField,
  DrawerFields,
  DrawerSection,
} from "../../ui/Drawer/DrawerParts.jsx";
import Button from "../../ui/Button/Button.jsx";
import Icon from "../../../icons/Icon.jsx";
import StatusPill from "../../ui/StatusPill/StatusPill.jsx";
import DocumentList from "../DocumentList/DocumentList.jsx";
import PhotoGrid from "../PhotoGrid/PhotoGrid.jsx";
import ReviewTimeline from "../ReviewTimeline/ReviewTimeline.jsx";
import { reviewers } from "../../../data/pools.js";
import "./VerificationDrawer.css";

export default function VerificationDrawer({ request, onClose, onDecision, onAssign }) {
  const [note, setNote] = useState(request?.notes || "");
  const [reviewerId, setReviewerId] = useState(request?.reviewer?.id || "");

  if (!request) return null;

  const handleReviewer = (value) => {
    setReviewerId(value);
    onAssign(request.id, reviewers.find((item) => item.id === value) || null);
  };

  return (
    <Drawer
      open
      title="Verification Details"
      subtitle="Review daycare verification request"
      onClose={onClose}
      footer={
        <>
          <Button variant="danger" size="sm" onClick={() => onDecision(request.id, "Rejected")}>
            Reject
          </Button>
          <Button
            variant="warning"
            size="sm"
            onClick={() => onDecision(request.id, "Changes Requested")}
          >
            Request Changes
          </Button>
          <Button variant="success" size="sm" onClick={() => onDecision(request.id, "Approved")}>
            Approve
          </Button>
        </>
      }
    >
      <DrawerEntity
        icon={request.logo.icon}
        tone={request.logo.tone}
        title={request.name}
        subtitle={`ID: ${request.centerId}`}
        badge={<StatusPill status={request.status} />}
      />

      <DrawerSection title="Daycare Information">
        <DrawerFields>
          <DrawerField label="Owner Name" value={request.owner.name} />
          <DrawerField
            label="Submitted On"
            value={`${request.submittedOn.date} ${request.submittedOn.time}`}
          />
          <DrawerField label="Email" value={request.owner.email} />
          <DrawerField label="Plan Requested" value={request.plan} />
          <DrawerField label="Phone" value={request.owner.phone} />
          <DrawerField label="Address" value={request.address} />
          <DrawerField label="City" value={`${request.city}, ${request.state}`} />
        </DrawerFields>
      </DrawerSection>

      <DrawerSection
        title={`Documents (${request.documentsVerified}/${request.documentsTotal})`}
        action={
          <button type="button" className="link-action">
            View All
          </button>
        }
      >
        <DocumentList documents={request.documents} />
      </DrawerSection>

      <DrawerSection
        title="Photos"
        action={
          <button type="button" className="link-action">
            View All
          </button>
        }
      >
        <PhotoGrid photos={request.photos} />
      </DrawerSection>

      <DrawerSection title="Internal Notes">
        <textarea
          className="vd__notes"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add notes about this verification..."
          rows={3}
        />
      </DrawerSection>

      <DrawerSection title="Assign Reviewer">
        <div className="vd__select">
          <select value={reviewerId} onChange={(event) => handleReviewer(event.target.value)}>
            <option value="">Unassigned</option>
            {reviewers.map((reviewer) => (
              <option key={reviewer.id} value={reviewer.id}>
                {reviewer.name}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={15} />
        </div>
      </DrawerSection>

      <DrawerSection title="Timeline">
        <ReviewTimeline entries={request.timeline} />
      </DrawerSection>
    </Drawer>
  );
}
