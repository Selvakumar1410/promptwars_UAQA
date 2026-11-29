import type { PollutantReadings } from "@/lib/types";

interface PollutantGridProps {
  readings: PollutantReadings;
}

/** Displays live individual pollutant metrics using accessible contrast tokens. */
export function PollutantGrid({ readings }: PollutantGridProps) {
  const pollutantCards = [
    { label: "PM2.5", value: readings.pm25, unit: "µg/m³" },
    { label: "PM10", value: readings.pm10, unit: "µg/m³" },
    { label: "NO₂", value: readings.no2, unit: "µg/m³" },
    { label: "O₃", value: readings.o3, unit: "µg/m³" },
    { label: "SO₂", value: readings.so2, unit: "µg/m³" },
    {
      label: "CO",
      value:
        readings.coUgM3 !== null ? Number((readings.coUgM3 / 1000).toFixed(2)) : null,
      unit: "mg/m³",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6" aria-label="Live pollutant breakdown">
      {pollutantCards.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-stone-200 bg-stone-50/60 p-3"
        >
          <div className="text-[11px] font-medium text-stone-600">{item.label}</div>
          <div className="mt-1 text-base font-semibold text-stone-900">
            {item.value !== null ? item.value : "—"}
            <span className="ml-1 text-[11px] font-normal text-stone-600">{item.unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

