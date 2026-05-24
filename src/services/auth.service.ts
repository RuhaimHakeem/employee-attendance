import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

import type { EmployeeRole } from "../types/employee";

export type AuthTokenPayload = {
  employeeId: string;
  phoneNumber: string;
  role: EmployeeRole;
  name: string;
  email?: string;
  shiftStartTime: string;
};

const tokenOptions: SignOptions = {
  expiresIn: "30d",
};

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function createAuthToken(payload: AuthTokenPayload) {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }

  return jwt.sign(payload, jwtSecret, tokenOptions);
}

export function verifyAuthToken(token: string) {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }

  try {
    const payload = jwt.verify(token, jwtSecret);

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
