import { useState } from "react";
import { ChevronDown, LoaderCircle, LocateFixed, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cities } from "@/lib/air-quality";
import { geolocationErrorMessage, type Coordinates } from "@/lib/geo";

export function LocationSelector({
  city,
  onChoose,
  onLocate,
}: {
  city: string;
  onChoose: (city: string) => void;
  onLocate: (coordinates: Coordinates) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  function choose(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    onChoose(trimmed);
    setOpen(false);
  }

  function locate() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("This browser does not support location access. Choose a city instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onLocate({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setOpen(false);
      },
      (error) => {
        setLocating(false);
        setLocationError(geolocationErrorMessage(error.code));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        setSearch("");
        setLocationError("");
        if (!value) setLocating(false);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={`Choose location: ${city}`}>
          <MapPin className="text-primary" />
          {city}
          <ChevronDown />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>Choose your location</DialogTitle>
          <DialogDescription>
            Use your device location or search a city for current Open-Meteo / CAMS air-quality
            estimates.
          </DialogDescription>
        </DialogHeader>
        <Button type="button" variant="secondary" disabled={locating} onClick={locate}>
          {locating ? <LoaderCircle className="animate-spin" /> : <LocateFixed />}
          {locating ? "Finding your location…" : "Use my current location"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your browser will ask for permission. Coordinates request your reading and are not saved
          to your account.
        </p>
        {locationError && (
          <p role="alert" className="text-sm text-destructive">
            {locationError}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or choose a city
          <span className="h-px flex-1 bg-border" />
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            choose(search);
          }}
          className="flex gap-2"
        >
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-input px-3">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Search city"
              maxLength={100}
              className="h-10 w-full min-w-0 bg-transparent text-sm outline-none"
              placeholder="Search a city…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <Button type="submit" className="h-10" disabled={!search.trim()}>
            Select
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">Popular locations</p>
        <div className="grid gap-1">
          {cities
            .filter((value) => value.toLowerCase().includes(search.trim().toLowerCase()))
            .map((value) => (
              <Button
                variant="ghost"
                className="justify-between"
                key={value}
                onClick={() => choose(value)}
              >
                <span className="flex items-center gap-2">
                  <MapPin className="text-primary" />
                  {value}
                </span>
              </Button>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
