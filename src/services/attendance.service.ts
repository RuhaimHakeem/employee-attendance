import { Types } from "mongoose";

import { getDateRangeForDateKey, getTodayDateKey } from "@/lib/date";
import { connectDB } from "@/lib/mongodb";
import { Attendance } from "@/models/Attendance";
import type { AttendanceStatus } from "@/types/employee";

type AttendanceRecord = {
  _id: Types.ObjectId;
  checkedInAt: Date;
  status: AttendanceStatus;
  distanceFromShopMeters: number;
};

export type AttendanceSummary = {
  id: string;
  checkedInAt: string;
  status: AttendanceStatus;
  distanceFromShopMeters: number;
};

export async function getTodayAttendanceForEmployee(employeeId: string) {
  await connectDB();

  const { start, end } = getDateRangeForDateKey(getTodayDateKey());
  const attendance = await Attendance.findOne({
    employeeId,
    checkedInAt: {
      $gte: start,
      $lt: end,
    },
  })
    .sort({ checkedInAt: 1 })
    .select("checkedInAt status distanceFromShopMeters")
    .lean<AttendanceRecord | null>();

  return attendance ? serializeAttendance(attendance) : null;
}

export function serializeAttendance(
  attendance: AttendanceRecord,
): AttendanceSummary {
  return {
    id: attendance._id.toString(),
    checkedInAt: attendance.checkedInAt.toISOString(),
    status: attendance.status,
    distanceFromShopMeters: Math.round(attendance.distanceFromShopMeters),
  };
}
