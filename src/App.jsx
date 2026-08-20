import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import DashboardLayout from "./components/layout/DashboardLayout/DashboardLayout.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import Login from "./pages/Login/Login.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Verifications from "./pages/Verifications/Verifications.jsx";
import DaycareCenters from "./pages/DaycareCenters/DaycareCenters.jsx";
import Subscriptions from "./pages/Subscriptions/Subscriptions.jsx";
import SupportTickets from "./pages/SupportTickets/SupportTickets.jsx";
import Reports from "./pages/Reports/Reports.jsx";
import Users from "./pages/Users/Users.jsx";
import Notifications from "./pages/Notifications/Notifications.jsx";
import Settings from "./pages/Settings/Settings.jsx";
import "./App.css";

/**
 * /login is the only public route. Everything else sits behind
 * <ProtectedRoute /> and renders inside <DashboardLayout />, so the sidebar
 * and topbar mount once and only the page area swaps on navigation.
 */
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="verifications" element={<Verifications />} />
          <Route path="centers" element={<DaycareCenters />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="support-tickets" element={<SupportTickets />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={<Users />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      {/* One toaster for the whole app — every page calls toast() directly. */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "10px",
            background: "#17182b",
            color: "#fff",
            fontSize: "13px",
            maxWidth: "420px",
            whiteSpace: "pre-line",
          },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
          error: { duration: 6000, iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />
    </>
  );
}
