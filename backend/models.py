from __future__ import annotations

from pydantic import BaseModel


# --- Dashboard types ---

class QuarterlyDataPoint(BaseModel):
    quarter: str
    normal: float | None = None
    disrupted: float | None = None


class MetricCardData(BaseModel):
    label: str
    value: str
    delta: str
    deltaType: str  # "neutral" | "negative" | "positive"
    valueSize: str | None = None


class TimelineEvent(BaseModel):
    date: str
    headline: str
    tagLabel: str
    tagVariant: str  # "infra" | "market" | "resolution"


class RiskBarData(BaseModel):
    label: str
    value: int
    color: str
    textColor: str
    alertId: str


class ActionItemData(BaseModel):
    number: int
    text: str
    meta: str
    alertId: str


class RiskAssessment(BaseModel):
    overallScore: int
    overallLabel: str
    bars: list[RiskBarData]


class QuarterlyChart(BaseModel):
    data: list[QuarterlyDataPoint]
    disruptionQuarter: str | None = None


# --- Alert types ---

class Signal(BaseModel):
    icon: str
    title: str
    description: str


class AlertAction(BaseModel):
    priority: int
    title: str
    description: str
    urgency: str  # "Immediate" | "24h" | "This Week"


class Partner(BaseModel):
    country: str
    reliability: int
    leadTime: str
    notes: str


class ChartDataPoint(BaseModel):
    date: str
    historical: float | None = None
    predicted: float | None = None


class Alert(BaseModel):
    id: str
    title: str
    mineral: str
    riskScore: int
    riskLevel: str  # "High" | "Medium" | "Low"
    description: str
    predictedDrop: str
    timeframe: str
    cause: str
    signals: list[Signal]
    actions: list[AlertAction]
    partners: list[Partner]
    chartData: list[ChartDataPoint]


# --- Scenario analysis types (orchestration step 1) ---

class ScenarioRiskCategory(BaseModel):
    id: str
    label: str


class Scenario(BaseModel):
    disruptionType: str
    disruptionQuarter: str
    severity: str
    predictedImpactPct: int
    timeframe: str
    rootCause: str
    riskCategories: list[ScenarioRiskCategory]
    recoveryQuarter: str
    keySignals: list[str]


# --- Composite response types ---

class DashboardResponse(BaseModel):
    title: str
    subtitle: str
    metrics: list[MetricCardData]
    quarterlyChart: QuarterlyChart
    timeline: list[TimelineEvent]
    risk: RiskAssessment
    actions: list[ActionItemData]
    alerts: list[Alert]


class UploadResponse(BaseModel):
    status: str  # "cached" | "processing"
    hash: str
    message: str


class StatusResponse(BaseModel):
    status: str  # "ready" | "processing" | "error"
    source: str  # "cache" | "ollama" | "openai"
    message: str
    cache_hash: str | None = None


class AlertsResponse(BaseModel):
    alerts: list[Alert]