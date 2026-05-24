import { z } from "zod";

export const checkInSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().positive().optional(),
});

export type CheckInInput = z.infer<typeof checkInSchema>;
