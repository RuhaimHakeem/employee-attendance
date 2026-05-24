import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardDatePicker } from "@/components/dashboard/dashboard-date-picker";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { addDaysToDateKey, formatDateLabel, getTodayDateKey } from "@/lib/date";
import { getAttendanceDashboard } from "@/services/dashboard.service";

type DashboardPageProps = {
  searchParams?: Promise<{
    date?: string;
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  if (user.role !== "admin") {
    redirect("/checkin");
  }

  const params = await searchParams;
  const todayDateKey = getTodayDateKey();
  const selectedDate = isDateKey(params?.date) ? params.date : todayDateKey;
  const previousDate = addDaysToDateKey(selectedDate, -1);
  const nextDate = addDaysToDateKey(selectedDate, 1);
  const dashboard = await getAttendanceDashboard(selectedDate);

  const isSelectedDateToday = selectedDate === todayDateKey;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:py-8">
      <section className="space-y-4 md:mb-2">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary shadow-sm">
          Admin Dashboard
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Employee Attendance
          </h1>
          <p className="text-base font-medium text-muted-foreground md:pb-1">
            {formatDateLabel(selectedDate)}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          label="Employees"
          value={dashboard.summary.totalEmployees}
        />
        <SummaryCard label="Present" value={dashboard.summary.present} />
        <SummaryCard label="Late" value={dashboard.summary.late} />
        <SummaryCard label="Absent" value={dashboard.summary.absent} />
      </section>

      <section className="rounded-full border border-border bg-card p-2 shadow-sm w-fit">
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard?date=${previousDate}`}
            aria-label="Previous day"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>

          <DashboardDatePicker
            selectedDate={selectedDate}
            todayDateKey={todayDateKey}
          />

          {isSelectedDateToday ? (
            <span
              aria-disabled="true"
              aria-label="Next day"
              className={buttonVariants({
                variant: "outline",
                size: "icon",
                className: "pointer-events-none opacity-45",
              })}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          ) : (
            <Link
              href={`/dashboard?date=${nextDate}`}
              aria-label="Next day"
              className={buttonVariants({ variant: "outline", size: "icon" })}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Employee</th>
                <th className="px-4 py-3 font-medium">Shift</th>
                <th className="px-4 py-3 font-medium">Check-in</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {dashboard.rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{row.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {row.phoneNumber}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {row.shiftStartTime}
                  </td>
                  <td className="px-4 py-3">
                    {row.attendance?.checkedInTime ?? "-"}
                  </td>
                  <td className="px-4 py-3">
                    <AttendanceBadge status={row.attendance?.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {row.attendance
                      ? `${row.attendance.distanceFromShopMeters}m away`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-border md:hidden">
          {dashboard.rows.map((row) => (
            <article key={row.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{row.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {row.phoneNumber}
                  </p>
                </div>
                <AttendanceBadge status={row.attendance?.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <Detail label="Shift" value={row.shiftStartTime} />
                <Detail
                  label="Check-in"
                  value={row.attendance?.checkedInTime ?? "-"}
                />
                <Detail
                  label="Location"
                  value={
                    row.attendance
                      ? `${row.attendance.distanceFromShopMeters}m`
                      : "-"
                  }
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  );
}

function AttendanceBadge({ status }: { status?: "ON_TIME" | "LATE" }) {
  if (!status) {
    return (
      <span className="inline-flex rounded-full border border-border/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
        Absent
      </span>
    );
  }

  const className =
    status === "ON_TIME"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-400"
      : "border-destructive/20 bg-destructive/10 text-destructive dark:border-destructive/60 dark:bg-destructive/20 dark:text-destructive-foreground";

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {status === "ON_TIME" ? "On time" : "Late"}
    </span>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}

function isDateKey(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}
