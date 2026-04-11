import { Activity, Database } from "lucide-react";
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

  const usingFallback = "_usingFallback" in data && data._usingFallback;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-5">
      {usingFallback && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 border border-border rounded-md px-3 py-2">
          <Database className="w-3.5 h-3.5 shrink-0" />
          Showing static data — the backend is unavailable. Upload a CSV on the home page to see AI-generated analysis.
        </div>
      )}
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
