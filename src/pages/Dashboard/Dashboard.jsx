import { useState } from "react";
import useAuth from "../../hooks/useAuth.js";
import StatCardsRow from "../../components/dashboard/StatCardsRow/StatCardsRow.jsx";
import VerificationQueue from "../../components/dashboard/VerificationQueue/VerificationQueue.jsx";
import RevenueOverview from "../../components/dashboard/RevenueOverview/RevenueOverview.jsx";
import CenterStatus from "../../components/dashboard/CenterStatus/CenterStatus.jsx";
import VerificationTrend from "../../components/dashboard/VerificationTrend/VerificationTrend.jsx";
import SubscriptionOverview from "../../components/dashboard/SubscriptionOverview/SubscriptionOverview.jsx";
import SupportOverview from "../../components/dashboard/SupportOverview/SupportOverview.jsx";
import TopCities from "../../components/dashboard/TopCities/TopCities.jsx";
import RecentActivities from "../../components/dashboard/RecentActivities/RecentActivities.jsx";
import Announcements from "../../components/dashboard/Announcements/Announcements.jsx";
import UpcomingBirthdays from "../../components/dashboard/UpcomingBirthdays/UpcomingBirthdays.jsx";
import QuickLinks from "../../components/dashboard/QuickLinks/QuickLinks.jsx";
import SelectPill from "../../components/ui/SelectPill/SelectPill.jsx";
import "./Dashboard.css";

const dateOptions = ["Jul 24, 2026", "Jul 23, 2026", "Jul 22, 2026", "This Week"];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const [date, setDate] = useState(dateOptions[0]);
  const { user } = useAuth();

  // First name only — "Good morning, Sneha" reads better than the full name.
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="dashboard">
      <header className="dashboard__head">
        <div>
          <h1 className="dashboard__greeting">
            {greeting()}, {firstName}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="dashboard__subtitle">Here&apos;s what&apos;s happening with Kribble today.</p>
        </div>

        <SelectPill
          value={date}
          options={dateOptions}
          onChange={setDate}
          leadingIcon="calendar"
          size="md"
        />
      </header>

      <StatCardsRow />

      <div className="dashboard__grid">
        <div className="dashboard__column">
          <VerificationQueue />
          <div className="dashboard__pair">
            <CenterStatus />
            <VerificationTrend />
          </div>
          <TopCities />
        </div>

        <div className="dashboard__column">
          <RevenueOverview />
          <div className="dashboard__pair">
            <SubscriptionOverview />
            <SupportOverview />
          </div>
          <RecentActivities />
        </div>
      </div>

      <div className="dashboard__bottom">
        <Announcements />
        <UpcomingBirthdays />
        <QuickLinks />
      </div>
    </div>
  );
}
