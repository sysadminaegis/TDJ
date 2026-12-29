import { z } from "zod";

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  trap: z.string().max(200).optional(),
});

export const applicationSchema = z.object({
  submissionId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  role: z.string().trim().min(2).max(120),
  portfolioUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/.test(v), "Enter a full link starting with http")
    .optional(),
  message: z.string().trim().min(20).max(4000),
  trap: z.string().max(200).optional(),
});

export type SubscribeInput = z.infer<typeof subscribeSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
