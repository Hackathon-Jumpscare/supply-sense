import { Badge } from "@/components/ui/badge";
import { TimelineEvent } from "@/data/mockData";

interface DisruptionTimelineProps {
  events: TimelineEvent[];
}

const tagStyles: Record<TimelineEvent["tagVariant"], string> = {
  infra: "bg-warning/20 text-warning border-transparent",
  market: "bg-primary/20 text-primary border-transparent",
  resolution: "bg-warning/20 text-warning border-transparent",
};

const DisruptionTimeline = ({ events }: DisruptionTimelineProps) => {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="text-[13px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
        Disruption Timeline
      </div>
      {events.map((event, i) => (
        <div
          key={i}
          className="py-2.5 border-b border-border last:border-b-0 last:pb-0"
        >
          <div className="text-[11px] text-muted-foreground mb-0.5">
            {event.date}
          </div>
          <div className="text-[13px] text-foreground leading-snug mb-1">
            {event.headline}
          </div>
          <Badge
            variant="outline"
            className={`text-[10px] px-2 py-0.5 rounded-md ${tagStyles[event.tagVariant]}`}
          >
            {event.tagLabel}
          </Badge>
        </div>
      ))}
    </div>
  );
};

export default DisruptionTimeline;
