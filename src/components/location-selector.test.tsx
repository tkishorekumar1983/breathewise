import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LocationSelector } from "./location-selector";

afterEach(cleanup);
describe("location selection", () => {
  it("selects a sample city and closes the dialog", () => {
    const choose = vi.fn();
    render(<LocationSelector city="Bengaluru" onChoose={choose} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose location: Bengaluru" }));
    fireEvent.click(screen.getByRole("button", { name: /Chennai/ }));
    expect(choose).toHaveBeenCalledWith("Chennai");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("accepts a trimmed custom location without substituting a sample", () => {
    const choose = vi.fn();
    render(<LocationSelector city="Bengaluru" onChoose={choose} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose location: Bengaluru" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search city" }), {
      target: { value: "  Oslo  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    expect(choose).toHaveBeenCalledWith("Oslo");
  });
  it("does not submit whitespace as a location", () => {
    const choose = vi.fn();
    render(<LocationSelector city="Bengaluru" onChoose={choose} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose location: Bengaluru" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search city" }), {
      target: { value: "   " },
    });
    expect(screen.getByRole("button", { name: "Select" })).toBeDisabled();
    expect(choose).not.toHaveBeenCalled();
  });
});
