import { useState } from "react";
import { ChevronDown, MapPin, Search } from "lucide-react";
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

export function LocationSelector({
  city,
  onChoose,
}: {
  city: string;
  onChoose: (city: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  function choose(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    onChoose(trimmed);
    setOpen(false);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        setSearch("");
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
            Other cities show unavailable data until a live provider is connected.
          </DialogDescription>
        </DialogHeader>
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
        <p className="text-xs text-muted-foreground">Sample locations</p>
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
                <span className="text-[10px] text-muted-foreground">Demo</span>
              </Button>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
