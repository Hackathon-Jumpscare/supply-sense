import { Activity } from "lucide-react";
import MetricCard from "@/components/MetricCard";
import DisruptionChart from "@/components/DisruptionChart";
import DisruptionTimeline from "@/components/DisruptionTimeline";
import RiskAssessment from "@/components/RiskAssessment";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import ErrorBanner from "@/components/ErrorBanner";
import { useDashboard } from "@/hooks/useApi";

const Dashboard = () => {
  const { data, isLoading, isError, error, refetch } = useDashboard();

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !data) return <ErrorBanner message={error?.message || "No dashboard data available"} onRetry={() => refetch()} />;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          {data.title}
        </h1>
        <h2 className="text-sm text-muted-foreground mt-1">{data.subtitle}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {data.metrics.map((metric, i) => (
          <MetricCard key={i} {...metric} />
        ))}
      </div>

      <DisruptionChart
        data={data.quarterlyChart.data}
        disruptionQuarter={data.quarterlyChart.disruptionQuarter || ""}
        disruptionLabel={`Predicted Start of Disruption (${data.quarterlyChart.disruptionQuarter || ""})`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DisruptionTimeline events={data.timeline} />
        <RiskAssessment
          overallScore={data.risk.overallScore}
          overallLabel={data.risk.overallLabel}
          riskBars={data.risk.bars}
          actionItems={data.actions}
        />
      </div>
    </div>
  );
};

export default Dashboard;
