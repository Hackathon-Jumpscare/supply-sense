import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ChartDataPoint } from "@/types/api";

interface ExportChartProps {
  data: ChartDataPoint[];
  height?: number;
  title?: string;
}

function ensureOverlap(data: ChartDataPoint[]): ChartDataPoint[] {
  const lastHistIdx = data.reduce(
    (best, d, i) => (d.historical !== null ? i : best),
    -1,
  );

  if (lastHistIdx < 0) return data;

  if (data[lastHistIdx].predicted !== null) return data;

  const firstPredIdx = data.findIndex(
    (d, i) => d.predicted !== null && i > lastHistIdx,
  );

  if (firstPredIdx < 0) return data;

  console.warn(
    `[ExportChart] LLM data missing overlap bridge between historical and predicted lines at index ${lastHistIdx}→${firstPredIdx}. Auto-fixing.`,
  );

  const result = [...data];

  result[lastHistIdx] = {
    ...result[lastHistIdx],
    predicted: result[firstPredIdx].predicted,
  };

  result[firstPredIdx] = {
    ...result[firstPredIdx],
    historical: result[lastHistIdx].historical,
  };

  return result;
}

const ExportChart = ({ data, height = 350, title }: ExportChartProps) => {
  const chartData = useMemo(() => ensureOverlap(data), [data]);

  const yDomain = useMemo(() => {
    const values = chartData.flatMap((d) =>
      [d.historical, d.predicted].filter((v): v is number => v !== null)
    );
    const dataMin = Math.min(...values);
    const dataMax = Math.max(...values);
    const range = dataMax - dataMin || 1;
    return [
      Math.floor((dataMin - range * 0.15) * 10) / 10,
      Math.ceil((dataMax + range * 0.15) * 10) / 10,
    ];
  }, [chartData]);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {title && (
        <h3 className="text-foreground font-semibold text-lg mb-4">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={chartData}
          margin={{ top: 45, right: 45, left: 20, bottom: 15 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--secondary))" />
          <XAxis
            dataKey="date"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          />
          <YAxis
            domain={yDomain}
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            label={{
              value: "Volume (kt)",
              angle: -90,
              position: "insideLeft",
              fill: "hsl(var(--muted-foreground))",
              fontSize: 12,
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--secondary))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="historical"
            stroke="hsl(var(--primary))"
            strokeWidth={2.5}
            dot={{ fill: "hsl(var(--primary))", r: 3 }}
            name="Historical"
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="hsl(var(--destructive))"
            strokeWidth={2.5}
            strokeDasharray="6 3"
            dot={{ fill: "hsl(var(--destructive))", r: 3 }}
            name="Predicted"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExportChart;
