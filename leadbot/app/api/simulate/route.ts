import { NextResponse } from "next/server";
import { seedDemoLeads } from "@/lib/store";

export async function GET() {
  seedDemoLeads();
  return NextResponse.redirect(new URL("/dashboard", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"));
}
