"use client";

import { KeyboardEvent, useState } from "react";
import { CalendarClock, Compass, Home, Leaf, MessageCircle, X } from "lucide-react";
import { AssistantChatTab } from "@/components/ai-space/AssistantChatTab";
import { DailyRoutinesTab } from "@/components/ai-space/DailyRoutinesTab";
import { EcoSwapsTab } from "@/components/ai-space/EcoSwapsTab";
import { IndoorCareTab } from "@/components/ai-space/IndoorCareTab";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import type {
  AirQualitySnapshot,
  AssistantPlanResponse,
  HouseholdProfile,
} from "@/lib/types";

interface AiSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  airQuality: AirQualitySnapshot | null;
  profile: HouseholdProfile;
  plan: AssistantPlanResponse | null;
  isGenerating: boolean;
  error: string | null;
  onRegenerate: () => void;
}

type SpaceTab = "routines" | "indoor" | "swaps" | "chat";

const TABS: Array<{ id: SpaceTab; label: string; icon: typeof CalendarClock }> = [
  { id: "routines", label: "Daily Plan", icon: CalendarClock },
  { id: "indoor", label: "Indoor Care", icon: Home },
  { id: "swaps", label: "Eco Swaps", icon: Leaf },
  { id: "chat", label: "Ask Assistant", icon: MessageCircle },
];

/** Pop-up AI Space dialog presenting personalized routines, indoor care, eco swaps, and grounded chat. */
export function AiSpaceModal({
  isOpen,
  onClose,
  airQuality,
  profile,
  plan,
  isGenerating,
  error,
  onRegenerate,
}: AiSpaceModalProps) {
  const [activeTab, setActiveTab] = useState<SpaceTab>("routines");
  const panelRef = useDialogA11y(isOpen, onClose);

  if (!isOpen) return null;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = TABS[nextIndex];
      setActiveTab(targetTab.id);
      document.getElementById(`tab-${targetTab.id}`)?.focus();
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/35 p-3 sm:p-5 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-space-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-800">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="ai-space-title" className="text-base font-semibold text-stone-900">
                AI Space
              </h2>
              <p className="text-xs text-stone-600">
                {airQuality
                  ? `Tailored for ${airQuality.locationLabel} • AQI ${airQuality.naqi.index} (${airQuality.naqi.category})`
                  : "Personalized guidance"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isGenerating || !airQuality}
              className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-50"
            >
              Refresh Plan
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Space"
              className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="AI Space sections"
          className="flex flex-wrap gap-1.5 border-b border-stone-200 bg-stone-50/70 px-5 py-2.5"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${
                  selected
                    ? "bg-stone-900 text-white"
                    : "text-stone-700 hover:bg-stone-200/60 hover:text-stone-950"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab !== "chat" ? (
            <div
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="space-y-4"
            >
              {error && (
                <div role="alert" className="rounded-xl bg-stone-100 p-4 text-xs text-stone-900">
                  {error}
                </div>
              )}

              {isGenerating && (
                <div aria-busy="true" className="space-y-3 animate-pulse py-4">
                  <div className="h-16 rounded-xl bg-stone-100" />
                  <div className="h-28 rounded-xl bg-stone-100" />
                  <div className="h-28 rounded-xl bg-stone-100" />
                </div>
              )}

              {!isGenerating && plan && (
                <>
                  <p className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 text-sm leading-relaxed text-stone-800">
                    {plan.summary}
                  </p>
                  {activeTab === "routines" && <DailyRoutinesTab routines={plan.dailyRoutines} />}
                  {activeTab === "indoor" && (
                    <IndoorCareTab
                      indoorGuidance={plan.indoorGuidance}
                      maskAndHealthGuidance={plan.maskAndHealthGuidance}
                    />
                  )}
                  {activeTab === "swaps" && (
                    <EcoSwapsTab alternatives={plan.sustainableAlternatives} />
                  )}
                </>
              )}

              {!isGenerating && !plan && !error && (
                <p className="text-sm text-stone-600 py-6 text-center">
                  Select a location to generate your personalized plan.
                </p>
              )}
            </div>
          ) : (
            <div id="panel-chat" role="tabpanel" aria-labelledby="tab-chat">
              <AssistantChatTab airQuality={airQuality} profile={profile} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
