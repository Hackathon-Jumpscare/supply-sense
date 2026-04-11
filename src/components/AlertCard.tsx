import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Alert } from "@/data/mockData";
import { Button } from "@/components/ui/button";

interface AlertCardProps {
  alert: Alert;
}

const AlertCard = ({ alert }: AlertCardProps) => {
  const navigate = useNavigate();

  const riskColor =
    alert.riskLevel === "High"
      ? "text-destructive"
      : alert.riskLevel === "Medium"
      ? "text-warning"
      : "text-success";

  const riskBg =
    alert.riskLevel === "High"
      ? "bg-destructive/10 border-destructive/30"
      : alert.riskLevel === "Medium"
      ? "bg-warning/10 border-warning/30"
      : "bg-success/10 border-success/30";

  return (
    <div className="bg-card border border-border rounded-lg p-5 flex flex-col gap-4 hover:border-primary/40 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className={`w-5 h-5 ${riskColor}`} />
          <h3 className="text-foreground font-semibold">{alert.title}</h3>
        </div>
        <span
          className={`text-xs font-mono font-semibold px-2.5 py-1 rounded border ${riskBg} ${riskColor}`}
        >
          {alert.riskLevel} — {alert.riskScore}/100
        </span>
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed">
        {alert.description}
      </p>

      <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
        <span>Drop: {alert.predictedDrop}</span>
        <span>•</span>
        <span>ETA: {alert.timeframe}</span>
      </div>

      <Button
        onClick={() => navigate(`/alert/${alert.id}`)}
        className="mt-auto w-full"
      >
        View Action Plan
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );
};

export default AlertCard;
