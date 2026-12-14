import { z } from "zod";

export const subscribeSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
    name: z.string().trim().max(120).optional(),
    familyUpdates: z.boolean(),
    mealTrainUpdates: z.boolean(),
  })
  .refine((v) => v.familyUpdates || v.mealTrainUpdates, { message: "Choose at least one kind of update.", path: ["familyUpdates"] });
