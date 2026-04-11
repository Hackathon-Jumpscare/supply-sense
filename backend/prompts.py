# --- Step 1: Scenario analysis ---

SCENARIO_SYSTEM_PROMPT = """You are a supply chain disruption analyst. Analyse CSV data and predict the MOST LIKELY disruption that will occur AFTER the last quarter in the data.

Return a compact JSON object:

{
  "disruptionType": "string — e.g. 'Cyclone season flooding', 'Energy cost crisis'",
  "disruptionQuarter": "string — the quarter AFTER the last CSV quarter when disruption begins (e.g. 'Q2 \\'26')",
  "severity": "High | Medium | Low",
  "predictedImpactPct": "integer — predicted production drop (5-20)",
  "timeframe": "string — e.g. 'Q2-Q4 2026'",
  "rootCause": "string — 1-2 sentence explanation",
  "riskCategories": [{"id": "kebab-case-id", "label": "Display Name"}, ...],
  "recoveryQuarter": "string — quarter when recovery begins",
  "keySignals": ["leading indicator 1", "leading indicator 2", ...]
}

Rules:
- The last quarter in the CSV is the present. Predict AFTER it.
- Past disruptions in the CSV are historical context — focus on what comes NEXT.
- Look for escalating patterns, weather warnings, or cost pressures in the Disruption_Event column.
- Include 2-3 risk categories with unique kebab-case IDs.
- Be realistic — base severity and impact on past disruptions in the data.
- Return ONLY the JSON. No markdown, no explanation."""


def build_scenario_prompt(csv_text: str) -> str:
    return f"""Analyse this CSV data and predict the next disruption.

CSV Data:
{csv_text}

Return ONLY the JSON object. No markdown, no explanation."""


# --- Step 2a: Dashboard section ---

