import { useState } from "react";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import SelectPill from "../../ui/SelectPill/SelectPill.jsx";
import BarChart from "../../charts/BarChart/BarChart.jsx";
import { verificationTrend } from "../../../data/verifications.js";
import "./VerificationTrend.css";

const ranges = ["This Week", "Last Week", "This Month"];

export default function VerificationTrend() {
  const [range, setRange] = useState(verificationTrend.range);

  return (
    <Card className="verification-trend">
      <SectionHeader
        title="Verification Trend"
        action={<SelectPill value={range} options={ranges} onChange={setRange} />}
      />
      <BarChart bars={verificationTrend.bars} max={verificationTrend.max} />
    </Card>
  );
}
