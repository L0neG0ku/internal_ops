import { useMemo, useState } from "react";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import ChipGroup from "../../components/ui/ChipGroup/ChipGroup.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination/Pagination.jsx";
import Icon from "../../icons/Icon.jsx";
import { ErrorState } from "../../components/ui/LoadState/LoadState.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import * as ops from "../../api/ops.js";
import { relativeLabel } from "../../lib/mappers.js";
import "./Notifications.css";

/**
 * What happened on the platform, worth a person's attention.
 *
 * This is the audit log, filtered — nothing new is written to produce it.
 * Every event here was already being recorded for accountability, so the
 * feed costs a query rather than a second write on every action.
 *
 * **Read state is per person.** Several people work this console, and one
 * agent marking a centre submission as seen must not clear it for everybody
 * else. That is why "mark all read" writes rows rather than flipping a flag
 * on the event.
 *
 * The categories are not decoration. "Safety" is first because an emergency
 * raised at a centre is the only thing on this screen that might need
 * somebody to stand up.
 */

const CHIPS = [
  { id: "all", label: "All" },
  { id: "safety", label: "Safety" },
  { id: "verification", label: "Verification" },
  { id: "admissions", label: "Admissions" },
  { id: "support", label: "Support" },
  { id: "billing", label: "Billing" },
  { id: "platform", label: "Platform" },
];

/** Which icon and tone a category reads as. Safety is the loud one. */
const LOOK = {
  safety: { icon: "alertTriangle", tone: "danger" },
  verification: { icon: "shieldCheck", tone: "brand" },
  admissions: { icon: "inbox", tone: "success" },
  support: { icon: "headset", tone: "info" },
  billing: { icon: "card", tone: "warning" },
  platform: { icon: "settings", tone: "neutral" },
};

const PER_PAGE = 25;

export default function Notifications() {
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  const params = useMemo(
    () => ({
      page,
      per_page: PER_PAGE,
      ...(category === "all" ? {} : { category }),
    }),
    [category, page]
  );

  const {
    data: rows,
    meta,
    loading,
    error,
    reload,
  } = useApiResource((signal) => ops.activity(params, { signal }), [JSON.stringify(params)]);

  const { data: counts, reload: reloadCounts } = useApiResource(
    (signal) => ops.activityCounts({ signal }),
    []
  );

  const unread = counts?.counts?.all ?? 0;

  const chips = CHIPS.map((chip) => ({
    ...chip,
    count: counts?.counts?.[chip.id] ?? 0,
  }));

  const refresh = () => {
    reload();
    reloadCounts();
  };

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
      refresh();
    } finally {
      setBusy(false);
    }
  };

  const markAllRead = () => run(() => ops.markActivityRead({ all: true }));
  const markRead = (id) => run(() => ops.markActivityRead({ ids: [id] }));

  const items = rows || [];
  const total = meta?.total ?? items.length;

  return (
    <div className="page">
      <PageHeader
        title="Notifications"
        subtitle={
          unread
            ? `${unread} unread across the platform.`
            : "You're all caught up."
        }
        actions={
          <Button
            icon="checkCircle"
            onClick={markAllRead}
            disabled={unread === 0 || busy}
          >
            Mark all as read
          </Button>
        }
      />

      <ChipGroup
        chips={chips}
        active={category}
        onChange={(next) => {
          setCategory(next);
          // A new filter from page 4 would otherwise show an empty list and
          // read as "nothing here".
          setPage(1);
        }}
      />

      <Card>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !items.length ? (
          <EmptyState
            icon="bell"
            title={loading ? "Loading…" : "Nothing here"}
            description={
              loading
                ? "Reading the platform log."
                : category === "all"
                  ? "No platform activity has been recorded yet. Approvals, applications, tickets and emergencies all appear here as they happen."
                  : "No activity in this category."
            }
          />
        ) : (
          <>
            <ul className="notifications__list">
              {items.map((item) => {
                const look = LOOK[item.category] || LOOK.platform;
                return (
                  <li
                    key={item.id}
                    className={`notifications__item${item.unread ? " is-unread" : ""}`}
                  >
                    <span className={`notifications__mark tone-${look.tone}`}>
                      <Icon name={look.icon} size={17} />
                    </span>

                    <div className="notifications__body">
                      <strong>{item.title}</strong>
                      <p>
                        {item.detail ? (
                          <span className="notifications__detail">{item.detail}</span>
                        ) : null}
                        {item.actor_name ? (
                          <span className="notifications__actor">by {item.actor_name}</span>
                        ) : null}
                        <span className="notifications__when">
                          {relativeLabel(item.occurred_at)}
                        </span>
                      </p>
                    </div>

                    {item.unread ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => markRead(item.id)}
                        disabled={busy}
                      >
                        Mark read
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <Pagination
              page={page}
              pageSize={PER_PAGE}
              total={total}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
