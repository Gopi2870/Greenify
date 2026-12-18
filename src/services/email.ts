import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmailNotification(payload: EmailPayload): Promise<void> {
  const { error } = await supabase.functions.invoke("send-email", {
    body: payload,
  });

  if (error) {
    throw new AppError(`Email delivery failed: ${error.message}`, "UNKNOWN_ERROR", undefined, error);
  }
}
