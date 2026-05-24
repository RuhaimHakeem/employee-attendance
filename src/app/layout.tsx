import type { Metadata } from "next";
import { Toaster } from "sonner";

import { AppNav } from "@/components/layout/app-nav";
import { AppProviders } from "@/components/providers/app-providers";

import "./globals.css";

export const metadata: Metadata = {
  title: "Employee Attendance",
  description: "Employee attendance tracking with QR and GPS check-ins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <AppProviders>
          <AppNav />
          <main className="flex-1 pb-24 sm:pb-0">{children}</main>
          <Toaster richColors theme="light" position="top-center" />
        </AppProviders>
      </body>
    </html>
  );
}
