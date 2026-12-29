import { createServerFn } from "@tanstack/react-start";
import { applicationSchema, subscribeSchema } from "./forms.schema";

export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .inputValidator((d) => subscribeSchema.parse(d))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true as const };
    try {
      const { requestNewsletterConfirmation } = await import("../integrations/brevo/newsletter.server");
      await requestNewsletterConfirmation(data.email);
      return { ok: true as const };
    } catch (error) {
      console.error("Newsletter signup failed", error instanceof Error ? error.message : "Provider unavailable");
      return { ok: false as const };
    }
  });

export const submitJobApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => applicationSchema.parse(d))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true as const };
    try {
      const { saveApplication } = await import("../integrations/microsoft/graph.server");
      await saveApplication(data);
      return { ok: true as const };
    } catch (error) {
      console.error("Job application failed", error instanceof Error ? error.message : "Provider unavailable");
      return { ok: false as const };
    }
  });
