"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp, Hotel, Utensils, Compass, Car, Lightbulb, Package, Bookmark, BookmarkCheck } from "lucide-react";
import { GeneratedPlan } from "@/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

interface ItineraryViewProps {
  plan: GeneratedPlan;
  onSave?: () => Promise<void>;
  isSaved?: boolean;
  isSaving?: boolean;
}

export function ItineraryView({ plan, onSave, isSaved, isSaving }: ItineraryViewProps) {
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0A7E8C] to-[#2A9D8F] rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">{plan.destination}</h2>
            <p className="text-white/80 text-sm">{plan.summary}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge className="bg-white/20 text-white border-0">{plan.days?.length ?? 0} Days</Badge>
              <Badge className="bg-white/20 text-white border-0">~{formatCurrency(plan.total_estimated_cost_usd)} total</Badge>
            </div>
          </div>
          {onSave && (
            <Button variant="secondary" size="sm" isLoading={isSaving} onClick={onSave} className="shrink-0">
              {isSaved ? <><BookmarkCheck size={16} /> Saved</> : <><Bookmark size={16} /> Save Plan</>}
            </Button>
          )}
        </div>
      </div>

      {/* Daily itinerary */}
      <div className="space-y-3">
        {plan.days?.map((day, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
            <button
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#0A7E8C] text-white text-sm font-bold flex items-center justify-center">
                  {idx + 1}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Day {day.day}</p>
                  <p className="text-xs text-gray-500">{day.title}</p>
                </div>
              </div>
              {expandedDay === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {expandedDay === idx && (
              <div className="px-4 pb-4 pt-0 space-y-4 border-t border-gray-50">
                {/* Hotel */}
                {day.hotel?.name && (
                  <div className="flex gap-3">
                    <Hotel size={18} className="text-[#0A7E8C] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-0.5">Accommodation</p>
                      <p className="text-sm font-semibold text-gray-900">{day.hotel.name}</p>
                      <p className="text-xs text-gray-500">~{formatCurrency(day.hotel.price_per_night)}/night</p>
                    </div>
                  </div>
                )}

                {/* Activities */}
                {(day.morning || day.afternoon || day.evening) && (
                  <div className="flex gap-3">
                    <Compass size={18} className="text-[#F4A261] shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-gray-500 mb-1">Schedule</p>
                      <div className="space-y-1">
                        {day.morning && <p className="text-sm text-gray-700"><span className="font-medium">Morning:</span> {day.morning}</p>}
                        {day.afternoon && <p className="text-sm text-gray-700"><span className="font-medium">Afternoon:</span> {day.afternoon}</p>}
                        {day.evening && <p className="text-sm text-gray-700"><span className="font-medium">Evening:</span> {day.evening}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Meals */}
                {day.restaurant?.name && (
                  <div className="flex gap-3">
                    <Utensils size={18} className="text-green-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Dining</p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium capitalize">{day.restaurant.meal_type}:</span> {day.restaurant.name}
                        {day.restaurant.estimated_cost > 0 && <span className="text-xs text-gray-500"> · ~{formatCurrency(day.restaurant.estimated_cost)}</span>}
                      </p>
                    </div>
                  </div>
                )}

                {/* Transport */}
                {day.transport?.description && (
                  <div className="flex gap-3">
                    <Car size={18} className="text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700">{day.transport.description}</p>
                  </div>
                )}

                {/* Tips */}
                {day.tips?.length > 0 && (
                  <div className="flex gap-3">
                    <Lightbulb size={18} className="text-yellow-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Tips</p>
                      {day.tips.map((tip, i) => <p key={i} className="text-xs text-gray-600">• {tip}</p>)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Packing list */}
      {plan.packing_suggestions?.length > 0 && (
        <div className="bg-amber-50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Package size={18} className="text-[#F4A261]" />
            <h3 className="font-semibold text-gray-900">Packing List</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
            {plan.packing_suggestions.map((item, i) => (
              <p key={i} className="text-xs text-gray-700">✓ {item}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
