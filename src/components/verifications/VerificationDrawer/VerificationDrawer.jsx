import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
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
import { ErrorState } from "../../ui/LoadState/LoadState.jsx";
import DocumentList from "../DocumentList/DocumentList.jsx";
import PhotoGrid from "../PhotoGrid/PhotoGrid.jsx";
import ReviewTimeline from "../ReviewTimeline/ReviewTimeline.jsx";
import StageChecklist from "../StageChecklist/StageChecklist.jsx";
import DecisionDialog from "../DecisionDialog/DecisionDialog.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { mapVerificationDetail } from "../../../lib/mappers.js";
import "./VerificationDrawer.css";

/** Statuses past which nothing can be changed. */
const CLOSED = ["Approved", "Rejected"];

export default function VerificationDrawer({
  requestId,
  reviewers = [],
  canDecide,
  onClose,
  onAssign,
  onDecided,
  onChanged,
}) {
  const [busy, setBusy] = useState(null);
  const [dialog, setDialog] = useState(null);

  const { data, loading, error, reload } = useApiResource(
    (signal) => ops.getVerification(requestId, { signal }),
    [requestId]
  );

  const request = useMemo(() => (data ? mapVerificationDetail(data) : null), [data]);

  /** Run an API action, surface the result, refresh the drawer and the list. */
  const run = useCallback(
    async (key, action, successMessage) => {
      setBusy(key);
      try {
        await action();
        if (successMessage) toast.success(successMessage);
        reload();
        onChanged?.();
        return true;
      } catch (caught) {
        // approve() answers 422 with the exact list of what is missing.
        const blockers = caught?.extra?.blockers;
        if (Array.isArray(blockers) && blockers.length) {
          toast.error(`${caught.message}\n• ${blockers.join("\n• ")}`, { duration: 7000 });
        } else {
          toast.error(caught?.message || "That didn't work.");
        }
        return false;
      } finally {
        setBusy(null);
      }
    },
    [reload, onChanged]
  );

  const handleStageToggle = (stageId, completed) =>
    run(`stage:${stageId}`, () => ops.updateStages(requestId, { [stageId]: completed }));

  const handleDocument = (documentId, status) =>
    run(
      `doc:${documentId}`,
      () => ops.reviewDocument(documentId, status),
      status === "VERIFIED" ? "Document verified." : "Document rejected."
    );

  const handleStartReview = () =>
    run("start", () => ops.startReview(requestId), "Review started.");

  const handleReviewerChange = async (value) => {
    if (!value) return;
    setBusy("assign");
    try {
      await onAssign(requestId, value);
      reload();
    } finally {
      setBusy(null);
    }
  };

  /** Approve / reject / request-changes all need a note, so they go via a dialog. */
  const submitDialog = async ({ note, publishImmediately, documentIds }) => {
    const kind = dialog;
    let ok = false;

    if (kind === "approve") {
      ok = await run("approve", () => ops.approve(requestId, { note, publishImmediately }));
      if (ok) onDecided?.(publishImmediately ? "Approved and published." : "Approved.");
    } else if (kind === "reject") {
      ok = await run("reject", () => ops.reject(requestId, note));
      if (ok) onDecided?.("Request rejected.");
    } else if (kind === "changes") {
      ok = await run("changes", () => ops.requestChanges(requestId, note, documentIds));
      if (ok) onDecided?.("Sent back to the owner.");
    }

    if (ok) setDialog(null);
    return ok;
  };

  // --- Loading / error ------------------------------------------------------
  if (error) {
    return (
      <Drawer open title="Verification Details" onClose={onClose}>
        <ErrorState error={error} onRetry={reload} />
      </Drawer>
    );
  }

  if (!request) {
    return (
      <Drawer open title="Verification Details" subtitle="Loading…" onClose={onClose}>
        <div className="vd__loading" role="status">
          <span className="vd__spinner" aria-hidden="true" />
          Fetching the full record…
        </div>
      </Drawer>
    );
  }

  const isClosed = CLOSED.includes(request.status);
  const canStart = canDecide && request.status === "Pending";
  const blockers = request.approvalBlockers;

  return (
    <>
      <Drawer
        open
        title="Verification Details"
        subtitle={`${request.publicId} · submitted ${request.submittedOn.date}`}
        onClose={onClose}
        footer={
          isClosed ? (
            <p className="vd__closed">
              <Icon name="checkCircle" size={15} />
              This request was {request.status.toLowerCase()}
              {request.decidedAt ? ` on ${request.decidedAt.slice(0, 10)}` : ""}.
            </p>
          ) : canDecide ? (
            <>
              <Button
                variant="danger"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => setDialog("reject")}
              >
                Reject
              </Button>
              <Button
                variant="warning"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => setDialog("changes")}
              >
                Request Changes
              </Button>
              <Button
                variant="success"
                size="sm"
                disabled={Boolean(busy) || blockers.length > 0}
                title={blockers.length ? blockers.join("\n") : undefined}
                onClick={() => setDialog("approve")}
              >
                {busy === "approve" ? "Approving…" : "Approve"}
              </Button>
            </>
          ) : (
            <p className="vd__readonly">
              <Icon name="eye" size={15} />
              Your role can view this queue but not decide on it.
            </p>
          )
        }
      >
        <DrawerEntity
          icon={request.logo.icon}
          tone={request.logo.tone}
          title={request.name}
          subtitle={`ID: ${request.centerId}`}
          badge={<StatusPill status={request.status} />}
        />

        {blockers.length && !isClosed ? (
          <div className="vd__blockers" role="status">
            <strong>
              <Icon name="alertCircle" size={15} />
              Not ready to approve
            </strong>
            <ul>
              {blockers.map((blocker) => (
                <li key={blocker}>{blocker}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {canStart ? (
          <Button
            variant="primary"
            size="sm"
            className="vd__start"
            disabled={busy === "start"}
            onClick={handleStartReview}
          >
            {busy === "start" ? "Starting…" : "Start review"}
          </Button>
        ) : null}

        <DrawerSection title="Daycare Information">
          <DrawerFields>
            <DrawerField label="Owner Name" value={request.owner.name} />
            <DrawerField
              label="Submitted On"
              value={`${request.submittedOn.date} ${request.submittedOn.time}`}
            />
            <DrawerField label="Email" value={request.owner.email} />
            <DrawerField label="Centre Type" value={request.centreType || "—"} />
            <DrawerField
              label="Phone"
              value={
                <>
                  {request.owner.phone}
                  {request.phoneVerified ? (
                    <Icon name="checkCircle" size={13} className="vd__verified-tick" />
                  ) : null}
                </>
              }
            />
            <DrawerField label="Capacity" value={request.capacity ?? "—"} />
            <DrawerField label="Address" value={request.address} />
            <DrawerField label="City" value={[request.city, request.state].filter(Boolean).join(", ")} />
          </DrawerFields>
        </DrawerSection>

        <DrawerSection title="Review Stages">
          <StageChecklist
            stages={request.stages}
            disabled={!canDecide || isClosed}
            busyId={busy?.startsWith("stage:") ? busy.slice(6) : null}
            onToggle={handleStageToggle}
          />
        </DrawerSection>

        <DrawerSection
          title={`Documents (${request.documentsVerified}/${request.documentsTotal})`}
        >
          <DocumentList
            documents={request.documents}
            canReview={canDecide && !isClosed}
            busyId={busy?.startsWith("doc:") ? busy.slice(4) : null}
            onReview={handleDocument}
          />
        </DrawerSection>

        <DrawerSection title={`Photos (${request.photos.length})`}>
          <PhotoGrid photos={request.photos} />
        </DrawerSection>

        <DrawerSection title="Assign Reviewer">
          <div className="vd__select">
            <select
              value={request.reviewer?.id || ""}
              disabled={!canDecide || isClosed || busy === "assign"}
              onChange={(event) => handleReviewerChange(event.target.value)}
            >
              <option value="">Unassigned</option>
              {reviewers.map((reviewer) => (
                <option key={reviewer.id} value={reviewer.id}>
                  {reviewer.name}
                  {reviewer.openAssignments ? ` — ${reviewer.openAssignments} open` : ""}
                </option>
              ))}
            </select>
            <Icon name="chevronDown" size={15} />
          </div>
        </DrawerSection>

        {request.decisionNote ? (
          <DrawerSection title="Decision Note">
            <p className="vd__note">{request.decisionNote}</p>
          </DrawerSection>
        ) : null}

        <DrawerSection title="Timeline">
          <ReviewTimeline entries={request.timeline} />
        </DrawerSection>

        {loading ? <p className="vd__refreshing">Refreshing…</p> : null}
      </Drawer>

      {dialog ? (
        <DecisionDialog
          kind={dialog}
          documents={request.documents}
          onCancel={() => setDialog(null)}
          onSubmit={submitDialog}
        />
      ) : null}
    </>
  );
}