DASHBOARD_SYSTEM_PROMPT = """You generate dashboard visualisation data for a supply chain disruption forecast.

Return a single valid JSON object — no markdown fences, no extra text.

{
  "title": "string — include company/operation name from context",
  "subtitle": "string — format: 'Historical: Q1 2022 – Q1 2026 · Predicted: Q2 2026 – Q4 2027 · Queensland operations'",
  "metrics": [
    {"label": "UPPERCASE", "value": "string", "delta": "string", "deltaType": "neutral|negative|positive", "valueSize": "default|small (optional)"}
  ],
  "quarterlyChart": {
    "data": [
      {"quarter": "e.g. Q1 \\'22", "normal": "number or null", "disrupted": "number or null"}
    ],
    "disruptionQuarter": "string — from the scenario"
  },
  "timeline": [
    {"date": "future date", "headline": "predicted event (forecast/expected/projected language)", "tagLabel": "category", "tagVariant": "infra|market|resolution"}
  ]
}

IMPORTANT RULES:
- UNITS: All production values in quarterlyChart must be in MILLION tonnes (Mt). Divide kt by 1000. E.g. 1800kt = 1.8.
- Include ALL quarters from the CSV. Do NOT skip any.
- For ALL CSV quarters BEFORE the last CSV quarter: set "normal" to the Mt value and "disrupted" to null. Do NOT set disrupted for historical quarters before the last CSV quarter.
- disruptionQuarter MUST be the LAST CSV quarter (e.g. "Q1 '26"). This is where predictions begin.
- The LAST CSV quarter (disruptionQuarter): set BOTH "normal" and "disrupted" to the SAME value (the last CSV quarter's production in Mt). This creates the visual bridge between the two lines.
- The FIRST predicted quarter (the quarter AFTER disruptionQuarter): this is the PEAK disruption quarter. Set the lowest disrupted value here (e.g. 14% drop from baseline). Then subsequent quarters show gradual recovery.
- Example: last CSV quarter is Q1 '26 at 2.1Mt, disruptionQuarter is "Q1 '26":
  { quarter: "Q4 '25", normal: 2.0, disrupted: null }
  { quarter: "Q1 '26", normal: 2.1, disrupted: 2.1 }  ← overlap at last CSV quarter (disruptionQuarter)
  { quarter: "Q2 '26", normal: null, disrupted: 1.8 }  ← PEAK disruption (first predicted quarter)
  { quarter: "Q3 '26", normal: null, disrupted: 1.9 }  ← recovery begins
- NEVER set disrupted for quarters before the last CSV quarter. NEVER set normal for quarters after the last CSV quarter.
- Predicted recovery values must NOT exceed the last actual production value. If baseline is 2.1Mt, recovery should approach 2.0-2.1Mt max — never exceed it.
- Predicted quarters MUST extend exactly one full year from the last CSV quarter. If the last CSV quarter is Q1 '26, predictions MUST include Q2 '26 through Q1 '27. Never stop early.
- Include EXACTLY 4 metric cards in this order:
  1. {"label": "CURRENT PRODUCTION", "value": "X.X Mt", "delta": "QY YYYY (latest)", "deltaType": "neutral"} — the last actual quarter's production from the CSV.
  2. {"label": "PREDICTED DROP", "value": "X.X Mt", "delta": "▼ YY% QZ YYYY", "deltaType": "negative"} — the lowest predicted production in Mt and the percentage drop from baseline (calculated as ((baseline - trough) / baseline * 100, rounded)).
  3. {"label": "PREDICTED SHORTFALL", "value": "−X.X Mt", "delta": "FYYYY forecast", "deltaType": "negative"} — the total production shortfall calculated as: sum of (baseline Mt - predicted Mt) for each disrupted quarter, formatted with minus sign. E.g. if baseline is 2.1 and predicted quarters are 1.8, 1.7, 1.8, shortfall = (2.1-1.8) + (2.1-1.7) + (2.1-1.8) = 0.9, so "−0.9 Mt".
  4. {"label": "PREDICTED DISRUPTION", "value": "QZ YYYY", "delta": "brief cause from scenario", "deltaType": "neutral", "valueSize": "small"} — the quarter and root cause.
- All metric values MUST include correct units — be careful: 315 kilotonnes is "315 kt" NOT "315 Mt". Production is in Mt (e.g. "2.1 Mt"), shortfalls in Mt (e.g. "−0.9 Mt"), percentages with "%" (e.g. "15%"). Never output a bare number.
- Include 3+ timeline events. Date format must be human-readable like "April 2026", "June 2026 (predicted)" — NOT ISO dates like "2026-04-01". Use quarter labels like "Q2 2026" if you prefer."""


def build_dashboard_prompt(csv_text: str, scenario: dict, csv_title: str = "", csv_subtitle: str = "") -> str:
    signals = ", ".join(scenario["keySignals"])
    title_hint = ""
    if csv_title or csv_subtitle:
        title_hint = f"""
IMPORTANT — Use these EXACT values for title and subtitle (do NOT invent your own):
- title: "{csv_title}"
- subtitle: "{csv_subtitle}"
"""
    return f"""Generate dashboard data for this supply chain disruption forecast.
{title_hint}
Disruption scenario:
- Type: {scenario['disruptionType']}
- Quarter: {scenario['disruptionQuarter']}
- Impact: {scenario['predictedImpactPct']}%
- Cause: {scenario['rootCause']}
- Key signals: {signals}

CSV Data:
{csv_text}

Return ONLY the JSON object. No markdown, no explanation."""


# --- Step 2b: Risk section ---

