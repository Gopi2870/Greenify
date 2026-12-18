import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export const feedbackSchema = z.object({
  reportId: z.string().uuid().optional(),
  type: z.enum(["feedback", "complaint"]),
  rating: z.number().int().min(1).max(5).optional(),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(1500),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export async function submitFeedback(input: FeedbackInput): Promise<{ id: string }> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid feedback input", "VALIDATION_ERROR");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("You must be signed in to submit feedback", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      insert: (values: Record<string, unknown>) => {
        select: (cols: string) => { single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }> };
      };
    };
  })
    .from("citizen_feedback")
    .insert({
      user_id: userData.user.id,
      report_id: parsed.data.reportId ?? null,
      type: parsed.data.type,
      rating: parsed.data.rating ?? null,
      message: parsed.data.message,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to submit feedback", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}
