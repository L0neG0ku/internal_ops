import { NavLink, useNavigate } from "react-router-dom";
import Icon from "../../../icons/Icon.jsx";
import Avatar from "../../ui/Avatar/Avatar.jsx";
import KebabMenu from "../../ui/KebabMenu/KebabMenu.jsx";
// The mark, not the wordmark — "Kribble" is already spelled out beside it.
import mark from "../../../assets/kribble-mark.png";
import { navItems, sidebarAccount } from "../../../data/navigation.js";
import useAuth from "../../../hooks/useAuth.js";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import "./Sidebar.css";

const accountActions = [
  { id: "profile", label: "View profile", icon: "users" },
  { id: "settings", label: "Account settings", icon: "settings" },
  { id: "signout", label: "Sign out", icon: "arrowRight", tone: "danger" },
];

export default function Sidebar({ open, collapsed, onClose, onToggleCollapse }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const account = user || sidebarAccount;

  // The badge numbers, live.
  //
  // Two cheap stats calls, both already served to the pages they point at.
  // If either fails the badge simply does not render — a sidebar is not the
  // place to report an API error, and a stale or invented number beside a
  // real screen is exactly what this replaced.
  const { data: queueStats } = useApiResource((signal) => ops.verificationStats({ signal }), []);
  const { data: ticketStats } = useApiResource((signal) => ops.ticketStats({ signal }), []);

  const badges = {
    verifications: queueStats?.pending,
    tickets: ticketStats?.open,
  };

  const handleAccountAction = async (item) => {
    if (item.id === "signout") {
      await signOut();
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside className={`sidebar ${open ? "is-open" : ""} ${collapsed ? "is-collapsed" : ""}`.trim()}>
      <button
        type="button"
        className="sidebar__collapse"
        onClick={onToggleCollapse}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
      >
        <Icon name="chevronRight" size={14} strokeWidth={2.2} />
      </button>

      <div className="sidebar__brand">
        <img src={mark} alt="" className="sidebar__logo" />
        <span className="sidebar__brand-text">
          <strong>Kribble</strong>
          <small>Operations</small>
        </span>
        <button type="button" className="sidebar__close" onClick={onClose} aria-label="Close menu">
          <Icon name="close" size={18} />
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main">
        <ul>
          {navItems.map((item) => {
            const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
            return (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) => `sidebar__link ${isActive ? "is-active" : ""}`}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
              >
                <span className="sidebar__link-icon">
                  <Icon name={item.icon} size={19} />
                  {badge ? <span className="sidebar__link-dot" /> : null}
                </span>
                <span className="sidebar__link-label">{item.label}</span>
                {badge ? <span className="sidebar__link-badge">{badge}</span> : null}
              </NavLink>
            </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__help">
        <div className="sidebar__help-art" aria-hidden="true">
          <Icon name="headset" size={26} />
        </div>
        <h3>Need Help?</h3>
        <p>Visit our Help Center or contact support.</p>
        <button type="button" className="sidebar__help-cta">
          Go to Help Center
          <Icon name="arrowRight" size={14} />
        </button>
      </div>

      <div className="sidebar__account">
        <Avatar initials={account.initials} size={34} />
        <span className="sidebar__account-text">
          <strong>{account.name}</strong>
          <small>{account.role}</small>
        </span>
        <KebabMenu
          items={accountActions}
          onSelect={handleAccountAction}
          align="left"
          label="Account menu"
          className="sidebar__account-menu"
        />
      </div>
    </aside>
  );
}
