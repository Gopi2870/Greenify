import { z } from "zod";

export const wasteCategories = [
  "plastic",
  "organic",
  "electronic",
  "hazardous",
  "construction",
  "mixed",
] as const;

export const coordinatesSchema = z.object({
  latitude: z.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  longitude: z.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
});

export const wasteReportSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
  category: z.enum(wasteCategories),
  address: z.string().trim().min(3, "Location address is required").max(300),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type WasteCategory = (typeof wasteCategories)[number];
export type CoordinatesInput = z.infer<typeof coordinatesSchema>;
export type WasteReportInput = z.infer<typeof wasteReportSchema>;
