import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().max(20).optional(),
  address: z.string().trim().max(300).optional(),
  avatarUrl: z.string().url("Invalid avatar URL").optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export interface UserProfile {
  id: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
}

export async function getUserProfile(): Promise<UserProfile> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new AppError(error?.message ?? "Not authenticated", "AUTH_ERROR", undefined, error);
  }
  const meta = data.user.user_metadata ?? {};
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    fullName: typeof meta.full_name === "string" ? meta.full_name : null,
    phone: typeof meta.phone === "string" ? meta.phone : null,
    address: typeof meta.address === "string" ? meta.address : null,
    avatarUrl: typeof meta.avatar_url === "string" ? meta.avatar_url : null,
  };
}

export async function updateUserProfile(input: ProfileUpdateInput): Promise<UserProfile> {
  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid profile data", "VALIDATION_ERROR");
  }

  const { data, error } = await supabase.auth.updateUser({
    data: {
      full_name: parsed.data.fullName,
      phone: parsed.data.phone ?? null,
      address: parsed.data.address ?? null,
      avatar_url: parsed.data.avatarUrl ?? null,
    },
  });

  if (error || !data.user) {
    throw new AppError(error?.message ?? "Failed to update profile", "AUTH_ERROR", undefined, error);
  }

  return getUserProfile();
}
