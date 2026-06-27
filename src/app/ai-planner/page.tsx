"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { aiPlannerApi } from "@/lib/api";
import { PlannerForm } from "@/components/ai-planner/PlannerForm";
import { ItineraryView } from "@/components/ai-planner/ItineraryView";
import { BookingRecommendations } from "@/components/ai-planner/BookingRecommendations";
import { Spinner } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { GeneratedPlan, TripPlan } from "@/types";
import { useAppSelector } from "@/store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit, History, Trash2, LogIn } from "lucide-react";
import { format } from "date-fns";

export default function AIPlannerPage() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);
  const [recommendations, setRecommendations] = useState<{ hotels: any[]; tours: any[]; destination: string } | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null);
  const qc = useQueryClient();
  const router = useRouter();

  const generateMutation = useMutation({
    mutationFn: aiPlannerApi.generate,
    onSuccess: (response) => {
      setGeneratedPlan(response.data?.data?.generated_plan);
      setRecommendations({
        hotels: response.data?.data?.recommended_hotels ?? [],
        tours: response.data?.data?.recommended_tours ?? [],
        destination: response.data?.data?.destination ?? "",
      });
    },
    onError: () => {},
  });

  const handleGenerate = async (data: object): Promise<void> => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/ai-planner");
      return;
    }
    await generateMutation.mutateAsync(data);
  };

  const saveMutation = useMutation({
    mutationFn: (planId: string) => aiPlannerApi.savePlan(planId),
    onSuccess: (_, planId) => {
      setSavedPlanId(planId);
      qc.invalidateQueries({ queryKey: ["my-trip-plans"] });
    },
  });

  const { data: historyData } = useQuery({
    queryKey: ["my-trip-plans"],
    queryFn: () => aiPlannerApi.getMyPlans().then((r) => r.data),
    enabled: isAuthenticated && showHistory,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-[#0A7E8C]/10 text-[#0A7E8C] px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <BrainCircuit size={16} /> Powered by GPT-4o mini
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">AI Trip Planner</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Tell us your destination, dates, and interests — our AI will build a custom Tanzania itinerary with real hotels, restaurants, and tours.
        </p>
        {isAuthenticated && (
          <button onClick={() => setShowHistory(true)} className="mt-4 flex items-center gap-2 text-sm text-[#0A7E8C] hover:underline mx-auto">
            <History size={14} /> My saved plans
          </button>
        )}
      </div>

      {!isAuthenticated && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-center mb-6">
          <LogIn size={24} className="mx-auto mb-2 text-blue-500" />
          <p className="text-sm text-blue-800 font-medium mb-2">Sign in required to use the AI Planner</p>
          <p className="text-xs text-blue-600 mb-3">Your generated trip plans are saved to your account.</p>
          <Link href="/auth/login?redirect=/ai-planner" className="inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <LogIn size={14} /> Sign In to Generate
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PlannerForm onGenerate={handleGenerate} isLoading={generateMutation.isPending} isDisabled={!isAuthenticated} />

        <div>
          {generateMutation.isPending && (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
              <Spinner size="lg" />
              <p className="text-gray-500 text-sm">Building your personalized itinerary...</p>
            </div>
          )}

          {generateMutation.isError && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center">
              <p className="text-red-600 font-medium">Failed to generate plan</p>
              <p className="text-sm text-red-500 mt-1">
                {(generateMutation.error as any)?.response?.data?.message
                  ?? (generateMutation.error as any)?.response?.data?.detail
                  ?? "Please try again. Make sure your request covers a Tanzania destination."}
              </p>
            </div>
          )}

          {generatedPlan && !generateMutation.isPending && (
            <ItineraryView
              plan={generatedPlan}
              onSave={isAuthenticated && generateMutation.data?.data?.data?.id
                ? async () => { await saveMutation.mutateAsync(generateMutation.data.data.data.id); }
                : undefined}
              isSaved={savedPlanId === generateMutation.data?.data?.data?.id}
              isSaving={saveMutation.isPending}
            />
          )}

          {!generatedPlan && !generateMutation.isPending && !generateMutation.isError && (
            <div className="flex flex-col items-center justify-center h-96 gap-3 bg-white rounded-2xl border border-dashed border-gray-200">
              <span className="text-6xl">🗺️</span>
              <p className="text-gray-500 text-sm text-center max-w-xs">
                Fill in the form and click "Generate My Trip Plan" to see your custom Tanzania itinerary here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recommended bookable hotels & tours — shown after plan is generated */}
      {generatedPlan && !generateMutation.isPending && recommendations && (
        <BookingRecommendations
          hotels={recommendations.hotels}
          tours={recommendations.tours}
          destination={recommendations.destination}
        />
      )}

      {/* History modal */}
      <Modal isOpen={showHistory} onClose={() => setShowHistory(false)} title="My Saved Trip Plans" size="lg">
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {historyData?.results?.length === 0 && (
            <p className="text-center text-gray-500 py-8">No saved plans yet.</p>
          )}
          {historyData?.results?.map((plan: TripPlan) => (
            <div key={plan.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="font-medium text-sm text-gray-900">{plan.title || plan.destination}</p>
                <p className="text-xs text-gray-500">{plan.duration_days} days · {format(new Date(plan.created_at), "MMM d, yyyy")}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setGeneratedPlan(plan.generated_plan); setShowHistory(false); }}>
                View
              </Button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
