import type { WasteCategory } from "@/lib/validations";

export interface WasteCategoryMeta {
  id: WasteCategory;
  label: string;
  description: string;
  defaultPriority: "low" | "medium" | "high" | "critical";
}

export const WASTE_CATEGORY_META: Record<WasteCategory, WasteCategoryMeta> = {
  plastic: {
    id: "plastic",
    label: "Plastic Waste",
    description: "Bottles, bags, packaging, and single-use plastics",
    defaultPriority: "medium",
  },
  organic: {
    id: "organic",
    label: "Organic / Food Waste",
    description: "Biodegradable food scraps, garden waste, and market refuse",
    defaultPriority: "medium",
  },
  electronic: {
    id: "electronic",
    label: "E-Waste",
    description: "Discarded electronics, batteries, and electrical components",
    defaultPriority: "high",
  },
  hazardous: {
    id: "hazardous",
    label: "Hazardous Waste",
    description: "Chemicals, medical waste, oil, or toxic materials",
    defaultPriority: "critical",
  },
  construction: {
    id: "construction",
    label: "Construction Debris",
    description: "Concrete, rubble, timber, and renovation debris",
    defaultPriority: "high",
  },
  mixed: {
    id: "mixed",
    label: "Mixed Municipal Waste",
    description: "General unsorted household or street litter",
    defaultPriority: "low",
  },
};

export const WASTE_CATEGORY_LIST: WasteCategoryMeta[] = Object.values(WASTE_CATEGORY_META);
