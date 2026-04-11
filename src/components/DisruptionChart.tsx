import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { QuarterlyDataPoint } from "@/types/api";

interface DisruptionChartProps {
  data: QuarterlyDataPoint[];
  disruptionQuarter: string;
  disruptionLabel?: string;
  height?: number;
}

const DisruptionChart = ({
  data,
  disruptionQuarter,
  disruptionLabel = "Predicted Start of Disruption",
  height = 260,
}: DisruptionChartProps) => {
  const yDomain = useMemo(() => {
    const values = data.flatMap((d) =>
      [d.normal, d.disrupted].filter((v): v is number => v !== null)
    );
    const dataMin = Math.min(...values);
    const dataMax = Math.max(...values);
    const range = dataMax - dataMin || 1;
    return [
      Math.floor((dataMin - range * 0.2) * 10) / 10,
      Math.ceil((dataMax + range * 0.2) * 10) / 10,
    ];
  }, [data]);

  return (
    <div className="bg-card border border-border rounded-lg p-4 pb-3">
      <div className="flex gap-5 mb-4 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <div className="w-2.5 h-2.5 rounded-full bg-primary" />
          Normal operations
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <div className="w-2.5 h-2.5 rounded-full bg-destructive" />
          Future Predictions
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <div className="w-2.5 h-0.5 bg-warning rounded-none" />
          {disruptionLabel}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 55, right: 45, left: 20, bottom: 15 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--secondary))" />
          <XAxis
            dataKey="quarter"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
            stroke="hsl(var(--muted-foreground))"
            interval={0}
            angle={45}
            textAnchor="start"
            height={50}
            label={{
              value: "Quarter",
              position: "insideBottom",
              offset: -5,
              fill: "hsl(var(--muted-foreground))",
              fontSize: 11,
            }}
          />
          <YAxis
            domain={yDomain}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
            stroke="hsl(var(--muted-foreground))"
            tickFormatter={(v: number) => v.toFixed(1) + " Mt"}
            label={{
              value: "Alumina production (Mt)",
              angle: -90,
              position: "insideLeft",
              fill: "hsl(var(--muted-foreground))",
              fontSize: 11,
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--secondary))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
              fontSize: 12,
            }}
            formatter={(value: number | null) =>
              value !== null ? [value.toFixed(1) + " Mt alumina", ""] : ["", ""]
            }
          />
          <ReferenceLine
            x={disruptionQuarter}
            stroke="hsl(var(--warning))"
            strokeDasharray="5 4"
            strokeWidth={1.5}
            label={{
              value: disruptionLabel,
              position: "top",
              fill: "hsl(var(--warning))",
              fontSize: 11,
            }}
          />
          <Line
            type="monotone"
            dataKey="normal"
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary) / 0.08)"
            strokeWidth={2.5}
            dot={{ fill: "hsl(var(--primary))", r: 4 }}
            connectNulls={false}
            name="Normal operations"
          />
          <Line
            type="monotone"
            dataKey="disrupted"
            stroke="hsl(var(--destructive))"
            fill="hsl(var(--destructive) / 0.07)"
            strokeWidth={2.5}
            dot={{ fill: "hsl(var(--destructive))", r: 4 }}
            connectNulls={false}
            name="Future Predictions"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DisruptionChart;
