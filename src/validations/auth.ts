import { z } from "zod";

export function normalizePhoneNumber(value: string) {
  return value.trim().replace(/\D/g, "");
}

export const loginSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .refine((value) => {
      const normalizedPhoneNumber = normalizePhoneNumber(value);

      return /^0\d{9}$/.test(normalizedPhoneNumber);
    }, "Phone number must be 10 digits and start with 0."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export type LoginInput = z.infer<typeof loginSchema>;
