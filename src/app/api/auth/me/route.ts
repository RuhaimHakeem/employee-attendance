import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const employee = await getCurrentUser();

  if (!employee) {
    return NextResponse.json(
      { message: "Authentication required." },
      { status: 401 },
    );
  }

  return NextResponse.json({ employee });
}
