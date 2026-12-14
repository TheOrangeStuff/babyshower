import { z } from "zod";

const contact = {
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional(),
};

export const interestSchema = z.object({ ...contact, note: z.string().trim().max(500).optional() });

export const reservationSchema = z.object({
  ...contact,
  slotId: z.string().min(1, "Please choose a date."),
  mealNote: z.string().trim().max(500).optional(),
});
