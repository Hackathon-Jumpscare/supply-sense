import ExportChart from "@/components/ExportChart";
import AlertCard from "@/components/AlertCard";
import { mainChartData, alerts } from "@/data/mockData";
import { Activity } from "lucide-react";

const Dashboard = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-3">
          <Activity className="w-6 h-6 text-primary" />
          Australian Mineral Export Volume Analytics
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Real-time monitoring and predictive disruption intelligence
        </p>
      </div>

      <ExportChart
        data={mainChartData}
        title="Aggregate Export Volume — All Minerals (kt)"
        height={380}
      />

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Active Disruption Alerts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
