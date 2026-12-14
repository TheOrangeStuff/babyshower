import { z } from "zod";

export const MAX_PARTY_SIZE = 10;

export const rsvpSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter your name.").max(120),
    email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
    attendance: z.enum(["ATTENDING", "DECLINED"], { message: "Please let us know if you can attend." }),
    partySize: z.coerce.number().int().min(0).max(MAX_PARTY_SIZE),
    message: z.string().trim().max(1000, "Please keep your message under 1,000 characters.").optional(),
    familyUpdates: z.boolean(),
    mealTrainUpdates: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.attendance === "ATTENDING" && v.partySize < 1) {
      ctx.addIssue({ code: "custom", path: ["partySize"], message: "How many people are coming, including you?" });
    }
  })
  .transform((v) => ({ ...v, partySize: v.attendance === "ATTENDING" ? v.partySize : 0, message: v.message || null }));

export type RsvpInput = z.infer<typeof rsvpSchema>;
