import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Satellite, Ship, BarChart3, CloudLightning, Factory, CheckCircle2, Globe } from "lucide-react";
import { alerts } from "@/data/mockData";
import ExportChart from "@/components/ExportChart";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, React.ReactNode> = {
  satellite: <Satellite className="w-5 h-5 text-primary" />,
  ship: <Ship className="w-5 h-5 text-primary" />,
  chart: <BarChart3 className="w-5 h-5 text-primary" />,
  weather: <CloudLightning className="w-5 h-5 text-warning" />,
  factory: <Factory className="w-5 h-5 text-primary" />,
};

const urgencyColor: Record<string, string> = {
  Immediate: "text-destructive bg-destructive/10 border-destructive/30",
  "24h": "text-warning bg-warning/10 border-warning/30",
  "This Week": "text-primary bg-primary/10 border-primary/30",
};

const AlertDetails = () => {
  const { alertId } = useParams<{ alertId: string }>();
  const alert = alerts.find((a) => a.id === alertId);

  if (!alert) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Alert Not Found</h1>
        <p className="text-muted-foreground mb-6">
          No alert found with ID "{alertId}".
        </p>
        <Link to="/">
          <Button>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const riskColor =
    alert.riskLevel === "High" ? "text-destructive" : alert.riskLevel === "Medium" ? "text-warning" : "text-success";

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{alert.title}</h1>
          <p className="text-muted-foreground text-sm mt-1">{alert.description}</p>
        </div>
        <div
          className={`text-sm font-mono font-semibold px-3 py-1.5 rounded border self-start ${
            alert.riskLevel === "High"
              ? "bg-destructive/10 border-destructive/30"
              : "bg-warning/10 border-warning/30"
          } ${riskColor}`}
        >
          Risk: {alert.riskScore}/100
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <ExportChart
            data={alert.chartData}
            title={`${alert.mineral} Export Volume Forecast`}
            height={280}
          />

          <div className="bg-card border border-border rounded-lg p-5 space-y-4">
            <h3 className="text-foreground font-semibold">Signals Detected</h3>
            <div className="space-y-3">
              {alert.signals.map((signal, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-3 bg-secondary/50 rounded-md border border-border"
                >
                  <div className="mt-0.5">{iconMap[signal.icon] || <BarChart3 className="w-5 h-5 text-primary" />}</div>
                  <div>
                    <h4 className="text-foreground text-sm font-medium">{signal.title}</h4>
                    <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
                      {signal.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-lg p-5 space-y-4">
            <h3 className="text-foreground font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Prioritised Action Plan
            </h3>
            <div className="space-y-3">
              {alert.actions.map((action) => (
                <div
                  key={action.priority}
                  className="p-4 bg-secondary/50 rounded-md border border-border"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground text-sm font-semibold">
                      {action.priority}. {action.title}
                    </span>
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded border ${urgencyColor[action.urgency]}`}
                    >
                      {action.urgency}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {action.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-5 space-y-4">
            <h3 className="text-foreground font-semibold flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Alternative Trade Partners
            </h3>
            <div className="space-y-3">
              {alert.partners.map((partner) => (
                <div
                  key={partner.country}
                  className="flex items-center justify-between p-3 bg-secondary/50 rounded-md border border-border"
                >
                  <div>
                    <h4 className="text-foreground text-sm font-medium">{partner.country}</h4>
                    <p className="text-muted-foreground text-xs mt-0.5">{partner.notes}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <div className="text-sm font-mono text-success">{partner.reliability}%</div>
                    <div className="text-xs text-muted-foreground">{partner.leadTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertDetails;
