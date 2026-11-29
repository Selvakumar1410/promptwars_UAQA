// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiSpaceModal } from "../AiSpaceModal";
import { HouseholdDrawer } from "../HouseholdDrawer";
import { LiveAqiPanel } from "../LiveAqiPanel";
import { EVALUATOR_PRESETS } from "@/lib/cities";
import { buildFallbackPlan } from "@/lib/fallback-plan";
import type { AirQualitySnapshot } from "@/lib/types";

const SNAPSHOT: AirQualitySnapshot = {
  locationLabel: "New Delhi",
  stateLabel: "Delhi",
  latitude: 28.6139,
  longitude: 77.209,
  fetchedAtIso: "2026-11-29T06:00:00.000Z",
  fetchedAtIst: "29 Nov 2026, 11:30 am",
  sourceName: "Open-Meteo Air Quality API (CAMS Global / ECMWF)",
  sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
  methodologyNote: "CPCB NAQI",
  current: {
    pm25: 150,
    pm10: 230,
    no2: 60,
    so2: 12,
    coUgM3: 1100,
    o3: 45,
    europeanAqi: 100,
    usAqi: 200,
  },
  naqi: {
    index: 323,
    category: "Very Poor",
    dominantPollutant: "PM2.5",
    healthStatement: "Respiratory illness risk on prolonged exposure.",
    subIndices: { "PM2.5": 323, PM10: 187 },
  },
  hourly: [
    {
      timeIso: "2026-11-29T12:00",
      timeIstLabel: "12:00 PM",
      hourIst: 12,
      pm25: 140,
      pm10: 210,
      naqi: 316,
      category: "Very Poor",
    },
    {
      timeIso: "2026-11-29T15:00",
      timeIstLabel: "3:00 PM",
      hourIst: 15,
      pm25: 75,
      pm10: 115,
      naqi: 150,
      category: "Moderate",
    },
  ],
  cleanestWindow: {
    startLabel: "2:00 PM",
    endLabel: "4:00 PM",
    avgNaqi: 150,
    avgPm25: 75,
  },
  peakSmogWindow: {
    startLabel: "7:00 AM",
    endLabel: "9:00 AM",
    avgNaqi: 355,
    avgPm25: 190,
  },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("LiveAqiPanel", () => {
  it("renders live NAQI, quick presets, and updates hourly readout on bar click", () => {
    const onSelectPreset = vi.fn();
    const onOpenAiSpace = vi.fn();

    render(
      <LiveAqiPanel
        selectedCity={EVALUATOR_PRESETS[0].city}
        onSelectCity={vi.fn()}
        activePresetId={EVALUATOR_PRESETS[0].id}
        onSelectPreset={onSelectPreset}
        snapshot={SNAPSHOT}
        isLoading={false}
        error={null}
        onRefresh={vi.fn()}
        onOpenAiSpace={onOpenAiSpace}
        hasPlanReady={true}
      />
    );

    expect(screen.getByText("323")).toBeInTheDocument();
    expect(screen.getByText("Very Poor")).toBeInTheDocument();
    expect(screen.getByText(/Updated 29 Nov 2026, 11:30 am IST/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Noida Commuter" }));
    expect(onSelectPreset).toHaveBeenCalledWith(EVALUATOR_PRESETS[1]);

    fireEvent.click(screen.getByRole("button", { name: /3:00 PM: AQI 150/ }));
    expect(screen.getByText(/3:00 PM • AQI 150 \(Moderate\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "AI Space" }));
    expect(onOpenAiSpace).toHaveBeenCalledTimes(1);
  });
});

describe("HouseholdDrawer", () => {
  it("supports Escape key dismissal and saving updated household options", () => {
    const onClose = vi.fn();
    const onChange = vi.fn();
    const onApply = vi.fn();

    render(
      <HouseholdDrawer
        isOpen={true}
        onClose={onClose}
        profile={EVALUATOR_PRESETS[0].profile}
        onChange={onChange}
        onApplyAndRefresh={onApply}
      />
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");

    fireEvent.click(screen.getByLabelText("Senior citizens or respiratory sensitivity"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ hasSeniorsOrAsthma: true })
    );

    fireEvent.click(screen.getByRole("button", { name: /Save & Update Plan/ }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("AiSpaceModal", () => {
  it("switches tabs via keyboard and click and displays combined weekly CO2 impact", () => {
    const plan = buildFallbackPlan(SNAPSHOT, EVALUATOR_PRESETS[0].profile, "Test");

    render(
      <AiSpaceModal
        isOpen={true}
        onClose={vi.fn()}
        airQuality={SNAPSHOT}
        profile={EVALUATOR_PRESETS[0].profile}
        plan={plan}
        isGenerating={false}
        error={null}
        onRegenerate={vi.fn()}
      />
    );

    const dailyTab = screen.getByRole("tab", { name: "Daily Plan" });
    expect(dailyTab).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(dailyTab, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Indoor Care" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    fireEvent.click(screen.getByRole("tab", { name: "Eco Swaps" }));
    expect(screen.getByText(/Combined weekly carbon savings/)).toBeInTheDocument();
  });
});

