"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, LayoutDashboard, LogIn, QrCode } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/login",
    label: "Login",
    icon: LogIn,
  },
  {
    href: "/checkin",
    label: "Check-in",
    icon: QrCode,
  },
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
];

export function AppNav() {
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated } = useAuth();
  const visibleNavItems = navItems.filter((item) => {
    if (item.href === "/login") {
      return !isAuthenticated;
    }

    if (item.href === "/dashboard") {
      return isAuthenticated && user?.role === "admin";
    }

    if (item.href === "/checkin") {
      return isAuthenticated && user?.role !== "admin";
    }

    return true;
  });
  const mobileItemCount = visibleNavItems.length + (isAuthenticated ? 1 : 0);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <ClipboardCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="truncate text-lg drop-shadow-sm">Attendance</span>
          </Link>

          <div className="flex min-w-0 items-center gap-3">
            <nav className="hidden h-10 items-center gap-1 sm:flex">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      buttonVariants({
                        variant: isActive ? "default" : "ghost",
                        size: "sm",
                      }),
                      "h-10 rounded-xl px-3",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden h-10 items-center gap-3 border-l border-border pl-3 sm:flex">
              {isLoading ? (
                <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
              ) : (
                user && (
                  <div className="flex h-10 min-w-0 items-center rounded-xl border border-border bg-card/70 px-4 py-2">
                    <div className="min-w-0 text-center">
                      <p className="max-w-28 truncate text-sm font-medium">
                        {user.name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {user.role === "admin" ? "Admin" : "Employee"}
                      </p>
                    </div>
                  </div>
                )
              )}

              {isAuthenticated ? (
                <LogoutButton className="h-10 rounded-xl px-3" />
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_6px_-1px_rgb(0,0,0,0.05)] backdrop-blur-md sm:hidden">
        <div
          className={cn(
            "mx-auto grid max-w-md gap-2",
            mobileItemCount <= 2 ? "grid-cols-2" : "grid-cols-3",
          )}
        >
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium transition-all active:scale-[0.98]",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          {isAuthenticated ? (
            <LogoutButton
              className="h-14 w-full flex-col gap-1 rounded-xl text-xs"
              showLabel
            />
          ) : null}
        </div>
      </nav>
    </>
  );
}
