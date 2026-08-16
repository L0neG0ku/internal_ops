import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import ChipGroup from "../../components/ui/ChipGroup/ChipGroup.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import Icon from "../../icons/Icon.jsx";
import {
  notificationCategories,
  notificationGroups,
  notifications as seed,
} from "../../data/notifications.js";
import "./Notifications.css";

export default function Notifications() {
  const [items, setItems] = useState(seed);
  const [category, setCategory] = useState("all");

  const chips = useMemo(
    () =>
      notificationCategories.map((chip) => ({
        ...chip,
        count:
          chip.id === "all"
            ? items.filter((item) => item.unread).length
            : items.filter((item) => item.category === chip.id && item.unread).length,
      })),
    [items]
  );

  const visible = items.filter((item) => category === "all" || item.category === category);
  const unread = items.filter((item) => item.unread).length;

  const markAllRead = () => setItems((current) => current.map((item) => ({ ...item, unread: false })));
  const markRead = (id) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)));

  return (
    <div className="page">
      <PageHeader
        title="Notifications"
        subtitle={
          unread ? `You have ${unread} unread notifications.` : "You're all caught up."
        }
        actions={
          <Button icon="checkCircle" onClick={markAllRead} disabled={unread === 0}>
            Mark all as read
          </Button>
        }
      />

      <ChipGroup chips={chips} active={category} onChange={setCategory} />

      <Card>
        {visible.length === 0 ? (
          <EmptyState
            icon="bell"
            title="Nothing here"
            description="There are no notifications in this category right now."
          />
        ) : (
          notificationGroups.map((group) => {
            const groupItems = visible.filter((item) => item.group === group);
            if (groupItems.length === 0) return null;

            return (
              <section key={group} className="notif__group">
                <h2>{group}</h2>
                <ul>
                  {groupItems.map((item) => (
                    <li key={item.id} className={`notif__item ${item.unread ? "is-unread" : ""}`.trim()}>
                      <span className={`notif__icon tone-${item.tone}`}>
                        <Icon name={item.icon} size={16} />
                      </span>

                      <div className="notif__body">
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                        <Link className="notif__link" to={item.link} onClick={() => markRead(item.id)}>
                          View details
                          <Icon name="arrowRight" size={13} />
                        </Link>
                      </div>

                      <div className="notif__meta">
                        <span>{item.when}</span>
                        {item.unread ? (
                          <button type="button" onClick={() => markRead(item.id)} className="notif__dot-btn">
                            <span className="notif__dot" />
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </Card>
    </div>
  );
}
