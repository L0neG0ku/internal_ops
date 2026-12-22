import { useMemo, useState } from "react";
import Drawer from "../../ui/Drawer/Drawer.jsx";
import {
  DrawerEntity,
  DrawerField,
  DrawerFields,
  DrawerSection,
} from "../../ui/Drawer/DrawerParts.jsx";
import Button from "../../ui/Button/Button.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import StatusPill from "../../ui/StatusPill/StatusPill.jsx";
import Icon from "../../../icons/Icon.jsx";
import { ErrorState } from "../../ui/LoadState/LoadState.jsx";
import MapPin from "./MapPin.jsx";
import DocumentList from "../../verifications/DocumentList/DocumentList.jsx";
import PhotoGrid from "../../verifications/PhotoGrid/PhotoGrid.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { formatCurrency } from "../../../utils/format.js";
import { mapDaycareDetail } from "../../../lib/mappers.js";
import "./CenterDrawer.css";

const MIN_REASON = 5;

export default function CenterDrawer({ daycareId, canDecide, onClose, onSetListing }) {
  const [pullingReason, setPullingReason] = useState(null);
  const [working, setWorking] = useState(false);

  const { data, loading, error, reload } = useApiResource(
    (signal) => ops.getDaycare(daycareId, { signal }),
    [daycareId]
  );

  const center = useMemo(() => (data ? mapDaycareDetail(data) : null), [data]);

  const handlePublish = async () => {
    setWorking(true);
    try {
      await onSetListing(center, true);
      reload();
    } finally {
      setWorking(false);
    }
  };

  const handleUnpublish = async () => {
    if ((pullingReason || "").trim().length < MIN_REASON) return;
    setWorking(true);
    try {
      await onSetListing(center, false, pullingReason.trim());
      setPullingReason(null);
      reload();
    } finally {
      setWorking(false);
    }
  };

  if (error) {
    return (
      <Drawer open title="Center Details" onClose={onClose}>
        <ErrorState error={error} onRetry={reload} />
      </Drawer>
    );
  }

  if (!center) {
    return (
      <Drawer open title="Center Details" subtitle="Loading…" onClose={onClose}>
        <div className="center-drawer__loading" role="status">
          <span className="center-drawer__spinner" aria-hidden="true" />
          Fetching the centre record…
        </div>
      </Drawer>
    );
  }

  // Only an APPROVED or already-PUBLISHED centre can have its listing toggled;
  // the API enforces this too, but a disabled button explains it better than
  // a 409 does.
  const canToggleListing =
    canDecide && ["Approved", "Published", "Suspended"].includes(center.status);

  return (
    <Drawer
      open
      title="Center Details"
      subtitle={`${center.publicId} · joined ${center.joinedOn}`}
      onClose={onClose}
      footer={
        canToggleListing ? (
          center.isPublished ? (
            <Button
              variant="danger"
              size="sm"
              disabled={working}
              onClick={() => setPullingReason(pullingReason === null ? "" : null)}
            >
              {pullingReason === null ? "Unpublish" : "Cancel"}
            </Button>
          ) : (
            <Button variant="success" size="sm" disabled={working} onClick={handlePublish}>
              {working ? "Publishing…" : "Publish listing"}
            </Button>
          )
        ) : (
          <p className="center-drawer__hint">
            <Icon name="alertCircle" size={14} />
            {canDecide
              ? "Listings can only be changed once a centre is approved."
              : "Your role can view centres but not change their listing."}
          </p>
        )
      }
    >
      <DrawerEntity
        icon={center.logo.icon}
        tone={center.logo.tone}
        title={center.name}
        subtitle={`ID: ${center.publicId}`}
        badge={<StatusPill status={center.status} />}
      />

      {pullingReason !== null ? (
        <div className="center-drawer__pull">
          <label htmlFor="pull-reason">Why is this listing being pulled?</label>
          <textarea
            id="pull-reason"
            rows={3}
            autoFocus
            value={pullingReason}
            placeholder="e.g. Licence lapsed on 12 Aug — pending renewal."
            onChange={(event) => setPullingReason(event.target.value)}
          />
          <Button
            variant="danger"
            size="sm"
            disabled={working || pullingReason.trim().length < MIN_REASON}
            onClick={handleUnpublish}
          >
            {working ? "Pulling…" : "Confirm unpublish"}
          </Button>
        </div>
      ) : null}

      <DrawerSection title="Center Information">
        <DrawerFields>
          <DrawerField label="Owner Name" value={center.owner.name} />
          <DrawerField label="Centre Type" value={center.centreType || "—"} />
          <DrawerField label="Email" value={center.owner.email} />
          <DrawerField label="Phone" value={center.owner.phone} />
          <DrawerField label="City" value={[center.city, center.state].filter(Boolean).join(", ")} />
          <DrawerField label="Capacity" value={center.capacity ?? "—"} />
          <DrawerField label="Address" value={center.address} />
          <DrawerField label="Classrooms" value={center.classrooms} />
        </DrawerFields>
      </DrawerSection>

      {/* Directly under the address, because that is what it is: the part of
          the address a machine can use. A parent's "centres near me" has
          nothing to sort on until this is filled in. */}
      <DrawerSection title="Map pin">
        <MapPin center={center} canEdit={canDecide} onSaved={reload} />
      </DrawerSection>

      <DrawerSection title="Listing">
        <div className="center-drawer__plan">
          <span className="center-drawer__plan-mark">
            <Icon name={center.isPublished ? "shieldCheck" : "eyeOff"} size={18} />
          </span>
          <div>
            <strong>{center.listing}</strong>
            <small>
              {center.isPublished
                ? `Live since ${center.publishedOn}`
                : "Not visible in the parent app"}
            </small>
          </div>
          <Badge tone={center.verifiedBadge ? "success" : "neutral"}>
            {center.verifiedBadge ? "Verified" : "Unverified"}
          </Badge>
        </div>
      </DrawerSection>

      {center.feeFullDay || center.feeHalfDay || center.feeAdmission ? (
        <DrawerSection title="Fees">
          <DrawerFields>
            <DrawerField
              label="Full day"
              value={center.feeFullDay ? `${formatCurrency(center.feeFullDay)} / month` : "—"}
            />
            <DrawerField
              label="Half day"
              value={center.feeHalfDay ? `${formatCurrency(center.feeHalfDay)} / month` : "—"}
            />
            <DrawerField
              label="Admission"
              value={center.feeAdmission ? formatCurrency(center.feeAdmission) : "—"}
            />
            <DrawerField
              label="Meals"
              value={center.mealsProvided ? "Provided" : "Not provided"}
            />
          </DrawerFields>
        </DrawerSection>
      ) : null}

      <DrawerSection title={`Documents (${center.documentsVerified}/${center.documentsTotal})`}>
        <DocumentList documents={center.documents} canReview={false} />
      </DrawerSection>

      {center.photos.length ? (
        <DrawerSection title={`Photos (${center.photos.length})`}>
          <PhotoGrid photos={center.photos} />
        </DrawerSection>
      ) : null}

      <DrawerSection title="Verification History">
        {center.verifications.length ? (
          <ul className="center-drawer__history">
            {center.verifications.map((verification) => (
              <li key={verification.id}>
                <StatusPill status={verification.status} />
                <div>
                  <strong>{verification.publicId}</strong>
                  <small>
                    Submitted {verification.submittedOn}
                    {verification.decidedAt ? ` · decided ${verification.decidedAt}` : ""}
                    {verification.reviewer ? ` · ${verification.reviewer.short}` : ""}
                  </small>
                  {verification.note ? <p>{verification.note}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="center-drawer__empty">This centre has never been submitted for review.</p>
        )}
      </DrawerSection>

      <DrawerSection title="At a glance">
        <ul className="center-drawer__stats">
          <li>
            <span>CCTV</span>
            <strong>{center.cctvAvailable ? "Yes" : "No"}</strong>
          </li>
          <li>
            <span>Rating</span>
            <strong>
              {center.ratingCount ? `${center.ratingAvg} (${center.ratingCount})` : "No reviews"}
            </strong>
          </li>
          <li>
            <span>Age groups</span>
            <strong>{center.ageGroups.length ? center.ageGroups.join(", ") : "—"}</strong>
          </li>
        </ul>
      </DrawerSection>

      {loading ? <p className="center-drawer__refreshing">Refreshing…</p> : null}
    </Drawer>
  );
}
