import { useState, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, BarChart3, CalendarDays, ChartNoAxesCombined, Funnel, Package, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { leadStages, monthlySummaries, stockCategories, type MonthSummary } from "./dashboard-data";

interface PanelProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

function DashboardPanel({ title, subtitle, icon: Icon, children, className = "", action }: PanelProps) {
  return (
    <section className={`dashboard-panel ${className}`}>
      <div className="panel-header">
        <div className="panel-title-wrap">
          <span className="panel-icon" aria-hidden="true"><Icon /></span>
          <div>
            <h2 className="panel-title">{title}</h2>
            <p className="panel-subtitle">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

interface ChartProps {
  data: MonthSummary[];
  periodLabel: string;
}

export function SalesPurchaseChart({ data, periodLabel }: ChartProps) {
  return (
    <DashboardPanel
      title="Sales & Purchases"
      subtitle="Monthly comparison · ₹ in lakhs"
      icon={BarChart3}
      className="analytics-panel"
      action={<span className="chart-period-button" aria-live="polite">{periodLabel}</span>}
    >
      <div className="chart-legend" aria-label="Chart series">
        <span className="chart-legend-button"><span className="legend-dot" style={{ "--legend-color": "var(--color-profit)" } as React.CSSProperties} />Sales</span>
        <span className="chart-legend-button"><span className="legend-dot" style={{ "--legend-color": "var(--color-purchases)" } as React.CSSProperties} />Purchases</span>
      </div>
      <div className="chart-frame">
        {data.length === 0 ? (
          <div className="chart-empty">No demo records in this date range.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 6, right: 0, left: -22, bottom: 0 }} barGap={5}>
              <defs>
                <linearGradient id="sales-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--brand-start)" />
                  <stop offset="100%" stopColor="var(--brand-end)" />
                </linearGradient>
                <linearGradient id="purchases-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-purchases)" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="var(--color-purchases)" stopOpacity="0.22" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} tickFormatter={(value: number) => `${value}L`} />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.42 }}
                contentStyle={{ border: "1px solid var(--border)", borderRadius: 10, background: "var(--popover)", color: "var(--foreground)", fontSize: 10, boxShadow: "0 10px 24px -16px var(--shadow-color)" }}
                formatter={(value, name) => [`₹${Number(value).toFixed(1)}L`, String(name)]}
                labelStyle={{ color: "var(--foreground)", fontWeight: 700, marginBottom: 4 }}
              />
              <Bar dataKey="sales" name="Sales" fill="url(#sales-bar)" radius={[6, 6, 2, 2]} maxBarSize={25} />
              <Bar dataKey="purchases" name="Purchases" fill="url(#purchases-bar)" radius={[6, 6, 2, 2]} maxBarSize={25} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </DashboardPanel>
  );
}

