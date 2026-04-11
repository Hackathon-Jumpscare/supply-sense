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

// --- Dashboard data ---

export const dashboardTitle = "Rio Tinto — alumina export monitor";
export const dashboardSubtitle =
  "Historical: Q1 2022 – Q1 2026 · Predicted: Q2 2026 – Q4 2027 · Queensland operations";

export const metricsData: MetricCardData[] = [
  {
    label: "CURRENT PRODUCTION",
    value: "2.1M t",
    delta: "Q1 2026 (latest)",
    deltaType: "neutral",
  },
  {
    label: "PREDICTED DROP",
    value: "1.8M t",
    delta: "▼ 14% Q2 2026",
    deltaType: "negative",
  },
  {
    label: "PREDICTED SHORTFALL",
    value: "−0.9M t",
    delta: "FY2026 forecast",
    deltaType: "negative",
  },
  {
    label: "PREDICTED DISRUPTION",
    value: "Q2 2026",
    delta: "Cyclone season risk",
    deltaType: "neutral",
    valueSize: "small",
  },
];

export const quarterlyChartData: QuarterlyDataPoint[] = [
  { quarter: "Q1 '22", normal: 1.8, disrupted: null },
  { quarter: "Q2 '22", normal: 1.8, disrupted: null },
  { quarter: "Q3 '22", normal: 1.7, disrupted: null },
  { quarter: "Q4 '22", normal: 1.9, disrupted: null },
  { quarter: "Q1 '23", normal: 1.9, disrupted: null },
  { quarter: "Q2 '23", normal: 1.9, disrupted: null },
  { quarter: "Q3 '23", normal: 1.8, disrupted: null },
  { quarter: "Q4 '23", normal: 1.9, disrupted: null },
  { quarter: "Q1 '24", normal: 2.0, disrupted: null },
  { quarter: "Q2 '24", normal: 1.9, disrupted: null },
  { quarter: "Q3 '24", normal: 1.8, disrupted: null },
  { quarter: "Q4 '24", normal: 1.9, disrupted: null },
  { quarter: "Q1 '25", normal: 2.0, disrupted: null },
  { quarter: "Q2 '25", normal: 2.0, disrupted: null },
  { quarter: "Q3 '25", normal: 1.9, disrupted: null },
  { quarter: "Q4 '25", normal: 2.0, disrupted: null },
  { quarter: "Q1 '26", normal: 2.1, disrupted: 2.1 },
  { quarter: "Q2 '26", normal: null, disrupted: 1.8 },
  { quarter: "Q3 '26", normal: null, disrupted: 1.9 },
  { quarter: "Q4 '26", normal: null, disrupted: 1.9 },
  { quarter: "Q1 '27", normal: null, disrupted: 2.0 },
  { quarter: "Q2 '27", normal: null, disrupted: 2.0 },
  { quarter: "Q3 '27", normal: null, disrupted: 2.1 },
  { quarter: "Q4 '27", normal: null, disrupted: 2.1 },
];

export const disruptionQuarter = "Q1 '26";

export const timelineEvents: TimelineEvent[] = [
  {
    date: "April 2026",
    headline:
      "Bureau of Meteorology issues La Niña watch — above-average rainfall forecast for central Queensland through Q3 2026",
    tagLabel: "Weather advisory",
    tagVariant: "market",
  },
  {
    date: "June 2026 (predicted)",
    headline:
      "Heavy flooding cuts rail access to Gladstone port — bauxite stockpile at Yarwun estimated at 3 weeks of feed",
    tagLabel: "Supply chain",
    tagVariant: "infra",
  },
  {
    date: "August 2026 (predicted)",
    headline:
      "Rio Tinto declares force majeure on third-party alumina sales — Yarwun operating at ~65% capacity; QAL unaffected but spot market tightens",
    tagLabel: "Force majeure",
    tagVariant: "infra",
  },
  {
    date: "November 2026 (predicted)",
    headline:
      "Rail corridor restored; production ramp-up begins — full capacity expected by Q1 2027",
    tagLabel: "Recovery",
    tagVariant: "resolution",
  },
];

export const overallRiskScore = 68;
export const overallRiskLabel = "Predicted disruption risk · Q2 2026";

