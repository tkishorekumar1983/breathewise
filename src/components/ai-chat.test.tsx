import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDemoReading } from "@/lib/air-quality";
import { AIChat } from "./ai-chat";

const { ask } = vi.hoisted(() => ({ ask: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => ask }));
vi.mock("@/lib/chat.functions", () => ({ askAssistant: vi.fn() }));
beforeEach(() => {
  ask.mockReset();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);
function openChat() {
  render(
    <AIChat
      reading={getDemoReading("Bengaluru")}
      activity="Cycling"
      sensitivity="Prefer not to say"
    />,
  );
}
function send(question: string) {
  fireEvent.change(screen.getByRole("textbox", { name: "Ask BreatheWise" }), {
    target: { value: question },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send question" }));
}
describe("chat submission and recovery", () => {
  it("sends selected context and full conversation history", async () => {
    ask.mockResolvedValue({ ok: true, text: "These are sample readings." });
    openChat();
    send("Explain AQI");
    await screen.findByText("These are sample readings.");
    send("What about cycling?");
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(2));
    expect(ask).toHaveBeenLastCalledWith({
      data: {
        city: "Bengaluru",
        activity: "Cycling",
        sensitivity: "Prefer not to say",
        messages: [
          { role: "user", content: "Explain AQI" },
          { role: "assistant", content: "These are sample readings." },
          { role: "user", content: "What about cycling?" },
        ],
      },
    });
  });
  it("keeps the question editable after a provider failure", async () => {
    ask.mockResolvedValue({ ok: false, error: "Assistant unavailable" });
    openChat();
    send("Explain AQI");
    await screen.findByRole("alert");
    expect(screen.getByRole("textbox", { name: "Ask BreatheWise" })).toHaveValue("Explain AQI");
    expect(screen.getByRole("button", { name: "Send question" })).toBeEnabled();
  });
  it("keeps the question after a network exception", async () => {
    ask.mockRejectedValue(new Error("Network unavailable"));
    openChat();
    send("Explain AQI");
    await screen.findByRole("alert");
    expect(screen.getByRole("textbox", { name: "Ask BreatheWise" })).toHaveValue("Explain AQI");
  });
  it("clears old history when starting a new conversation", async () => {
    ask.mockResolvedValue({ ok: true, text: "Sample context." });
    openChat();
    send("Explain AQI");
    await screen.findByText("Sample context.");
    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    send("New question");
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(2));
    expect(ask.mock.calls[1]?.[0]?.data.messages).toEqual([
      { role: "user", content: "New question" },
    ]);
  });
});