export function LeadPipeline({ onStageSelect }: { onStageSelect: (stage: string) => void }) {
  return (
    <DashboardPanel title="Lead Pipeline" subtitle="128 total leads" icon={Funnel} className="analytics-panel">
      <div className="pipeline-content">
        <svg className="pipeline-svg" viewBox="0 0 230 190" role="img" aria-label="Lead pipeline funnel across five stages">
          <defs>
            <filter id="funnel-shadow" x="-20%" y="-20%" width="140%" height="155%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="var(--shadow-color)" floodOpacity="0.52" />
            </filter>
            {leadStages.map((stage, index) => (
              <linearGradient key={stage.name} id={`pipeline-gradient-${index}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={stage.colorStart} />
                <stop offset="100%" stopColor={stage.color} />
              </linearGradient>
            ))}
          </defs>
          {leadStages.map((stage, index) => {
            const topWidth = 196 - index * 34;
            const bottomWidth = Math.max(topWidth - 28, 22);
            const center = 115;
            const y = 6 + index * 34;
            const points = `${center - topWidth / 2},${y} ${center + topWidth / 2},${y} ${center + bottomWidth / 2},${y + 29} ${center - bottomWidth / 2},${y + 29}`;
            return <polygon key={stage.name} points={points} fill={`url(#pipeline-gradient-${index})`} filter="url(#funnel-shadow)" />;
          })}
        </svg>
        <div className="pipeline-list">
          {leadStages.map((stage) => (
            <Button key={stage.name} variant="ghost" className="pipeline-row" onClick={() => onStageSelect(stage.name)} title={`Open ${stage.name}`}>
              <span className="pipeline-stage-dot" style={{ "--stage-color": stage.color } as React.CSSProperties} />
              <span className="pipeline-stage-name">{stage.name}</span>
              <span className="pipeline-stage-value">{stage.count}</span>
            </Button>
          ))}
        </div>
      </div>
    </DashboardPanel>
  );
}

type SeriesKey = "sales" | "purchases" | "profit";

const revenueSeries: { key: SeriesKey; label: string; color: string }[] = [
  { key: "sales", label: "Sales", color: "var(--color-profit)" },
  { key: "purchases", label: "Purchases", color: "var(--color-purchases)" },
  { key: "profit", label: "Profit", color: "var(--color-sales)" },
];

export function RevenueTrend({ data, periodLabel }: ChartProps) {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({ sales: true, purchases: true, profit: true });

  return (
    <DashboardPanel title="Revenue Trend" subtitle="Sales, purchases & profit · ₹ in lakhs" icon={TrendingUp} className="analytics-panel">
      <div className="chart-frame revenue-chart-frame">
        {data.length === 0 ? (
          <div className="chart-empty">No demo records in this date range.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 3, left: -21, bottom: 0 }}>
              <defs>
                <linearGradient id="revenue-sales-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-profit)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--color-profit)" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="revenue-purchases-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-purchases)" stopOpacity="0.27" />
                  <stop offset="100%" stopColor="var(--color-purchases)" stopOpacity="0.015" />
                </linearGradient>
                <linearGradient id="revenue-profit-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-sales)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--color-sales)" stopOpacity="0.015" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} tickFormatter={(value: number) => `${value}`} />
              <Tooltip
                contentStyle={{ border: "1px solid var(--border)", borderRadius: 10, background: "var(--popover)", color: "var(--foreground)", fontSize: 10, boxShadow: "0 10px 24px -16px var(--shadow-color)" }}
                formatter={(value, name) => [`₹${Number(value).toFixed(1)}L`, String(name)]}
                labelStyle={{ color: "var(--foreground)", fontWeight: 700, marginBottom: 4 }}
              />
              <Area hide={!visible.sales} type="monotone" dataKey="sales" name="Sales" stroke="var(--color-profit)" strokeWidth={2.5} fill="url(#revenue-sales-fill)" activeDot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }} />
              <Area hide={!visible.purchases} type="monotone" dataKey="purchases" name="Purchases" stroke="var(--color-purchases)" strokeWidth={2.5} fill="url(#revenue-purchases-fill)" activeDot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }} />
              <Area hide={!visible.profit} type="monotone" dataKey="profit" name="Profit" stroke="var(--color-sales)" strokeWidth={2.5} fill="url(#revenue-profit-fill)" activeDot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="chart-legend" aria-label={`Revenue chart series, ${periodLabel}`}>
        {revenueSeries.map((series) => (
          <Button
            key={series.key}
            variant="ghost"
            className="chart-legend-button"
            aria-pressed={visible[series.key]}
            onClick={() => setVisible((current) => ({ ...current, [series.key]: !current[series.key] }))}
          >
            <span className="legend-dot" style={{ "--legend-color": series.color } as React.CSSProperties} />
            {series.label}
          </Button>
        ))}
      </div>
    </DashboardPanel>
  );
}

export function InventoryHealth({ onFilterSelect }: { onFilterSelect: (name: string) => void }) {
  const [selected, setSelected] = useState("All stock");
  const selectCategory = (name: string) => {
    setSelected(name);
    onFilterSelect(name);
  };

  return (
    <DashboardPanel
      title="Inventory Health"
      subtitle="1,248 products"
      icon={Package}
      className="operations-panel"
      action={<Button variant="ghost" className="panel-action" onClick={() => onFilterSelect("Inventory")}>View stock <ArrowRight /></Button>}
    >
      <div className="inventory-content">
        <div className="inventory-chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stockCategories}
                dataKey="value"
                nameKey="name"
                innerRadius="66%"
                outerRadius="91%"
                paddingAngle={3}
                stroke="none"
                onClick={(entry) => selectCategory(String(entry.name ?? "All stock"))}
              >
                {stockCategories.map((item) => <Cell key={item.name} fill={item.color} />)}
              </Pie>
              <Tooltip
                contentStyle={{ border: "1px solid var(--border)", borderRadius: 10, background: "var(--popover)", color: "var(--foreground)", fontSize: 10 }}
                formatter={(value, name) => [`${Number(value)} products`, String(name)]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="inventory-center-label" aria-hidden="true">
            <span className="inventory-center-total">1,248</span>
            <span className="inventory-center-caption">Products</span>
          </div>
        </div>
        <div className="inventory-legend">
          {stockCategories.map((item) => {
            const percentage = (item.value / 1248) * 100;
            return (
              <Button key={item.name} variant="ghost" className="inventory-category" aria-pressed={selected === item.name} onClick={() => selectCategory(item.name)}>
                <span className="legend-dot" style={{ "--legend-color": item.color } as React.CSSProperties} />
                <span>{item.name}</span>
                <span className="inventory-category-count">{item.value}</span>
                <span className="inventory-category-percent">({percentage.toFixed(1)}%)</span>
              </Button>
            );
          })}
          <p className="inventory-filter-note" aria-live="polite">{selected === "All stock" ? "Showing all stock categories" : `Filtered: ${selected}`}</p>
        </div>
      </div>
    </DashboardPanel>
  );
}

export function DateRangeIcon() {
  return <CalendarDays aria-hidden="true" />;
}

export function LeadsPreviewIcon() {
  return <ChartNoAxesCombined aria-hidden="true" />;
}

export function LeadStageArrow() {
  return <ArrowRight aria-hidden="true" />;
}

export const demoMonthData = monthlySummaries;