export const riskBars: RiskBarData[] = [
  {
    label: "Supply continuity",
    value: 85,
    color: "bg-destructive",
    textColor: "text-destructive",
    alertId: "supply-continuity",
  },
  {
    label: "Buyer exposure",
    value: 60,
    color: "bg-warning",
    textColor: "text-warning",
    alertId: "buyer-exposure",
  },
  {
    label: "Price volatility",
    value: 70,
    color: "bg-warning",
    textColor: "text-warning",
    alertId: "price-volatility",
  },
];

export const actionItems: ActionItemData[] = [
  {
    number: 1,
    text: "Activate alternative supply agreements with Canadian and Middle East smelters to cover Bahrain and UAE contracts",
    meta: "Estimated gap: ~200kt · Priority: critical",
    alertId: "supply-continuity",
  },
  {
    number: 2,
    text: "Notify South Africa and Qatar buyers of potential 6–8 week delay — offer price concession to retain contracts",
    meta: "At-risk volume: ~120kt · Priority: high",
    alertId: "buyer-exposure",
  },
  {
    number: 3,
    text: "Monitor gas pipeline restoration timeline — reassess guidance monthly until full capacity restored",
    meta: "Timeline: Est. H2 2024 · Priority: ongoing",
    alertId: "price-volatility",
  },
];

// --- Legacy types (kept for AlertDetails backward compatibility) ---