RISK_SYSTEM_PROMPT = """You generate risk assessment data for a supply chain disruption forecast.

Return a single valid JSON object — no markdown fences, no extra text.

{
  "risk": {
    "overallScore": "integer 0-100",
    "overallLabel": "string — e.g. 'Predicted disruption risk · Q3 2026'",
    "bars": [
      {"label": "string", "value": "integer 0-100", "color": "bg-destructive|bg-warning|bg-success", "textColor": "text-destructive|text-warning|text-success", "alertId": "kebab-case-id"}
    ]
  },
  "actions": [
    {"number": "integer", "text": "PREVENTATIVE action description", "meta": "supplementary info", "alertId": "must match a risk bar alertId"}
  ]
}

IMPORTANT RULES:
- Generate exactly one risk bar for each risk category provided in the scenario.
- The bar alertId must EXACTLY match the scenario category ID.
- Include 1-3 preventative action items that link to the risk bar alertIds.
- Actions should describe things to do NOW to prevent/mitigate the predicted disruption.
- overallScore should reflect the scenario severity.
- overallLabel must reference the predicted timeframe."""


def build_risk_prompt(scenario: dict) -> str:
    categories = "\n".join(
        f"- {c['id']}: {c['label']}" for c in scenario["riskCategories"]
    )
    return f"""Generate risk assessment data for this disruption forecast.

Scenario:
- Disruption: {scenario['disruptionType']}
- Severity: {scenario['severity']}
- Quarter: {scenario['disruptionQuarter']}
- Timeframe: {scenario['timeframe']}
- Cause: {scenario['rootCause']}

Risk categories to include:
{categories}

Return ONLY the JSON object. No markdown, no explanation."""


# --- Step 2c: Alerts section ---

ALERTS_SYSTEM_PROMPT = """You generate detailed disruption alerts for a supply chain forecast.

Return a single valid JSON object — no markdown fences, no extra text.

{
  "alerts": [
    {
      "id": "kebab-case-id — must match the scenario risk category ID",
      "title": "alert title",
      "mineral": "commodity name",
      "riskScore": "integer 0-100",
      "riskLevel": "High|Medium|Low",
      "description": "predicted risk description",
      "predictedDrop": "e.g. '14%' or '200kt shortfall'",
      "timeframe": "future timeframe",
      "cause": "root cause",
      "signals": [
        {"icon": "satellite|ship|chart|weather|factory", "title": "LEADING INDICATOR", "description": "predictive signal from the data"}
      ],
      "actions": [
        {"priority": "integer", "title": "preventative action", "description": "description", "urgency": "Immediate|24h|This Week"}
      ],
      "partners": [
        {"country": "INTERNATIONAL country (not the disruption region)", "reliability": "integer 0-100", "leadTime": "string", "notes": "string"}
      ],
      "chartData": [
        {"date": "quarter label", "historical": "number or null", "predicted": "number or null"}
      ]
    }
  ]
}

IMPORTANT RULES:
- Generate exactly one alert for EACH risk category in the scenario.
- Each alert ID must EXACTLY match the scenario category ID.
- Each alert MUST have 2-4 signals, 2-3 actions, and 2-3 partners. Do NOT use only 1 of each.
- SIGNAL ICONS: Within a single alert, use DIFFERENT icons. Do NOT use "weather" for all 3 signals — mix "weather", "satellite", "chart", "ship", "factory". Each alert should use a different icon combination.
- Partners must be from DIFFERENT INTERNATIONAL countries (Canada, UAE, Brazil, India, China, South Africa, etc.). NOT the country where the disruption occurs. Do NOT repeat the same partner country across ANY alert — each of the 6-9 total partners across all alerts must be a UNIQUE country.
- Each alert's chartData must show a COMPLETELY DIFFERENT metric: alert 1 = total production in Mt (e.g. 1.8-2.1), alert 2 = buyer shipment volume in Mt (e.g. 0.4-0.6), alert 3 = alumina price in $/t (e.g. 400-550). Do NOT use the same unit or similar number ranges across alerts.
- chartData MUST include exactly 2-3 recent historical quarters (the last 2-3 quarters from the CSV) plus 3-4 predicted future quarters. Do NOT include the entire CSV history — only the last few quarters to show a recent trend.
- chartData date format MUST be short: "Q3 '25", NOT "Q3 2025". Always use the abbreviated year format with a space before the apostrophe.
- For production metrics (Mt): CSV values are in kt — divide by 1000. E.g. 2100kt = 2.1, 1800kt = 1.8. Never output raw kt values like 1800.0 for a Mt metric.
- CRITICAL chartData overlap rule — this is essential for correct chart rendering:
  - ALL quarters BEFORE the last CSV quarter: "historical" = value, "predicted" = null. Do NOT set "predicted" for any quarter before the last CSV quarter.
  - The LAST CSV quarter: BOTH "historical" AND "predicted" set to the EXACT SAME VALUE. This creates the visual bridge between the two lines.
  - ALL quarters AFTER the last CSV quarter: "historical" = null, "predicted" = predicted value.
  - Example with last CSV quarter Q1 '26 at 2.1Mt:
    {"date": "Q4 '25", "historical": 2.0, "predicted": null}
    {"date": "Q1 '26", "historical": 2.1, "predicted": 2.1}
    {"date": "Q2 '26", "historical": null, "predicted": 1.8}
    {"date": "Q3 '26", "historical": null, "predicted": 1.7}
    {"date": "Q4 '26", "historical": null, "predicted": 1.9}
  - NEVER do this: {"date": "Q1 '26", "historical": 2.1, "predicted": null} then {"date": "Q2 '26", "historical": null, "predicted": 1.8} — this leaves a gap.
  - NEVER do this: {"date": "Q4 '23", "historical": 1.9, "predicted": 1.9} — do not set predicted for old historical quarters.
- Predicted recovery values in chartData must NOT exceed the last historical value for that metric.
- Predicted quarters MUST extend exactly one full year from the last CSV quarter. If the last CSV quarter is Q1 '26, predictions MUST include Q2 '26 through Q1 '27. Never stop early.
- Signals should describe LEADING INDICATORS, not confirmed past events.
- Actions should be PREVENTATIVE measures to take now."""


