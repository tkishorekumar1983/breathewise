import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getHistory, readingLabel, type AirReading } from "@/lib/air-quality";
export function AirHistory({
  reading,
  expanded = false,
}: {
  reading: AirReading;
  expanded?: boolean;
}) {
  const [period, setPeriod] = useState<"24 hours" | "7 days">("24 hours");
  const data = getHistory(reading, period);
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2 className="flex items-center gap-2">
          <TrendingUp className="size-4 text-primary" /> Air quality trends
        </h2>
        <div className="flex gap-1">
          {(["24 hours", "7 days"] as const).map((p) => (
            <Button
              key={p}
              variant={period === p ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>
      <p className="mb-5 text-xs text-muted-foreground">
        {reading.city} · US AQI ·{" "}
        <span className={reading.source === "demo" ? "text-warning" : "text-muted-foreground"}>
          {readingLabel(reading)} ·{" "}
          {reading.source === "live"
            ? "UTC · Model history, not sensor measurements"
            : "Not current observations"}
        </span>
      </p>
      {data.length ? (
        <div className={expanded ? "h-80 w-full" : "chart-wrap"}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={(time: string) =>
                  reading.source === "live" ? time.slice(11, 16) : time
                }
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={26}
              />
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: 6,
                }}
                formatter={(v) => [v, reading.source === "live" ? "Modeled US AQI" : "Sample AQI"]}
                labelFormatter={(time) =>
                  reading.source === "live"
                    ? `${String(time).replace("T", " ").slice(0, 16)} UTC`
                    : String(time)
                }
              />
              <Area
                type="monotone"
                dataKey="aqi"
                stroke="var(--primary)"
                strokeWidth={2.5}
                fill="url(#trendFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-16 text-center text-muted-foreground">
          {period === "7 days"
            ? "No seven-day observations available for this location."
            : "No historical observations available for this location."}
        </p>
      )}
    </section>
  );
}