export interface ChartDataPoint {
  date: string;
  historical: number | null;
  predicted: number | null;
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

export const alerts: Alert[] = [
  {
    id: "supply-continuity",
    title: "Alumina Supply Continuity Risk",
    mineral: "Alumina",
    riskScore: 85,
    riskLevel: "High",
    description:
      "Queensland gas pipeline fire has reduced alumina production capacity at Gladstone operations by ~10%, with an estimated gap of ~200kt across Q2 2024.",
    predictedDrop: "10%",
    timeframe: "Q2 2024",
    cause: "QLD gas pipeline fire — restricted gas supply to Yarwun and QAL refineries",
    signals: [
      {
        icon: "satellite",
        title: "Gas Pipeline Damage Confirmed",
        description:
          "Queensland gas pipeline damaged by fire in March 2024, restricting gas supply to Gladstone alumina operations.",
      },
      {
        icon: "factory",
        title: "Reduced Refinery Output",
        description:
          "Yarwun and Queensland Alumina Limited (QAL) operating at reduced capacity due to gas supply constraints.",
      },
      {
        icon: "chart",
        title: "Production Volume Drop",
        description:
          "Quarterly production fell from 2.0Mt (Q1 2024) to 1.7Mt (Q2 2024), a 10% decline attributable to the disruption.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Activate Alternative Supply Agreements",
        description:
          "Engage Canadian and Middle East smelters to secure alternative alumina supply to cover Bahrain and UAE contracts.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Assess Inventory Buffers",
        description:
          "Review current stockpile levels at Gladstone port to determine if draw-down can cover the short-term production gap.",
        urgency: "24h",
      },
      {
        priority: 3,
        title: "Coordinate Gas Supply Restoration",
        description:
          "Work with pipeline operator to establish timeline for full gas supply restoration and production ramp-up.",
        urgency: "This Week",
      },
    ],
    partners: [
      { country: "Canada", reliability: 88, leadTime: "30 days", notes: "Rio Tinto Alcan — existing smelter network, established logistics" },
      { country: "UAE", reliability: 85, leadTime: "22 days", notes: "EGA (Emirates Global Aluminium) — strategic buyer relationship" },
      { country: "Brazil", reliability: 82, leadTime: "35 days", notes: "Alunorte — large-scale producer, competitive pricing" },
    ],
    chartData: [
      { date: "Q3 '25", historical: 1.9, predicted: null },
      { date: "Q4 '25", historical: 2.0, predicted: null },
      { date: "Q1 '26", historical: 2.1, predicted: 2.1 },
      { date: "Q2 '26", historical: null, predicted: 1.8 },
      { date: "Q3 '26", historical: null, predicted: 1.7 },
      { date: "Q4 '26", historical: null, predicted: 1.8 },
      { date: "Q1 '27", historical: null, predicted: 1.9 },
      { date: "Q2 '27", historical: null, predicted: 2.0 },
    ],
  },
  {
    id: "buyer-exposure",
    title: "Key Buyer Contract Exposure",
    mineral: "Alumina",
    riskScore: 60,
    riskLevel: "Medium",
    description:
      "Force majeure declared on third-party alumina sales. South Africa and Qatar buyers face potential 6–8 week delivery delays with ~120kt at-risk volume.",
    predictedDrop: "6–8 wk",
    timeframe: "Q2–Q3 2024",
    cause: "Force majeure on third-party alumina sales due to reduced Gladstone production",
    signals: [
      {
        icon: "ship",
        title: "Force Majeure Declared — May 2024",
        description:
          "Rio Tinto declared force majeure on third-party alumina sales, impacting contracted deliveries to multiple international buyers.",
      },
      {
        icon: "chart",
        title: "At-Risk Contract Volume",
        description:
          "An estimated 120kt of alumina across South Africa and Qatar contracts faces potential delay or shortfall.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Notify Affected Buyers",
        description:
          "Send proactive delay notices to South Africa and Qatar buyers with revised ETAs and transparent communication on the disruption scope.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Offer Price Concessions",
        description:
          "Negotiate price adjustments or volume rebates to maintain long-term contract relationships during the supply shortfall.",
        urgency: "24h",
      },
      {
        priority: 3,
        title: "Identify Spot Market Cover",
        description:
          "Source spot-market alumina to partially fulfil contracts and reduce buyer exposure.",
        urgency: "24h",
      },
    ],
    partners: [
      { country: "South Africa", reliability: 76, leadTime: "14 days", notes: "Hulamin — key buyer, at-risk for 60kt" },
      { country: "Qatar", reliability: 80, leadTime: "18 days", notes: "Qatalum — at-risk for 60kt" },
    ],
    chartData: [
      { date: "Q3 '25", historical: 0.48, predicted: null },
      { date: "Q4 '25", historical: 0.50, predicted: null },
      { date: "Q1 '26", historical: 0.52, predicted: 0.52 },
      { date: "Q2 '26", historical: null, predicted: 0.36 },
      { date: "Q3 '26", historical: null, predicted: 0.38 },
      { date: "Q4 '26", historical: null, predicted: 0.42 },
      { date: "Q1 '27", historical: null, predicted: 0.48 },
      { date: "Q2 '27", historical: null, predicted: 0.50 },
    ],
  },
  {
    id: "price-volatility",
    title: "Global Alumina Price Spike",
    mineral: "Alumina",
    riskScore: 70,
    riskLevel: "Medium",
    description:
      "Global alumina prices spiked to record highs following the Queensland disruption and subsequent guidance cut from 7.6–7.9 Mt to 7.0–7.3 Mt for FY2024.",
    predictedDrop: "−0.6M t",
    timeframe: "H2 2024",
    cause: "Supply shortfall from Gladstone disruption driving global price surge",
    signals: [
      {
        icon: "chart",
        title: "Record Price Levels",
        description:
          "Global alumina prices spiked to record highs as the market priced in the 600kt+ supply gap from Queensland operations.",
      },
      {
        icon: "satellite",
        title: "Guidance Cut Announced — July 2024",
        description:
          "Rio Tinto cut full-year alumina guidance from 7.6–7.9 Mt to 7.0–7.3 Mt, confirming sustained production impact.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Monitor Gas Pipeline Restoration",
        description:
          "Track the gas pipeline repair and recommissioning timeline closely — reassess production guidance monthly until full capacity is restored.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Hedge Against Price Volatility",
        description:
          "Evaluate financial hedging instruments to lock in favourable alumina pricing for forward contracts.",
        urgency: "24h",
      },
      {
        priority: 3,
        title: "Update Market Guidance",
        description:
          "Prepare revised FY2024 production and cost guidance reflecting the ongoing disruption impact.",
        urgency: "This Week",
      },
    ],
    partners: [
      { country: "China", reliability: 90, leadTime: "12 days", notes: "Largest alumina buyer — price-sensitive market" },
      { country: "India", reliability: 83, leadTime: "15 days", notes: "Hindalco/Nalco — growing demand, competitive spot rates" },
    ],
    chartData: [
      { date: "Q3 '25", historical: 440, predicted: null },
      { date: "Q4 '25", historical: 460, predicted: null },
      { date: "Q1 '26", historical: 480, predicted: 480 },
      { date: "Q2 '26", historical: null, predicted: 540 },
      { date: "Q3 '26", historical: null, predicted: 550 },
      { date: "Q4 '26", historical: null, predicted: 520 },
      { date: "Q1 '27", historical: null, predicted: 480 },
      { date: "Q2 '27", historical: null, predicted: 460 },
    ],
  },
];
