import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const REPORT_PHOTOS_BUCKET = "report-photos";

export function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new AppError("Only JPEG, PNG, and WebP images are allowed.", "VALIDATION_ERROR");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError("Image size must not exceed 5 MB.", "VALIDATION_ERROR");
  }
}

export async function uploadReportPhoto(file: File, userId: string): Promise<string> {
  validateImageFile(file);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${userId}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage
    .from(REPORT_PHOTOS_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    throw new AppError(`Photo upload failed: ${error.message}`, "UNKNOWN_ERROR", undefined, error);
  }

  const { data } = supabase.storage.from(REPORT_PHOTOS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
