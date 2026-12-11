import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAirReading } from "./air-quality.server";

afterEach(() => vi.unstubAllGlobals());
describe("external provider requests", () => {
  it("fetches geocoded coordinates and current readings without any sample fallback", async () => {
    const now = new Date();
    const time = now.toISOString().slice(0, 13) + ":00";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              { name: "London", country: "United Kingdom", latitude: 51.5, longitude: -0.12 },
            ],
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            current: { time, us_aqi: 27 },
            current_units: {},
            hourly: { time: [time], us_aqi: [27] },
          }),
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    const reading = await fetchAirReading("London");
    expect(reading.aqi).toBe(27);
    expect(reading.source).toBe("live");
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("name=London");
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("latitude=51.5");
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("longitude=-0.12");
  });
  it("returns unavailable for a location not found by the provider", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [] })));
    vi.stubGlobal("fetch", fetchMock);
    const reading = await fetchAirReading("Not a city");
    expect(reading.source).toBe("unavailable");
    expect(reading.aqi).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it.each([429, 500])("returns unavailable on provider HTTP %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status })));
    const reading = await fetchAirReading("Bengaluru");
    expect(reading.source).toBe("unavailable");
    expect(reading.aqi).toBeNull();
    expect(reading.pollutants).toEqual([]);
  });
  it("returns unavailable on network failure, not the known sample city value", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")));
    expect((await fetchAirReading("Bengaluru")).aqi).toBeNull();
  });
  it("returns unavailable on a malformed provider response", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              results: [{ name: "London", latitude: "unknown", longitude: -0.12 }],
            }),
          ),
        ),
    );
    expect((await fetchAirReading("London")).source).toBe("unavailable");
  });
});
