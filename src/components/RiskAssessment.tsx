import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { RiskBarData, ActionItemData } from "@/data/mockData";

interface RiskAssessmentProps {
  overallScore: number;
  overallLabel: string;
  riskBars: RiskBarData[];
  actionItems: ActionItemData[];
}

const RiskAssessment = ({
  overallScore,
  overallLabel,
  riskBars,
  actionItems,
}: RiskAssessmentProps) => {
  const navigate = useNavigate();

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
        Risk Assessment & Actions
      </div>

      <div className="text-center mb-4 p-3 bg-destructive/10 rounded-md">
        <div className="text-3xl font-medium text-destructive">
          {overallScore}
        </div>
        <div className="text-xs text-destructive mt-0.5">{overallLabel}</div>
      </div>

      <div className="mb-3.5 space-y-2">
        {riskBars.map((bar) => (
          <button
            key={bar.label}
            onClick={() => navigate(`/alert/${bar.alertId}`)}
            className="flex items-center gap-2.5 w-full text-left group cursor-pointer rounded-md px-1.5 py-1.5 -mx-1.5 -my-1 hover:bg-secondary/60 hover:border-primary/30 transition-colors border border-transparent"
          >
            <span className="text-[11px] text-muted-foreground min-w-[80px] group-hover:text-foreground transition-colors">
              {bar.label}
            </span>
            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${bar.color}`}
                style={{ width: `${bar.value}%` }}
              />
            </div>
            <span
              className={`text-xs font-medium min-w-[36px] text-right ${bar.textColor}`}
            >
              {bar.value}
            </span>
            <ArrowRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>

      {actionItems.map((item) => (
        <button
          key={item.number}
          onClick={() => navigate(`/alert/${item.alertId}`)}
          className="flex gap-2.5 py-2.5 items-start w-full text-left group cursor-pointer rounded-md px-2 transition-colors border border-transparent hover:bg-secondary/60 hover:border-primary/30"
        >
          <div className="w-[22px] h-[22px] rounded-full bg-secondary flex items-center justify-center text-[11px] font-medium text-muted-foreground shrink-0 mt-0.5 group-hover:bg-primary/20 group-hover:text-primary transition-colors tabular-nums leading-none">
            {item.number}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] text-foreground leading-snug">
              {item.text}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {item.meta}
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
        </button>
      ))}
    </div>
  );
};

export default RiskAssessment;
