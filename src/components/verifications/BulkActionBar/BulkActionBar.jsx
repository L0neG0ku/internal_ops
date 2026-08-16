import Button from "../../ui/Button/Button.jsx";
import Checkbox from "../../ui/Checkbox/Checkbox.jsx";
import KebabMenu from "../../ui/KebabMenu/KebabMenu.jsx";
import "./BulkActionBar.css";

const moreActions = [
  { id: "export", label: "Export selected", icon: "download" },
  { id: "remind", label: "Send reminder", icon: "mail" },
  { id: "flag", label: "Flag for audit", icon: "flag" },
];

export default function BulkActionBar({
  count,
  allChecked,
  someChecked,
  onToggleAll,
  onAssign,
  onApprove,
  onReject,
  onMore,
}) {
  const disabled = count === 0;

  return (
    <div className={`bulk-bar ${count > 0 ? "is-active" : ""}`.trim()}>
      <Checkbox
        checked={allChecked}
        indeterminate={!allChecked && someChecked}
        onChange={onToggleAll}
        label="Select all rows on this page"
      />

      <span className="bulk-bar__count">{count} Selected</span>

      <div className="bulk-bar__actions">
        <Button size="sm" variant="ghost" icon="userCheck" disabled={disabled} onClick={onAssign}>
          Assign Reviewer
        </Button>
        <Button size="sm" variant="ghost" icon="check" disabled={disabled} onClick={onApprove}>
          Approve
        </Button>
        <Button size="sm" variant="ghost" icon="close" disabled={disabled} onClick={onReject}>
          Reject
        </Button>
        <div className={disabled ? "bulk-bar__more is-disabled" : "bulk-bar__more"}>
          <KebabMenu items={moreActions} onSelect={onMore} />
        </div>
      </div>
    </div>
  );
}
