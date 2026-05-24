"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  LocateFixed,
  MapPin,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { AttendanceSummary } from "@/services/attendance.service";
import type { AttendanceStatus, GeoPoint } from "@/types/employee";

type CheckInPanelProps = {
  employeeName: string;
  initialAttendance: AttendanceSummary | null;
};

type LocationState =
  | { status: "loading"; message: string }
  | { status: "ready"; message: string; coordinates: GeoPoint }
  | { status: "denied"; message: string }
  | { status: "unsupported"; message: string }
  | { status: "error"; message: string };

type CheckInResponse = {
  message?: string;
  attendance?: {
    id?: string;
    checkedInAt: string;
    status: AttendanceStatus;
    distanceFromShopMeters: number;
  };
};

export function CheckInPanel({
  employeeName,
  initialAttendance,
}: CheckInPanelProps) {
  const [locationState, setLocationState] = useState<LocationState>({
    status: "loading",
    message: "Requesting location permission...",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkInResult, setCheckInResult] = useState<CheckInResponse | null>(
    initialAttendance
      ? {
          message: "You have already checked in today.",
          attendance: initialAttendance,
        }
      : null,
  );

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => {
        setLocationState({
          status: "unsupported",
          message: "Location is not supported on this device.",
        });
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          status: "ready",
          message: "Location permission granted.",
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          },
        });
      },
      (error) => {
        setLocationState({
          status: error.code === error.PERMISSION_DENIED ? "denied" : "error",
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location access is required to check in."
              : "Unable to read your current location.",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }, []);

  const hasCheckedInToday = Boolean(checkInResult?.attendance);
  const canCheckIn = locationState.status === "ready" && !hasCheckedInToday;

  async function handleCheckIn() {
    if (locationState.status !== "ready") {
      toast.error("Location access is required to check in.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/attendance/checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(locationState.coordinates),
      });
      const result = (await response.json()) as CheckInResponse;

      if (!response.ok) {
        if (response.status === 409 && result.attendance) {
          setCheckInResult(result);
        }

        toast.error(result.message ?? "Check-in failed.");
        return;
      }

      setCheckInResult(result);
      toast.success(result.message ?? "Checked in successfully.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-md flex-col justify-center gap-5 px-4 py-6">
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary shadow-sm">
          Attendance Check-in
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Hi, {employeeName}.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Check in from the shop.
        </p>
      </div>
      <div>
        {checkInResult?.attendance ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-900/20">
            <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              <p className="font-medium">Checked in</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="text-left">
                <p className="text-muted-foreground">Status</p>
                <p className="font-semibold">
                  {checkInResult.attendance.status}
                </p>
              </div>

              <div className="text-right">
                <p className="text-muted-foreground">Distance</p>
                <p className="font-semibold">
                  {checkInResult.attendance.distanceFromShopMeters}m
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <Button
        className="mt-4 h-14 w-full rounded-2xl text-lg font-semibold shadow-md transition-all hover:shadow-lg"
        type="button"
        disabled={!canCheckIn || isSubmitting}
        onClick={handleCheckIn}
      >
        {isSubmitting ? (
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        ) : null}
        {isSubmitting
          ? "Checking in..."
          : hasCheckedInToday
            ? "✓ Checked In"
            : "Check In"}
      </Button>
    </section>
  );
}
