import type { AttendanceStatus } from "@/types/employee";

export function getAttendanceStatus({
  checkedInAt,
  shiftStartTime,
}: {
  checkedInAt: Date;
  shiftStartTime: string;
}): AttendanceStatus {
  const checkedInMinutes =
    checkedInAt.getHours() * 60 + checkedInAt.getMinutes();
  const shiftStartMinutes = getShiftStartMinutes(shiftStartTime);

  return checkedInMinutes <= shiftStartMinutes ? "ON_TIME" : "LATE";
}

function getShiftStartMinutes(shiftStartTime: string) {
  const [hours, minutes] = shiftStartTime.split(":").map(Number);

  return hours * 60 + minutes;
}
