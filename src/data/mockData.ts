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

const generateMainChartData = (): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  // Historical: Jan-Sep (rising trend with noise)
  const historicalValues = [420, 445, 460, 475, 490, 510, 505, 520, 515];
  historicalValues.forEach((val, i) => {
    data.push({ date: months[i], historical: val, predicted: null });
  });
  // Overlap point at "Today" (Oct)
  data.push({ date: "Oct (Today)", historical: 510, predicted: 510 });
  // Predicted: Nov-Dec (declining)
  data.push({ date: "Nov", historical: null, predicted: 470 });
  data.push({ date: "Dec", historical: null, predicted: 430 });
  return data;
};

export const mainChartData = generateMainChartData();

export const alerts: Alert[] = [
  {
    id: "copper-drop",
    title: "Copper Export Volume Drop",
    mineral: "Copper",
    riskScore: 85,
    riskLevel: "High",
    description:
      "Predicted 15% drop in volume in 18 days due to shipping anomalies detected at Port Hedland.",
    predictedDrop: "15%",
    timeframe: "18 days",
    cause: "Shipping anomalies & port congestion",
    signals: [
      {
        icon: "satellite",
        title: "Satellite Imagery — Port Congestion",
        description:
          "Sentinel-2 imagery shows 23% increase in vessel density at Port Hedland anchorage over the past 7 days.",
      },
      {
        icon: "ship",
        title: "Vessel Dwell Times Increasing",
        description:
          "Average vessel dwell time has risen from 2.1 to 4.8 days, indicating loading delays and berth congestion.",
      },
      {
        icon: "chart",
        title: "Freight Rate Spike",
        description:
          "Dry-bulk freight rates on Australia-China routes up 12% week-over-week, signalling capacity tightening.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Contact Port Hedland Operations",
        description:
          "Reach out to the port authority for an updated berth allocation schedule and expected clearance timelines.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Pre-book Alternative Shipping Slots",
        description:
          "Secure provisional slots at Dampier port for copper shipments as a backup route.",
        urgency: "24h",
      },
      {
        priority: 3,
        title: "Notify Key Buyers",
        description:
          "Send proactive delay notices to top 5 copper buyers with revised ETAs to maintain trust.",
        urgency: "24h",
      },
      {
        priority: 4,
        title: "Review Inventory Buffers",
        description:
          "Assess current stockpile levels and determine if draw-down can cover the predicted 18-day gap.",
        urgency: "This Week",
      },
    ],
    partners: [
      { country: "Chile", reliability: 92, leadTime: "28 days", notes: "Largest global producer, strong trade relations" },
      { country: "Peru", reliability: 87, leadTime: "30 days", notes: "Growing export capacity, competitive pricing" },
      { country: "DR Congo", reliability: 74, leadTime: "35 days", notes: "High volume but political risk factor" },
    ],
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const months = ["Jun", "Jul", "Aug", "Sep", "Oct (Today)", "Nov", "Dec"];
      const hist = [180, 175, 190, 185, 182];
      hist.forEach((v, i) => data.push({ date: months[i], historical: v, predicted: null }));
      data[4] = { date: months[4], historical: 182, predicted: 182 };
      data.push({ date: months[5], historical: null, predicted: 162 });
      data.push({ date: months[6], historical: null, predicted: 148 });
      return data;
    })(),
  },
  {
    id: "iron-ore-delay",
    title: "Iron Ore Shipment Delay",
    mineral: "Iron Ore",
    riskScore: 72,
    riskLevel: "Medium",
    description:
      "Cyclone activity in the Pilbara region may disrupt iron ore loading operations for 10–14 days.",
    predictedDrop: "10%",
    timeframe: "14 days",
    cause: "Cyclone activity in Pilbara",
    signals: [
      {
        icon: "weather",
        title: "BOM Cyclone Warning",
        description:
          "Bureau of Meteorology issued a Category 2 cyclone watch for the Pilbara coast, expected landfall in 5 days.",
      },
      {
        icon: "chart",
        title: "Historical Disruption Pattern",
        description:
          "Similar cyclone events in 2022 and 2024 caused 8-12 day port closures at Dampier and Port Hedland.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Activate Cyclone Contingency Plan",
        description: "Trigger pre-defined weather event protocols for Pilbara operations.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Accelerate Current Loadings",
        description: "Fast-track all vessels currently at berth to complete loading before port closure.",
        urgency: "Immediate",
      },
      {
        priority: 3,
        title: "Engage Brazil Backup Suppliers",
        description: "Initiate spot-buy discussions with Vale and CSN for gap-fill tonnage.",
        urgency: "24h",
      },
    ],
    partners: [
      { country: "Brazil", reliability: 90, leadTime: "32 days", notes: "Vale — reliable large-scale supplier" },
      { country: "India", reliability: 78, leadTime: "18 days", notes: "Shorter lead time, variable quality grades" },
    ],
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const months = ["Jun", "Jul", "Aug", "Sep", "Oct (Today)", "Nov", "Dec"];
      const hist = [320, 335, 340, 328, 330];
      hist.forEach((v, i) => data.push({ date: months[i], historical: v, predicted: null }));
      data[4] = { date: months[4], historical: 330, predicted: 330 };
      data.push({ date: months[5], historical: null, predicted: 300 });
      data.push({ date: months[6], historical: null, predicted: 290 });
      return data;
    })(),
  },
  {
    id: "lithium-bottleneck",
    title: "Lithium Processing Bottleneck",
    mineral: "Lithium",
    riskScore: 68,
    riskLevel: "Medium",
    description:
      "Refinery maintenance at Kwinana plant expected to reduce processed lithium output by 20% over 3 weeks.",
    predictedDrop: "20%",
    timeframe: "21 days",
    cause: "Scheduled refinery maintenance",
    signals: [
      {
        icon: "factory",
        title: "Maintenance Schedule Confirmed",
        description:
          "Tianqi Lithium's Kwinana facility has confirmed a 3-week shutdown for kiln relining starting Nov 1.",
      },
      {
        icon: "chart",
        title: "Spot Price Movement",
        description:
          "Lithium carbonate spot prices up 8% in anticipation of reduced Australian supply.",
      },
    ],
    actions: [
      {
        priority: 1,
        title: "Coordinate with Kwinana Plant",
        description: "Confirm exact shutdown dates and expected ramp-up timeline post-maintenance.",
        urgency: "Immediate",
      },
      {
        priority: 2,
        title: "Secure Spot Purchases",
        description: "Lock in lithium carbonate spot purchases from Chilean producers to cover the gap.",
        urgency: "24h",
      },
    ],
    partners: [
      { country: "Chile", reliability: 94, leadTime: "26 days", notes: "SQM & Albemarle — premium grade" },
      { country: "Argentina", reliability: 82, leadTime: "28 days", notes: "Emerging producer, competitive pricing" },
    ],
    chartData: (() => {
      const data: ChartDataPoint[] = [];
      const months = ["Jun", "Jul", "Aug", "Sep", "Oct (Today)", "Nov", "Dec"];
      const hist = [95, 102, 98, 105, 100];
      hist.forEach((v, i) => data.push({ date: months[i], historical: v, predicted: null }));
      data[4] = { date: months[4], historical: 100, predicted: 100 };
      data.push({ date: months[5], historical: null, predicted: 82 });
      data.push({ date: months[6], historical: null, predicted: 78 });
      return data;
    })(),
  },
];
