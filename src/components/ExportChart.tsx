import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import { ChartDataPoint } from "@/data/mockData";

interface ExportChartProps {
  data: ChartDataPoint[];
  height?: number;
  title?: string;
}

const ExportChart = ({ data, height = 350, title }: ExportChartProps) => {
  const todayIndex = data.findIndex((d) => d.date.includes("Today"));
  const todayLabel = todayIndex >= 0 ? data[todayIndex].date : undefined;

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {title && (
        <h3 className="text-foreground font-semibold text-lg mb-4">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 18%)" />
          <XAxis
            dataKey="date"
            stroke="hsl(218 11% 65%)"
            tick={{ fill: "hsl(218 11% 65%)", fontSize: 12 }}
          />
          <YAxis
            stroke="hsl(218 11% 65%)"
            tick={{ fill: "hsl(218 11% 65%)", fontSize: 12 }}
            label={{
              value: "Volume (kt)",
              angle: -90,
              position: "insideLeft",
              fill: "hsl(218 11% 65%)",
              fontSize: 12,
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(0 0% 11%)",
              border: "1px solid hsl(0 0% 18%)",
              borderRadius: "8px",
              color: "hsl(0 0% 93%)",
            }}
          />
          <Legend />
          {todayLabel && (
            <ReferenceLine
              x={todayLabel}
              stroke="hsl(218 11% 65%)"
              strokeDasharray="4 4"
              label={{
                value: "Today",
                position: "top",
                fill: "hsl(218 11% 65%)",
                fontSize: 12,
              }}
            />
          )}
          <Line
            type="monotone"
            dataKey="historical"
            stroke="hsl(156 65% 53%)"
            strokeWidth={2.5}
            dot={{ fill: "hsl(156 65% 53%)", r: 3 }}
            name="Historical"
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="hsl(0 84% 60%)"
            strokeWidth={2.5}
            strokeDasharray="0"
            dot={{ fill: "hsl(0 84% 60%)", r: 3 }}
            name="Predicted"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExportChart;
