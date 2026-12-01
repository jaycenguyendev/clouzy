import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { siteContent } from "@/content/vi/site";
import { TrackPicker } from "./TrackPicker";
import { ViLocale } from "@/test/ViLocale";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const setTrack = vi.fn();
let track: "nontech" | "tech" | null = null;
let hydrated = true;
vi.mock("@/lib/ProgressProvider", () => ({
  useProgress: () => ({ progress: { track, completed: [] }, hydrated, setTrack, complete: vi.fn() }),
}));

describe("TrackPicker", () => {
  beforeEach(() => {
    push.mockClear();
    setTrack.mockClear();
    track = null;
    hydrated = true;
  });

  it("choosing the tech door saves the track then goes to the journey", async () => {
    const user = userEvent.setup();
    render(<TrackPicker />, { wrapper: ViLocale });
    await user.click(screen.getByRole("button", { name: new RegExp(siteContent.landing.doors.tech.title) }));
    expect(setTrack).toHaveBeenCalledWith("tech");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/vi/journey/"));
  });

  it("choosing the nontech door saves nontech", async () => {
    const user = userEvent.setup();
    render(<TrackPicker />, { wrapper: ViLocale });
    await user.click(screen.getByRole("button", { name: new RegExp(siteContent.landing.doors.nontech.title) }));
    expect(setTrack).toHaveBeenCalledWith("nontech");
  });

  it("shows no continue link without a saved track", () => {
    render(<TrackPicker />, { wrapper: ViLocale });
    expect(screen.queryByRole("link", { name: siteContent.landing.continueLink })).toBeNull();
  });

  it("shows a continue link to the journey once a track is saved", () => {
    track = "tech";
    render(<TrackPicker />, { wrapper: ViLocale });
    expect(screen.getByRole("link", { name: siteContent.landing.continueLink })).toHaveAttribute("href", expect.stringMatching(/^\/vi\/journey\/?$/));
  });

  it("CTA without a saved track picks nontech and goes to the journey", async () => {
    const user = userEvent.setup();
    render(<TrackPicker />, { wrapper: ViLocale });
    await user.click(screen.getByRole("button", { name: new RegExp(siteContent.landing.cta) }));
    expect(setTrack).toHaveBeenCalledWith("nontech");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/vi/journey/"));
  });

  it("CTA with a saved track keeps it and goes to the journey", async () => {
    track = "tech";
    const user = userEvent.setup();
    render(<TrackPicker />, { wrapper: ViLocale });
    await user.click(screen.getByRole("button", { name: new RegExp(siteContent.landing.cta) }));
    expect(setTrack).not.toHaveBeenCalled();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/vi/journey/"));
  });

  it("CTA before hydration never overwrites a stored track", async () => {
    hydrated = false;
    const user = userEvent.setup();
    render(<TrackPicker />, { wrapper: ViLocale });
    await user.click(screen.getByRole("button", { name: new RegExp(siteContent.landing.cta) }));
    expect(setTrack).not.toHaveBeenCalled();
  });

  it("marks the saved track's door as selected", () => {
    track = "tech";
    render(<TrackPicker />, { wrapper: ViLocale });
    expect(screen.getByRole("button", { name: new RegExp(siteContent.landing.doors.tech.title) })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: new RegExp(siteContent.landing.doors.nontech.title) })).toHaveAttribute("aria-pressed", "false");
  });

  it("hides the continue link before hydration", () => {
    track = "tech";
    hydrated = false;
    render(<TrackPicker />, { wrapper: ViLocale });
    expect(screen.queryByRole("link", { name: siteContent.landing.continueLink })).toBeNull();
  });
});
