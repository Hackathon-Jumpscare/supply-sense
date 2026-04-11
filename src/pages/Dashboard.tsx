import MetricCard from "@/components/MetricCard";
import DisruptionChart from "@/components/DisruptionChart";
import DisruptionTimeline from "@/components/DisruptionTimeline";
import RiskAssessment from "@/components/RiskAssessment";
import {
  dashboardTitle,
  dashboardSubtitle,
  metricsData,
  quarterlyChartData,
  disruptionQuarter,
  timelineEvents,
  overallRiskScore,
  overallRiskLabel,
  riskBars,
  actionItems,
} from "@/data/mockData";
import { Activity } from "lucide-react";

const Dashboard = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          {dashboardTitle}
        </h1>
        <h2 className="text-sm text-muted-foreground mt-1">{dashboardSubtitle}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {metricsData.map((metric, i) => (
          <MetricCard key={i} {...metric} />
        ))}
      </div>

      <DisruptionChart
        data={quarterlyChartData}
        disruptionQuarter={disruptionQuarter}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DisruptionTimeline events={timelineEvents} />
        <RiskAssessment
          overallScore={overallRiskScore}
          overallLabel={overallRiskLabel}
          riskBars={riskBars}
          actionItems={actionItems}
        />
      </div>
    </div>
  );
};

export default Dashboard;
