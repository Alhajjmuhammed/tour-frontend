"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin, Calendar, Users, BrainCircuit, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const schema = z.object({
  destination: z.string().min(2, "Destination required"),
  duration_days: z.coerce.number().min(1, "Min 1 day").max(30, "Max 30 days"),
  travelers: z.coerce.number().min(1).max(50),
  budget: z.coerce.number().min(10, "Min $10"),
  travel_style: z.enum(["budget", "mid_range", "luxury"]),
});

type PlannerFormData = z.infer<typeof schema>;

interface PlannerFormProps {
  onGenerate: (data: object) => Promise<void>;
  isLoading: boolean;
  isDisabled?: boolean;
}

const INTERESTS = ["Wildlife Safari", "Beach & Relaxation", "Cultural Heritage", "Mountain Trekking", "City Exploration", "Food & Cuisine", "Photography", "Adventure Sports"];

export function PlannerForm({ onGenerate, isLoading, isDisabled }: PlannerFormProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [interestsError, setInterestsError] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<PlannerFormData>({
    resolver: zodResolver(schema),
    defaultValues: { duration_days: 5, travelers: 2, budget: 500, travel_style: "mid_range" },
  });

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
    setInterestsError("");
  };

  const onSubmit = (data: PlannerFormData) => {
    if (selectedInterests.length === 0) {
      setInterestsError("Please select at least one interest.");
      return;
    }
    onGenerate({ ...data, interests: selectedInterests });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#0A7E8C] rounded-xl flex items-center justify-center">
          <BrainCircuit size={20} className="text-white" />
        </div>
        <div>
          <h2 className="font-bold text-lg text-gray-900">AI Trip Planner</h2>
          <p className="text-sm text-gray-500">Let AI design your perfect Tanzania itinerary</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          {...register("destination")}
          label="Destination"
          placeholder="e.g., Zanzibar, Serengeti, Arusha..."
          leftIcon={<MapPin size={16} />}
          error={errors.destination?.message}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input {...register("duration_days")} label="Duration (Days)" type="number" min={1} max={30} leftIcon={<Calendar size={16} />} error={errors.duration_days?.message} />
          <Input {...register("travelers")} label="Travelers" type="number" min={1} leftIcon={<Users size={16} />} error={errors.travelers?.message} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Budget (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                {...register("budget")}
                type="number"
                min={10}
                className="w-full border border-gray-300 rounded-lg pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Travel Style</label>
            <select
              {...register("travel_style")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]"
            >
              <option value="budget">Budget</option>
              <option value="mid_range">Mid-Range</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>
        </div>

        {/* Interests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggleInterest(i)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  selectedInterests.includes(i) ? "border-[#0A7E8C] bg-[#0A7E8C] text-white" : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {i}
              </button>
            ))}
          </div>
          {interestsError && <p className="text-xs text-red-500 mt-1">{interestsError}</p>}
        </div>

        <Button type="submit" fullWidth size="lg" isLoading={isLoading} disabled={isDisabled || isLoading}>
          {isLoading ? "Generating your itinerary..." : "Generate My Trip Plan"}
        </Button>
      </form>
    </div>
  );
}
