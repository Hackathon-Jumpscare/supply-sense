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
  "Historical replay: Q1 2020 – Q4 2024 · Queensland operations";

export const metricsData: MetricCardData[] = [
  {
    label: "PEAK PRODUCTION",
    value: "2.0M t",
    delta: "Q1 2024 (pre-disruption)",
    deltaType: "neutral",
  },
  {
    label: "DISRUPTION DROP",
    value: "1.7M t",
    delta: "▼ 10% Q2 2024",
    deltaType: "negative",
  },
  {
    label: "GUIDANCE CUT",
    value: "−0.6M t",
    delta: "FY2024 revised down",
    deltaType: "negative",
  },
  {
    label: "DISRUPTION EVENT",
    value: "Mar 2024",
    delta: "QLD gas pipeline fire",
    deltaType: "neutral",
    valueSize: "small",
  },
];

export const quarterlyChartData: QuarterlyDataPoint[] = [
  { quarter: "Q1 20", normal: 1.8, disrupted: null },
  { quarter: "Q2 20", normal: 1.9, disrupted: null },
  { quarter: "Q3 20", normal: 1.8, disrupted: null },
  { quarter: "Q4 20", normal: 1.9, disrupted: null },
  { quarter: "Q1 21", normal: 1.9, disrupted: null },
  { quarter: "Q2 21", normal: 1.8, disrupted: null },
  { quarter: "Q3 21", normal: 1.9, disrupted: null },
  { quarter: "Q4 21", normal: 1.8, disrupted: null },
  { quarter: "Q1 22", normal: 1.9, disrupted: null },
  { quarter: "Q2 22", normal: 1.8, disrupted: null },
  { quarter: "Q3 22", normal: 1.7, disrupted: null },
  { quarter: "Q4 22", normal: 1.9, disrupted: null },
  { quarter: "Q1 23", normal: 1.9, disrupted: null },
  { quarter: "Q2 23", normal: 1.9, disrupted: null },
  { quarter: "Q3 23", normal: 1.8, disrupted: null },
  { quarter: "Q4 23", normal: 1.9, disrupted: null },
  { quarter: "Q1 24", normal: 2.0, disrupted: 2.0 },
  { quarter: "Q2 24", normal: null, disrupted: 1.7 },
  { quarter: "Q3 24", normal: null, disrupted: 1.8 },
  { quarter: "Q4 24", normal: null, disrupted: 1.9 },
];

export const disruptionQuarter = "Q1 24";

export const timelineEvents: TimelineEvent[] = [
  {
    date: "March 2024",
    headline:
      "Queensland gas pipeline damaged by fire, restricting gas supply to Gladstone operations",
    tagLabel: "Infrastructure",
    tagVariant: "infra",
  },
  {
    date: "May 2024",
    headline:
      "Rio Tinto declares force majeure on third-party alumina sales — Yarwun and QAL operating at reduced capacity",
    tagLabel: "Force majeure",
    tagVariant: "infra",
  },
  {
    date: "July 2024",
    headline:
      "Full-year alumina guidance cut from 7.6–7.9 Mt to 7.0–7.3 Mt — global alumina prices spike to record highs",
    tagLabel: "Market impact",
    tagVariant: "market",
  },
  {
    date: "Late 2024",
    headline:
      "Gas supply restored — operations return to normal; force majeure lifted",
    tagLabel: "Resolution",
    tagVariant: "resolution",
  },
];

export const overallRiskScore = 74;
export const overallRiskLabel = "High disruption risk · Q2 2024";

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
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const quarters = ["Q4 23", "Q1 24", "Q2 24", "Q3 24", "Q4 24"];
      const hist = [1.9, 2.0, 1.7];
      hist.forEach((v, i) => data.push({ date: quarters[i], historical: v, predicted: null }));
      data[2] = { date: quarters[2], historical: 1.7, predicted: 1.7 };
      data.push({ date: quarters[3], historical: null, predicted: 1.8 });
      data.push({ date: quarters[4], historical: null, predicted: 1.9 });
      return data;
    })(),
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
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const quarters = ["Q4 23", "Q1 24", "Q2 24", "Q3 24", "Q4 24"];
      const hist = [0.5, 0.5, 0.35];
      hist.forEach((v, i) => data.push({ date: quarters[i], historical: v, predicted: null }));
      data[2] = { date: quarters[2], historical: 0.35, predicted: 0.35 };
      data.push({ date: quarters[3], historical: null, predicted: 0.42 });
      data.push({ date: quarters[4], historical: null, predicted: 0.5 });
      return data;
    })(),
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
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const quarters = ["Q4 23", "Q1 24", "Q2 24", "Q3 24", "Q4 24"];
      const hist = [380, 390, 520];
      hist.forEach((v, i) => data.push({ date: quarters[i], historical: v, predicted: null }));
      data[2] = { date: quarters[2], historical: 520, predicted: 520 };
      data.push({ date: quarters[3], historical: null, predicted: 470 });
      data.push({ date: quarters[4], historical: null, predicted: 410 });
      return data;
    })(),
  },
];
