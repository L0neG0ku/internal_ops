import { Navigate, Route, Routes } from "react-router-dom";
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
  );
}
