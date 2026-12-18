import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";
import type { WasteCategory } from "@/lib/validations";

export interface ClassificationSuggestion {
  category: WasteCategory;
  confidence: number;
  requiresHumanVerification: true;
}

export async function classifyWasteImage(imageUrl: string): Promise<ClassificationSuggestion | null> {
  const { data, error } = await supabase.functions.invoke<ClassificationSuggestion>("classify-waste", {
    body: { imageUrl },
  });

  if (error) {
    throw new AppError(`Classification service unavailable: ${error.message}`, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? null;
}

export function resolveCategoryWithVerification(
  aiSuggestion: ClassificationSuggestion | null,
  humanSelectedCategory: WasteCategory,
  confidenceThreshold = 0.75
): { category: WasteCategory; source: "human" | "ai_verified" } {
  if (aiSuggestion && aiSuggestion.confidence >= confidenceThreshold && aiSuggestion.category === humanSelectedCategory) {
    return { category: humanSelectedCategory, source: "ai_verified" };
  }
  return { category: humanSelectedCategory, source: "human" };
}
