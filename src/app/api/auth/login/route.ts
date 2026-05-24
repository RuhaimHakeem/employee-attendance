import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { connectDB } from "@/lib/mongodb";
import { Employee } from "@/models/Employee";
import { createAuthToken, verifyPassword } from "@/services/auth.service";
import { loginSchema, normalizePhoneNumber } from "@/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const credentials = loginSchema.parse(body);
    const phoneNumber = normalizePhoneNumber(credentials.phoneNumber);

    await connectDB();

    const employee = await Employee.findOne({
      phoneNumber,
      isActive: true,
    }).select("+passwordHash");

    if (!employee) {
      return NextResponse.json(
        { message: "Invalid phone number or password." },
        { status: 401 },
      );
    }

    const isPasswordValid = await verifyPassword(
      credentials.password,
      employee.passwordHash,
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid phone number or password." },
        { status: 401 },
      );
    }

    const token = createAuthToken({
      employeeId: employee._id.toString(),
      phoneNumber: employee.phoneNumber,
      role: employee.role,
      name: employee.name,
      email: employee.email,
      shiftStartTime: employee.shiftStartTime,
    });

    const response = NextResponse.json({
      message: "Login successful.",
      employee: {
        id: employee._id.toString(),
        name: employee.name,
        phoneNumber: employee.phoneNumber,
        email: employee.email,
        role: employee.role,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: AUTH_COOKIE_MAX_AGE,
      path: "/",
    });

    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          message: "Invalid login payload.",
          errors: error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    console.error("Login failed", error);

    return NextResponse.json(
      { message: "Unable to login right now." },
      { status: 500 },
    );
  }
}
