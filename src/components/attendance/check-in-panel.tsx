"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, MapPin, ShieldAlert } from "lucide-react";

import type { AttendanceSummary } from "@/services/attendance.service";
import type { AttendanceStatus, GeoPoint } from "@/types/employee";

type CheckInPanelProps = {
  employeeName: string;
  initialAttendance: AttendanceSummary | null;
};

type CheckInResponse = {
  message?: string;
  attendance?: {
    id?: string;
    checkedInAt: string;
    status: AttendanceStatus;
    distanceFromShopMeters: number;
  };
};

type Status =
  | { type: "locating" }
  | { type: "checking_in"; coordinates: GeoPoint }
  | { type: "success"; result: CheckInResponse }
  | { type: "denied" }
  | { type: "error"; message: string };

export function CheckInPanel({
  employeeName,
  initialAttendance,
}: CheckInPanelProps) {
  const [status, setStatus] = useState<Status>(
    initialAttendance
      ? { type: "success", result: { attendance: initialAttendance } }
      : { type: "locating" },
  );

  const didRun = useRef(false);

  const getPosition = useCallback(async (): Promise<GeoPoint> => {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        reject(new Error("Location is not supported on this device."));
        return;
      }

      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          navigator.geolocation.clearWatch(watchId);
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            navigator.geolocation.clearWatch(watchId);
            reject(Object.assign(new Error("denied"), { denied: true }));
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      );

      setTimeout(() => {
        navigator.geolocation.clearWatch(watchId);
        reject(
          new Error("Could not determine your location. Please try again."),
        );
      }, 30000);
    });
  }, []);

  const startCheckIn = useCallback(async () => {
    setStatus({ type: "locating" });

    // Check if already denied before asking
    if ("permissions" in navigator) {
      const { state } = await navigator.permissions.query({
        name: "geolocation",
      });
      if (state === "denied") {
        setStatus({ type: "denied" });
        return;
      }
    }

    let coordinates: GeoPoint;
    try {
      coordinates = await getPosition();
    } catch (err) {
      if (isDeniedLocationError(err)) {
        setStatus({ type: "denied" });
      } else {
        setStatus({
          type: "error",
          message: err instanceof Error ? err.message : "Location error.",
        });
      }
      return;
    }

    setStatus({ type: "checking_in", coordinates });

    try {
      const response = await fetch("/api/attendance/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coordinates),
      });
      const result = (await response.json()) as CheckInResponse;

      if (!response.ok) {
        if (response.status === 409 && result.attendance) {
          setStatus({ type: "success", result });
          return;
        }
        setStatus({
          type: "error",
          message: result.message ?? "Check-in failed.",
        });
        return;
      }

      setStatus({ type: "success", result });
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    }
  }, [getPosition]);

  useEffect(() => {
    if (didRun.current || status.type === "success") return;
    didRun.current = true;
    startCheckIn();
  }, [startCheckIn, status.type]);

  const isIOS =
    typeof navigator !== "undefined" &&
    /iPhone|iPad|iPod/.test(navigator.userAgent);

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
          {status.type === "success"
            ? "You're all set for today."
            : "Check in from the shop."}
        </p>
      </div>

      <div className="mt-4">
        {status.type === "locating" && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-muted/40 p-8 text-center">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Getting your location…
            </p>
          </div>
        )}

        {status.type === "checking_in" && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-muted/40 p-8 text-center">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Checking you in…
            </p>
          </div>
        )}

        {status.type === "success" && status.result.attendance && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-900/20">
            <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              <p className="font-medium">Checked in</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="text-left">
                <p className="text-muted-foreground">Status</p>
                <p className="font-semibold">
                  {status.result.attendance.status}
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">Distance</p>
                <p className="font-semibold">
                  {status.result.attendance.distanceFromShopMeters}m
                </p>
              </div>
            </div>
          </div>
        )}

        {status.type === "denied" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm dark:border-amber-900/40 dark:bg-amber-900/20">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-medium text-amber-800 dark:text-amber-300">
                  Location access required
                </p>
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  {isIOS
                    ? "Go to Settings → Privacy & Security → Location Services → your browser → While Using the App."
                    : "Go to Settings → Apps → your browser → Permissions → Location → Allow."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                didRun.current = false;
                startCheckIn();
              }}
              className="mt-4 w-full rounded-xl border border-amber-300 bg-amber-100 py-2.5 text-sm font-medium text-amber-800 transition hover:bg-amber-200 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/60"
            >
              I&apos;ve allowed it — try again
            </button>
          </div>
        )}

        {status.type === "error" && (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div className="space-y-1">
                <p className="font-medium text-destructive">
                  Something went wrong
                </p>
                <p className="text-sm text-muted-foreground">
                  {status.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                didRun.current = false;
                startCheckIn();
              }}
              className="mt-4 w-full rounded-xl border border-destructive/20 bg-destructive/10 py-2.5 text-sm font-medium text-destructive transition hover:bg-destructive/20"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function isDeniedLocationError(error: unknown) {
  return (
    error instanceof Error &&
    "denied" in error &&
    (error as { denied?: unknown }).denied === true
  );
}
