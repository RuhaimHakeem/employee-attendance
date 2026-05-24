import { Types } from "mongoose";

import { formatTime, getDateRangeForDateKey } from "@/lib/date";
import { connectDB } from "@/lib/mongodb";
import { Attendance } from "@/models/Attendance";
import { Employee } from "@/models/Employee";

type EmployeeRow = {
  _id: Types.ObjectId;
  name: string;
  phoneNumber: string;
  email?: string;
  shiftStartTime: string;
};

type AttendanceRow = {
  _id: Types.ObjectId;
  employeeId: Types.ObjectId;
  checkedInAt: Date;
  status: "ON_TIME" | "LATE";
  distanceFromShopMeters: number;
  employeeCoordinates: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
};

export async function getAttendanceDashboard(dateKey: string) {
  await connectDB();

  const { start, end } = getDateRangeForDateKey(dateKey);

  const [employees, attendanceRecords] = await Promise.all([
    Employee.find({
      role: "employee",
      isActive: true,
    })
      .sort({ name: 1 })
      .select("name phoneNumber email shiftStartTime")
      .lean<EmployeeRow[]>(),
    Attendance.find({
      checkedInAt: {
        $gte: start,
        $lt: end,
      },
    })
      .sort({ checkedInAt: 1 })
      .select(
        "employeeId checkedInAt status distanceFromShopMeters employeeCoordinates",
      )
      .lean<AttendanceRow[]>(),
  ]);

  const attendanceByEmployee = new Map<string, AttendanceRow>();

  for (const record of attendanceRecords) {
    const employeeId = record.employeeId.toString();

    if (!attendanceByEmployee.has(employeeId)) {
      attendanceByEmployee.set(employeeId, record);
    }
  }

  const rows = employees.map((employee) => {
    const attendance = attendanceByEmployee.get(employee._id.toString());

    return {
      id: employee._id.toString(),
      name: employee.name,
      phoneNumber: employee.phoneNumber,
      email: employee.email,
      shiftStartTime: employee.shiftStartTime,
      attendance: attendance
        ? {
            id: attendance._id.toString(),
            checkedInAt: attendance.checkedInAt,
            checkedInTime: formatTime(attendance.checkedInAt),
            status: attendance.status,
            distanceFromShopMeters: Math.round(
              attendance.distanceFromShopMeters,
            ),
            accuracy: Math.round(attendance.employeeCoordinates.accuracy ?? 0),
          }
        : null,
    };
  });

  const summary = rows.reduce(
    (totals, row) => {
      if (!row.attendance) {
        totals.absent += 1;
        return totals;
      }

      totals.present += 1;

      if (row.attendance.status === "ON_TIME") {
        totals.onTime += 1;
      }

      if (row.attendance.status === "LATE") {
        totals.late += 1;
      }

      return totals;
    },
    {
      totalEmployees: employees.length,
      present: 0,
      onTime: 0,
      late: 0,
      absent: 0,
    },
  );

  return {
    rows,
    summary,
  };
}
