import { redirect } from "next/navigation";

import { CheckInPanel } from "@/components/attendance/check-in-panel";
import { getCurrentUser } from "@/lib/auth";
import { getTodayAttendanceForEmployee } from "@/services/attendance.service";

export default async function CheckInPage() {
  const user = await getCurrentUser();
  console.log("came ah");

  if (!user) {
    redirect("/login?next=/checkin");
  }

  if (user.role === "admin") {
    redirect("/dashboard");
  }

  const attendance = await getTodayAttendanceForEmployee(user.id);

  return (
    <CheckInPanel employeeName={user.name} initialAttendance={attendance} />
  );
}
