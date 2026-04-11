import { MetricCardData } from "@/data/mockData";

type MetricCardProps = MetricCardData;

const MetricCard = ({ label, value, delta, deltaType, valueSize }: MetricCardProps) => {
  const deltaColor =
    deltaType === "negative"
      ? "text-destructive"
      : deltaType === "positive"
        ? "text-success"
        : "text-muted-foreground";

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">
        {label}
      </div>
      <div
        className={`font-medium text-foreground ${
          valueSize === "small" ? "text-sm pt-1" : "text-xl"
        }`}
      >
        {value}
      </div>
      <div className={`text-xs mt-0.5 ${deltaColor}`}>{delta}</div>
    </div>
  );
};

export default MetricCard;
