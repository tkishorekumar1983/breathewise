import { useSuspenseQuery } from "@tanstack/react-query";
import { airReadingOptions } from "@/lib/air-quality.query";
import { ReadingSource } from "./reading-source";
import { LocationSelector } from "./location-selector";
import { AccountButton } from "./account-button";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Wind,
  LayoutDashboard,
  Sparkles,
  Footprints,
  ChartNoAxesCombined,
  MapPin,
  ArrowUpRight,
  Info,
  Leaf,
  Clock3,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivityAdvisor, activityIcons } from "./activity-advisor";
import { AirHistory } from "./air-history";
import { AIChat } from "./ai-chat";
import { activities, advise, disclaimer, readingLabel, formatReadingTime } from "@/lib/air-quality";
import park from "@/assets/park.asset.json";
import { useAirContext } from "./air-context";
export type AppView = "dashboard" | "assistant" | "activities" | "history";
const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, view: "dashboard" },
  { to: "/assistant", label: "AI assistant", icon: Sparkles, view: "assistant" },
  { to: "/activities", label: "Activity advisor", icon: Footprints, view: "activities" },
  { to: "/history", label: "Air quality history", icon: ChartNoAxesCombined, view: "history" },
] as const;
export function BreatheWiseApp({ view = "dashboard" }: { view?: AppView }) {
  const {
    city,
    coordinates,
    setCity,
    setGpsLocation,
    activity,
    setActivity,
    sensitivity,
    setSensitivity,
  } = useAirContext();
  const navigate = useNavigate();
  const { data: reading, isFetching: loading, refetch } = useSuspenseQuery(
    airReadingOptions(city, coordinates),
  );
  function choose(value: string) {
    if (value.trim()) setCity(value.trim());
  }
  const title = {
    dashboard: "Your air. Your day. In focus.",
    assistant: "A clearer understanding of your air.",
    activities: "Make room for a healthier day.",
    history: "A closer look at air quality.",
  }[view];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Wind />
          </span>
          <span>
            BreatheWise<span className="ml-1 text-xs font-medium text-primary">AI</span>
          </span>
        </Link>
        <p className="sidebar-subtitle mt-2 pl-12 text-[11px] text-muted-foreground">
          A little clarity. A better day.
        </p>
        <nav aria-label="Main navigation">
          {navigation.map((n) => (
            <Button
              key={n.to}
              asChild
              variant="ghost"
              className={`nav-item ${view === n.view ? "active" : ""}`}
            >
              <Link to={n.to} aria-current={view === n.view ? "page" : undefined}>
                <n.icon />
                {n.label}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-note">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Leaf className="size-4 text-primary" /> Small choices, cleaner living.
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Stay informed. Find your balance.
            <br />
            Breathe a little easier.
          </p>
          <div className="mt-6 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" /> Open-Meteo / CAMS
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="topbar">
          <span className="text-sm font-medium">
            {navigation.find((n) => n.view === view)?.label}
          </span>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Your daily air-quality companion
            </span>
            <AccountButton />
            <LocationSelector city={city} onChoose={choose} onLocate={setGpsLocation} />
          </div>
        </header>
        <main className="content">
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {view === "dashboard"
                  ? "Know what’s in the air. Make your next move with confidence."
                  : view === "assistant"
                    ? "Ask questions, understand pollutants, and talk through your plans."
                    : view === "activities"
                      ? "Find an activity that fits your air-quality context."
                      : "Explore recent model estimates with transparent sources and timestamps."}
              </p>
            </div>
            <span className="badge demo">
              <span className="size-1.5 rounded-full bg-primary" /> {readingLabel(reading)}
            </span>
          </div>
          <div className="mb-6">
            <ReadingSource reading={reading} />
          </div>
          {view === "dashboard" && (
            <>
              <div className="dashboard-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <h2 className="flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {city}
                      <span className="text-xs font-normal text-muted-foreground">
                        {reading.country}
                      </span>
                    </h2>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Refresh air-quality data"
                      aria-label="Refresh air-quality data"
                      disabled={loading}
                      onClick={() => {
                        void refetch();
                      }}
                    >
                      <RefreshCw className={loading ? "animate-spin" : ""} />
                    </Button>
                  </div>
                  {loading ? (
                    <div className="flex h-56 items-center justify-center gap-2 text-muted-foreground">
                      <RefreshCw className="size-5 animate-spin" /> Loading Open-Meteo reading…
                    </div>
                  ) : reading.aqi === null ? (
                    <div className="py-10">
                      <Info className="mb-3 text-muted-foreground" />
                      <h3 className="text-lg font-semibold">Air-quality data unavailable</h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {reading.error ??
                          `Open-Meteo has no current AQI for ${city}. Try refreshing or choosing another city.`}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="aqi-body">
                        <div
                          className={`aqi-ring ${reading.category === "Good" ? "good" : reading.category !== "Moderate" ? "bad" : ""}`}
                        >
                          <strong>{reading.aqi}</strong>
                          <span className="mt-1 text-[11px] font-medium text-muted-foreground">
                            US AQI
                          </span>
                        </div>
                        <div>
                          <span
                            className={`badge ${reading.category === "Good" ? "good" : "caution"}`}
                          >
                            {reading.category}
                          </span>
                          <h3 className="mt-3 text-lg font-semibold">
                            {reading.category === "Good"
                              ? "A breath of fresh air."
                              : "A little awareness goes a long way."}
                          </h3>
                          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
                            {reading.category === "Good"
                              ? "Air quality is generally satisfactory. Enjoy your day, away from heavy traffic."
                              : "Consider your plans and personal sensitivity before spending extended time outdoors."}
                          </p>
                          <p className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock3 className="size-3" /> {formatReadingTime(reading.updatedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="aqi-scale" />
                      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                        <span>0 · Good</span>
                        <span>50</span>
                        <span>100</span>
                        <span>150</span>
                        <span>200</span>
                        <span>300+</span>
                      </div>
                    </>
                  )}
                  <div className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
                    <Info className="mt-0.5 size-3.5 shrink-0" />
                    {reading.source === "live"
                      ? "Provider-supplied regional model estimates, not local sensor measurements."
                      : "No current reading available. No sample reading has been substituted."}
                  </div>
                </section>
                <ActivityAdvisor
                  reading={reading}
                  activity={activity}
                  setActivity={setActivity}
                  sensitivity={sensitivity}
                  setSensitivity={setSensitivity}
                  onChat={() => {
                    void navigate({ to: "/assistant" });
                  }}
                />
              </div>
              <div className="mb-4 mt-7 flex items-center justify-between">
                <h2 className="text-base font-semibold">What’s in the air</h2>
                <span className="text-xs text-muted-foreground">
                  Pollutant concentrations · {reading.source === "live" ? "modeled" : "unavailable"}
                </span>
              </div>
              <div className="pollutant-grid">
                {reading.pollutants.length ? (
                  reading.pollutants.map((p) => (
                    <div key={p.name} className="panel pollutant">
                      <div className="mb-3 flex items-center justify-between text-sm font-semibold">
                        {p.name}
                        <span className="size-1.5 rounded-full bg-muted-foreground" />
                      </div>
                      <strong>{p.value ?? "—"}</strong>
                      <span className="ml-1 text-[10px] text-muted-foreground">{p.unit}</span>
                      <p className="mt-2 text-[10px] text-muted-foreground">{p.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full py-6 text-sm text-muted-foreground">
                    Pollutant concentrations are unavailable.
                  </p>
                )}
              </div>
              <div className="dashboard-grid mt-6">
                <AirHistory reading={reading} />
                <section className="panel flex flex-col">
                  <div className="panel-heading">
                    <h2 className="flex items-center gap-2">
                      <Leaf className="size-4 text-primary" /> A mindful move for today
                    </h2>
                  </div>
                  <span className="mb-4 flex size-11 items-center justify-center rounded-lg bg-info-soft text-info">
                    <Footprints className="size-6" />
                  </span>
                  <h3 className="text-lg font-semibold">Take the greener route.</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Walking or cycling along quieter, tree-lined streets can reduce exposure to
                    traffic pollution. A small detour can make a difference.
                  </p>
                  <div className="mt-auto border-t border-border pt-4">
                    <Button asChild variant="link" className="mt-4 h-auto px-0 text-xs">
                      <Link to="/activities">
                        Find your activity <ArrowUpRight />
                      </Link>
                    </Button>
                  </div>
                </section>
              </div>
              <div className="park-strip">
                <img src={park.url} alt="Green urban park with Bengaluru-inspired city buildings" />
                <div className="park-copy">
                  <p className="text-[10px] font-semibold uppercase">
                    A healthier city starts with us
                  </p>
                  <h2 className="mt-2 text-xl font-semibold">More green. More room to breathe.</h2>
                  <p className="mt-2 text-xs">Choose quieter streets. Support greener spaces.</p>
                </div>
              </div>
            </>
          )}
          {view === "assistant" && (
            <AIChat
              key={JSON.stringify([city, coordinates, activity, sensitivity, reading.updatedAt])}
              reading={reading}
              activity={activity}
              sensitivity={sensitivity}
              coordinates={coordinates}
            />
          )}{" "}
          {view === "history" && <AirHistory reading={reading} expanded />}
          {view === "activities" && (
            <div className="dashboard-grid">
              <ActivityAdvisor
                reading={reading}
                activity={activity}
                setActivity={setActivity}
                sensitivity={sensitivity}
                setSensitivity={setSensitivity}
                onChat={() => {
                  void navigate({ to: "/assistant" });
                }}
              />
              <section>
                <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4" />
                  {city} · {reading.category ?? "Unavailable"} · {readingLabel(reading)}
                </div>
                <div className="grid gap-3">
                  {activities.map((a) => {
                    const rec = advise(reading, a, sensitivity);
                    const Icon = activityIcons[a];
                    return (
                      <article key={a} className="panel flex items-start gap-4">
                        <Icon className="mt-1 size-5 shrink-0 text-primary" />
                        <div>
                          <h3 className="text-sm font-semibold">{a}</h3>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {rec.action}
                          </p>
                          <span className={`badge mt-3 ${rec.level}`}>
                            {rec.level === "good"
                              ? "Generally suitable"
                              : rec.level === "unknown"
                                ? "Check conditions"
                                : "Extra care advised"}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
          <footer className="mt-7 flex items-start gap-2 border-t border-border pt-5 text-[10px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            <p>{disclaimer}</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
