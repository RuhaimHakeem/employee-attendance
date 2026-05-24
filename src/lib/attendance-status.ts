import type { AttendanceStatus } from "@/types/employee";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const APP_TIMEZONE = "Asia/Colombo";

export function getAttendanceStatus({
  checkedInAt,
  shiftStartTime,
}: {
  checkedInAt: Date;
  shiftStartTime: string;
}) {
  const checkIn = dayjs(checkedInAt).tz(APP_TIMEZONE);

  const checkedInMinutes = checkIn.hour() * 60 + checkIn.minute();

  const shiftStartMinutes = getShiftStartMinutes(shiftStartTime);

  return checkedInMinutes <= shiftStartMinutes ? "ON_TIME" : "LATE";
}

function getShiftStartMinutes(shiftStartTime: string) {
  const [hours, minutes] = shiftStartTime.split(":").map(Number);

  return hours * 60 + minutes;
}
