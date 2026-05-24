"use client";

import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";

type DashboardDatePickerProps = {
  selectedDate: string;
  todayDateKey: string;
};

export function DashboardDatePicker({
  selectedDate,
  todayDateKey,
}: DashboardDatePickerProps) {
  const router = useRouter();

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const date = event.target.value;

    if (!date) {
      return;
    }

    router.push(`/dashboard?date=${date}`);
  };

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <Input
        className="h-10"
        type="date"
        value={selectedDate}
        max={todayDateKey}
        onChange={handleDateChange}
      />
    </div>
  );
}
