import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getAttendanceStatus } from "@/lib/attendance-status";
import { getCurrentUser } from "@/lib/auth";
import { validateLocationRadius } from "@/lib/location";
import { getShopLocationConfig } from "@/lib/shop";
import { Attendance } from "@/models/Attendance";
import {
  getTodayAttendanceForEmployee,
  serializeAttendance,
} from "@/services/attendance.service";
import { checkInSchema } from "@/validations/attendance";

export async function POST(request: Request) {
  try {
    const employee = await getCurrentUser();

    if (!employee) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 },
      );
    }

    const existingAttendance = await getTodayAttendanceForEmployee(employee.id);

    if (existingAttendance) {
      return NextResponse.json(
        {
          message: "You have already checked in today.",
          attendance: existingAttendance,
        },
        { status: 409 },
      );
    }

    const body = await request.json();
    const coordinates = checkInSchema.parse(body);
    const shopConfig = getShopLocationConfig();
    const locationResult = validateLocationRadius({
      employeeCoordinates: coordinates,
      shopCoordinates: shopConfig.coordinates,
      allowedRadiusMeters: shopConfig.allowedRadiusMeters,
    });

    if (!locationResult.isWithinRadius) {
      return NextResponse.json(
        {
          message: "You are too far from the shop to check in.",
          distanceFromShopMeters: Math.round(locationResult.distanceMeters),
          allowedRadiusMeters: shopConfig.allowedRadiusMeters,
        },
        { status: 403 },
      );
    }

    const checkedInAt = new Date();
    const status = getAttendanceStatus({
      checkedInAt,
      shiftStartTime: employee.shiftStartTime,
    });

    const attendance = await Attendance.create({
      employee: employee.id,
      employeeId: employee.id,
      checkedInAt,
      employeeCoordinates: {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        accuracy: coordinates.accuracy,
      },
      shopCoordinates: shopConfig.coordinates,
      distanceFromShopMeters: locationResult.distanceMeters,
      allowedRadiusMeters: shopConfig.allowedRadiusMeters,
      status,
    });

    return NextResponse.json(
      {
        message: "Checked in successfully.",
        attendance: serializeAttendance(attendance),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          message: "Invalid location payload.",
          errors: error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    console.error("Check-in failed", error);

    return NextResponse.json(
      { message: "Unable to check in right now." },
      { status: 500 },
    );
  }
}
