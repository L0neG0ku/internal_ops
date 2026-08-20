import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../../../icons/Icon.jsx";
import Avatar from "../../ui/Avatar/Avatar.jsx";
import KebabMenu from "../../ui/KebabMenu/KebabMenu.jsx";
import useAuth from "../../../hooks/useAuth.js";
import { currentUser, workspaces } from "../../../data/navigation.js";
import { unreadCount } from "../../../data/notifications.js";
import "./Topbar.css";

const accountActions = [
  { id: "profile", label: "View profile", icon: "users" },
  { id: "settings", label: "Account settings", icon: "settings" },
  { id: "signout", label: "Sign out", icon: "arrowRight", tone: "danger" },
];

export default function Topbar({ onMenuClick }) {
  const [workspace, setWorkspace] = useState(workspaces[0].name);
  const [query, setQuery] = useState("");
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const account = user || currentUser;

  const handleAccountAction = async (item) => {
    if (item.id === "signout") {
      await signOut();
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="topbar">
      <button type="button" className="topbar__menu" onClick={onMenuClick} aria-label="Open menu">
        <Icon name="menu" size={20} />
      </button>

      <label className="topbar__workspace">
        <Icon name="building" size={16} />
        <select
          value={workspace}
          onChange={(event) => setWorkspace(event.target.value)}
          aria-label="Select workspace"
        >
          {workspaces.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" size={15} />
      </label>

      <div className="topbar__search">
        <Icon name="search" size={17} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search daycares, tickets, invoices, users..."
          aria-label="Search"
        />
        <kbd>⌘K</kbd>
      </div>

      <button type="button" className="topbar__quick">
        <Icon name="zap" size={16} />
        Quick Actions
        <Icon name="chevronDown" size={15} />
      </button>

      <Link to="/notifications" className="topbar__icon-btn" aria-label="Notifications">
        <Icon name="bell" size={19} />
        {unreadCount ? (
          <span className="topbar__count topbar__count--brand">{unreadCount}</span>
        ) : null}
      </Link>

      <button type="button" className="topbar__icon-btn" aria-label="Messages">
        <Icon name="message" size={19} />
        <span className="topbar__count topbar__count--success">3</span>
      </button>

      <KebabMenu
        items={accountActions}
        onSelect={handleAccountAction}
        align="right"
        label="Account menu"
        triggerClassName="topbar__user"
        trigger={
          <>
            <Avatar initials={account.initials} size={34} />
            <span className="topbar__user-text">
              <strong>{account.name}</strong>
              <small>{account.role}</small>
            </span>
            <Icon name="chevronDown" size={15} />
          </>
        }
      />
    </header>
  );
}