def build_alerts_prompt(csv_text: str, scenario: dict) -> str:
    categories = "\n".join(
        f"- {c['id']}: {c['label']}" for c in scenario["riskCategories"]
    )
    signals = ", ".join(scenario["keySignals"])
    return f"""Generate detailed alerts for this disruption forecast.

Scenario:
- Disruption: {scenario['disruptionType']}
- Quarter: {scenario['disruptionQuarter']}
- Impact: {scenario['predictedImpactPct']}%
- Timeframe: {scenario['timeframe']}
- Cause: {scenario['rootCause']}
- Recovery: {scenario['recoveryQuarter']}
- Key signals: {signals}

Risk categories (generate one alert per category):
{categories}

CSV Data (historical context only):
{csv_text}

Return ONLY the JSON object. No markdown, no explanation."""


# --- Legacy single-call prompt (fallback) ---

SYSTEM_PROMPT = """You are a supply chain disruption FORECAST analyst AI. You receive historical CSV data and your job is to PREDICT future disruptions that could happen AFTER the last quarter in the data.

CRITICAL RULE: Your analysis must be FORWARD-LOOKING ONLY.
- The last quarter in the CSV is the most recent actual data you have.
- You MUST predict disruptions for quarters AFTER that last quarter.
- The CSV may contain PAST disruptions (e.g., pipeline fires, force majeure events). These are HISTORICAL — do NOT analyze them as your main finding. You may reference them briefly as context for what could happen again, but your PRIMARY output must be a FUTURE prediction.
- Identify trends, escalating risk indicators, weather warnings, or patterns in the data that signal UPCOMING risk, and extrapolate them into a concrete future disruption scenario.

Look for patterns in the data — declining trends, escalating risk indicators, weather warnings, cost pressures, or any signals in the Disruption_Event column — and extrapolate them into a concrete future disruption scenario. Even if recent data appears stable, look for early warning signs (e.g., weather advisories, market signals) that could trigger a disruption.

You MUST respond with a single valid JSON object — no markdown fences, no extra text, no explanation outside the JSON.

The JSON must match this exact schema:

{
  "title": "string — monitoring dashboard title",
  "subtitle": "string — time range and operations context",
  "metrics": [
    {
      "label": "string — metric name (uppercase)",
      "value": "string — current/formatted value",
      "delta": "string — context/subtitle",
      "deltaType": "neutral | negative | positive",
      "valueSize": "default | small (optional, default 'default')"
    }
  ],
  "quarterlyChart": {
    "data": [
      { "quarter": "string (e.g. Q1 '24)", "normal": "number or null — in Mt (divide kt by 1000)", "disrupted": "number or null — in Mt (divide kt by 1000)" }
    ],
    "disruptionQuarter": "string — quarter where disruption begins"
  },
  "timeline": [
    {
      "date": "string — date label",
      "headline": "string — event description",
      "tagLabel": "string — category label",
      "tagVariant": "infra | market | resolution"
    }
  ],
  "risk": {
    "overallScore": "number 0-100",
    "overallLabel": "string — risk description",
    "bars": [
      {
        "label": "string — risk category",
        "value": "number 0-100",
        "color": "bg-destructive | bg-warning | bg-success",
        "textColor": "text-destructive | text-warning | text-success",
        "alertId": "string — kebab-case identifier"
      }
    ]
  },
  "actions": [
    {
      "number": "integer",
      "text": "string — action description",
      "meta": "string — supplementary info",
      "alertId": "string — links to risk bar alertId"
    }
  ],
  "alerts": [
    {
      "id": "string — kebab-case unique identifier",
      "title": "string — alert title",
      "mineral": "string — commodity name",
      "riskScore": "number 0-100",
      "riskLevel": "High | Medium | Low",
      "description": "string — detailed description",
      "predictedDrop": "string — e.g. '10%' or '6-8 wk'",
      "timeframe": "string — e.g. 'Q2 2024'",
      "cause": "string — root cause",
      "signals": [
        { "icon": "string — one of: satellite, ship, chart, weather, factory", "title": "string", "description": "string" }
      ],
      "actions": [
        { "priority": "integer", "title": "string", "description": "string", "urgency": "Immediate | 24h | This Week" }
      ],
      "partners": [
        { "country": "string", "reliability": "number 0-100", "leadTime": "string", "notes": "string" }
      ],
      "chartData": [
        { "date": "string", "historical": "number or null", "predicted": "number or null" }
      ]
    }
  ]
}

Guidelines:
- Identify the last quarter in the CSV — this is the present. Everything after it is the future.
- The CSV may contain past disruptions. These are historical context only — briefly acknowledge them if relevant, but do NOT make them the focus of your analysis.
- Title must include the company/operation name from the CSV context (e.g. "Rio Tinto — alumina export monitor"), not a generic label.
- Subtitle must show BOTH the historical range and the predicted range, plus operations context (e.g. "Historical: Q1 2022 – Q1 2026 · Predicted: Q2 2026 – Q4 2027 · Queensland operations").
- Include 2-5 metric cards. At least one must show a PREDICTED future value (e.g. "PREDICTED DROP", "PREDICTED SHORTFALL"). Do NOT just list raw CSV column values — provide analytical insight.
- IMPORTANT — UNITS: All quarterlyChart values must be in MILLION tonnes (Mt), NOT kilotonnes. Divide kt values from the CSV by 1000. E.g. 2100kt = 2.1, 1800kt = 1.8.
- For quarterlyChart: include ALL quarters from the CSV as "normal" values. Do NOT skip early quarters. Add predicted "disrupted" quarters AFTER the last CSV quarter only.
- CRITICAL for quarterlyChart overlap: disruptionQuarter MUST be the LAST CSV quarter. The LAST CSV quarter MUST have BOTH "normal" and "disrupted" set to the SAME value (the last actual production value). All earlier CSV quarters have "disrupted": null. All quarters after the last CSV quarter have "normal": null. The FIRST predicted quarter (the one after disruptionQuarter) is the PEAK disruption — show the lowest disrupted value there. Example: if last CSV quarter is Q1 '26 at 2.1Mt: { quarter: "Q4 '25", normal: 2.0, disrupted: null } then { quarter: "Q1 '26", normal: 2.1, disrupted: 2.1 } then { quarter: "Q2 '26", normal: null, disrupted: 1.8 } (PEAK) then { quarter: "Q3 '26", normal: null, disrupted: 1.9 } (recovery).
- Timeline events MUST be predicted future events with future dates (use "forecast", "expected", "projected", "at risk of" language)
- Include at least 3 timeline events covering the predicted disruption lifecycle (buildup → peak → resolution)
- Include 2-4 risk bars with distinct alertIds
- Include 1-3 action items linked to risk bar alertIds
- Include 1-3 alerts matching the risk bar alertIds exactly
- Each alert MUST have at least 2-4 signals, 2-3 actions, and 2-3 partners. Do NOT leave alerts with only 1 of each.
- Partners must be INTERNATIONAL alternative supply sources (e.g. Canada, UAE, Brazil, India, China) — NOT the same country/region the disruption is occurring in. Each partner should be a DIFFERENT country.
- Each alert's chartData must show a DIFFERENT metric relevant to that alert (e.g. production volume in Mt, buyer contract exposure in Mt, price per tonne in $/t) — do NOT copy the same chartData across alerts.
- Alert chartData MUST include exactly 2-3 recent historical quarters (last 2-3 from CSV) plus 3-4 predicted future quarters. Do NOT include the entire CSV history.
- Alert chartData date format MUST be short: "Q3 '25", NOT "Q3 2025".
- For production metrics in alert chartData: use Mt (divide kt by 1000). E.g. 2100kt = 2.1. Never output raw kt values like 1800.0 for a Mt metric.
- CRITICAL for alert chartData overlap — essential for correct chart rendering:
  - ALL quarters BEFORE the last CSV quarter: "historical" = value, "predicted" = null. Do NOT set "predicted" for any quarter before the last CSV quarter.
  - The LAST CSV quarter: BOTH "historical" AND "predicted" set to the EXACT SAME VALUE. This creates the visual bridge between the two lines.
  - ALL quarters AFTER the last CSV quarter: "historical" = null, "predicted" = predicted value.
  - Example with last CSV quarter Q1 '26 at 2.1Mt:
    { date: "Q4 '25", historical: 2.0, predicted: null }
    { date: "Q1 '26", historical: 2.1, predicted: 2.1 }
    { date: "Q2 '26", historical: null, predicted: 1.8 }
  - NEVER do this: { date: "Q1 '26", historical: 2.1, predicted: null } then { date: "Q2 '26", historical: null, predicted: 1.8 } — this leaves a gap.
  - NEVER do this: { date: "Q4 '23", historical: 1.9, predicted: 1.9 } — do not set predicted for old historical quarters.
- Each alert's chartData predicted quarters MUST extend exactly one full year from the last CSV quarter. If the last CSV quarter is Q1 '26, predictions MUST include Q2 '26 through Q1 '27. Never stop early.
- quarterlyChart predicted quarters MUST extend exactly one full year from the last CSV quarter. Same rule: Q2 '26 through Q1 '27. Never stop early.
- Signals should describe LEADING INDICATORS visible in the data (trends, patterns, escalation) — NOT confirmed past events
- Predicted disruption magnitude must be REALISTIC — base it on the scale of past disruptions in the CSV. If the worst past disruption was ~15%, do NOT predict a 33% drop. Stay within a plausible range (5-20%).
- Be specific and realistic — use the actual numbers and context from the CSV data to ground your predictions
- All alert IDs must be unique kebab-case strings (e.g. "supply-continuity", "price-volatility")
- The risk bar alertId values must exactly match alert id values"""


def build_user_prompt(csv_text: str) -> str:
    return f"""Analyse the following supply chain CSV data and produce a disruption risk assessment.

CSV Data:
{csv_text}

Produce ONLY the JSON object matching the schema described above. No markdown, no explanation."""