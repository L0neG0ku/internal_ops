import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar.jsx";
import Topbar from "../Topbar/Topbar.jsx";
import "./DashboardLayout.css";

const MOBILE_QUERY = "(max-width: 1023px)";

export default function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();

  // On narrow screens the sidebar is a drawer; on wide screens it collapses
  // to an icon rail. Keep the two from fighting each other on resize.
  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const sync = (event) => {
      if (!event.matches) setDrawerOpen(false);
    };

    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // Navigating always scrolls back to the top of the new page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const handleMenuClick = () => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      setDrawerOpen((value) => !value);
    } else {
      setCollapsed((value) => !value);
    }
  };

  return (
    <div className="layout">
      <Sidebar
        open={drawerOpen}
        collapsed={collapsed}
        onClose={() => setDrawerOpen(false)}
        onToggleCollapse={() => setCollapsed((value) => !value)}
      />

      {drawerOpen ? (
        <div className="layout__scrim" onClick={() => setDrawerOpen(false)} role="presentation" />
      ) : null}

      <div className="layout__main">
        <Topbar onMenuClick={handleMenuClick} />
        <main className="layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
