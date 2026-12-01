import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { bundles } from "@/content";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { LandingView } from "./LandingView";

const reducedMotion = { value: false };
vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return { ...actual, useReducedMotion: () => reducedMotion.value };
});

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));

vi.mock("@/lib/ProgressProvider", () => ({
  useProgress: () => ({ progress: { track: null, completed: [] }, hydrated: true, setTrack: vi.fn(), complete: vi.fn() }),
}));

function renderLanding(locale: Locale) {
  return render(
    <LocaleProvider locale={locale}>
      <LandingView />
    </LocaleProvider>,
  );
}

describe("LandingView", () => {
  beforeEach(() => {
    reducedMotion.value = false;
  });

  it.each(["vi", "en"] as const)("shows every landing string in %s", (locale) => {
    const { landing } = bundles[locale].site;
    renderLanding(locale);
    for (const text of [
      landing.eyebrow,
      landing.lead,
      landing.quote,
      landing.quoteSmall,
      landing.doorsSub.nontech,
      landing.doorsSub.tech,
      landing.scrollHint,
      landing.footnote,
      landing.ghostWord,
      landing.titleHighlight,
    ]) {
      expect(screen.getByText(text.replace(/\u00a0/g, ' '))).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: new RegExp(landing.cta) })).toBeInTheDocument();
  });

  it("splits the logo so the last two letters can be accented", () => {
    renderLanding("en");
    const logo = screen.getByTestId("logo");
    expect(logo).toHaveTextContent(bundles.en.site.siteName);
    expect(logo.querySelector("span")).toHaveTextContent("zy");
  });

  it("keeps the language switch on the landing", () => {
    renderLanding("vi");
    expect(screen.getByRole("link", { name: "Tiếng Anh" })).toBeInTheDocument();
  });

  it("animates the decorative elements when motion is allowed", () => {
    const { container } = renderLanding("vi");
    const animated = [...container.querySelectorAll("[data-anim]")];
    expect(animated.length).toBeGreaterThanOrEqual(6);
    expect(animated.some((el) => /animate-/.test(el.getAttribute("class") ?? ""))).toBe(true);
  });

  it("drops every animation class under reduced motion", () => {
    reducedMotion.value = true;
    const { container } = renderLanding("vi");
    const animated = [...container.querySelectorAll("[data-anim]")];
    expect(animated.length).toBeGreaterThanOrEqual(6);
    for (const el of animated) expect(el.getAttribute("class") ?? "").not.toMatch(/animate-/);
  });

  it("stacks the hero on phones with the art first", () => {
    const { container } = renderLanding("vi");
    const hero = container.querySelector("[data-hero]");
    expect(hero).toHaveClass("grid-cols-1");
    expect(container.querySelector("[data-hero-art]")).toHaveClass("order-first");
  });
});
