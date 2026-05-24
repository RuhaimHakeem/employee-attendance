import { cookies } from "next/headers";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyAuthToken } from "@/services/auth.service";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const payload = verifyAuthToken(token);

  if (!payload) {
    return null;
  }

  return {
    id: payload.employeeId,
    name: payload.name,
    phoneNumber: payload.phoneNumber,
    email: payload.email,
    role: payload.role,
    shiftStartTime: payload.shiftStartTime,
  };
}
