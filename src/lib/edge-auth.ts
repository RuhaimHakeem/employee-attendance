import { jwtVerify } from "jose";

import type { AuthTokenPayload } from "@/services/auth.service";

export async function verifyAuthTokenEdge(token: string) {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }

  try {
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    if (!isAuthTokenPayload(payload)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function isAuthTokenPayload(payload: unknown): payload is AuthTokenPayload {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const candidate = payload as Partial<AuthTokenPayload>;

  return (
    typeof candidate.employeeId === "string" &&
    typeof candidate.phoneNumber === "string" &&
    (candidate.role === "employee" || candidate.role === "admin") &&
    typeof candidate.name === "string" &&
    typeof candidate.shiftStartTime === "string"
  );
}
