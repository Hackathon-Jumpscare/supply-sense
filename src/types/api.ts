// --- Dashboard types ---

export interface QuarterlyDataPoint {
  quarter: string;
  normal: number | null;
  disrupted: number | null;
}

export interface MetricCardData {
  label: string;
  value: string;
  delta: string;
  deltaType: "neutral" | "negative" | "positive";
  valueSize?: "default" | "small";
}

export interface TimelineEvent {
  date: string;
  headline: string;
  tagLabel: string;
  tagVariant: "infra" | "market" | "resolution";
}

export interface RiskBarData {
  label: string;
  value: number;
  color: string;
  textColor: string;
  alertId: string;
}

export interface ActionItemData {
  number: number;
  text: string;
  meta: string;
  alertId: string;
}

// --- Alert types ---

export interface ChartDataPoint {
  date: string;
  historical: number | null;
  predicted: number | null;
}

export interface Signal {
  icon: string;
  title: string;
  description: string;
}

export interface Action {
  priority: number;
  title: string;
  description: string;
  urgency: "Immediate" | "24h" | "This Week";
}

export interface Partner {
  country: string;
  reliability: number;
  leadTime: string;
  notes: string;
}

export interface Alert {
  id: string;
  title: string;
  mineral: string;
  riskScore: number;
  riskLevel: "High" | "Medium" | "Low";
  description: string;
  predictedDrop: string;
  timeframe: string;
  cause: string;
  signals: Signal[];
  actions: Action[];
  partners: Partner[];
  chartData: ChartDataPoint[];
}

// --- Composite API response types ---

export interface QuarterlyChart {
  data: QuarterlyDataPoint[];
  disruptionQuarter: string | null;
}

export interface RiskAssessment {
  overallScore: number;
  overallLabel: string;
  bars: RiskBarData[];
}

export interface DashboardResponse {
  title: string;
  subtitle: string;
  metrics: MetricCardData[];
  quarterlyChart: QuarterlyChart;
  timeline: TimelineEvent[];
  risk: RiskAssessment;
  actions: ActionItemData[];
  alerts: Alert[];
}

export interface UploadResponse {
  status: "cached" | "processing";
  hash: string;
  message: string;
}

export interface StatusResponse {
  status: "ready" | "processing" | "error";
  source: "cache" | "ollama" | "openai" | "";
  message: string;
  cache_hash: string | null;
}
