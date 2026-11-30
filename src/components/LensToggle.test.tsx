import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LensToggle } from "./LensToggle";

describe("LensToggle", () => {
  it("clicking calls onChange with the other lens", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<LensToggle lens="nontech" onChange={onChange} label="Lens" />);
    await user.click(screen.getByRole("switch", { name: "Lens" }));
    expect(onChange).toHaveBeenLastCalledWith("tech");
    rerender(<LensToggle lens="tech" onChange={onChange} label="Lens" />);
    await user.click(screen.getByRole("switch", { name: "Lens" }));
    expect(onChange).toHaveBeenLastCalledWith("nontech");
  });

  it("aria-checked reflects tech", () => {
    const { rerender } = render(<LensToggle lens="nontech" onChange={() => {}} label="Lens" />);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
    rerender(<LensToggle lens="tech" onChange={() => {}} label="Lens" />);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });
});
