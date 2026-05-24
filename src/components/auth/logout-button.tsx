"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

type LogoutButtonProps = {
  className?: string;
  showLabel?: boolean;
};

export function LogoutButton({
  className,
  showLabel = true,
}: LogoutButtonProps) {
  const router = useRouter();
  const { logout } = useAuth();

  async function handleLogout() {
    const didLogout = await logout();

    if (!didLogout) {
      toast.error("Logout failed.");
      return;
    }

    toast.success("Logged out.");
    router.push("/login");
    router.refresh();
  }

  return (
    <Button
      className={cn("rounded-xl", className)}
      variant="outline"
      size={showLabel ? "sm" : "icon"}
      type="button"
      onClick={handleLogout}
    >
      <LogOut className="size-4" aria-hidden="true" />
      {showLabel ? "Logout" : <span className="sr-only">Logout</span>}
    </Button>
  );
}
