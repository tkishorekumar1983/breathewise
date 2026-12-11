import { Info } from "lucide-react";
import { formatReadingTime, readingLabel, type AirReading } from "@/lib/air-quality";

export function ReadingSource({ reading }: { reading: AirReading }) {
  return (
    <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p>
          {readingLabel(reading)}
          {reading.provider && (
            <>
              {" "}
              ·{" "}
              <a
                href={reading.provider.url}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                {reading.provider.name}
              </a>
            </>
          )}
        </p>
        {reading.provider && (
          <>
            <p>
              Source:{" "}
              <a
                href="https://atmosphere.copernicus.eu/"
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                {reading.provider.attribution}
              </a>
            </p>
            <p>
              Model time: {formatReadingTime(reading.updatedAt)} · Retrieved:{" "}
              {formatReadingTime(reading.provider.fetchedAt)}
            </p>
            <p>
              Matched location: {reading.provider.location} · {reading.provider.latitude.toFixed(3)}
              , {reading.provider.longitude.toFixed(3)}
            </p>
            <p>Modeled regional conditions, not a local sensor measurement or health advisory.</p>
          </>
        )}
        {reading.error && <p role="status">{reading.error}</p>}
        {reading.source === "demo" && <p>Illustrative samples, not current observations.</p>}
      </div>
    </div>
  );
}
