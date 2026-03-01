import { NextResponse } from "next/server";
import { processNurtureQueue } from "@/lib/nurture";

/**
 * POST /api/cron/nurture
 * 
 * Call this endpoint from a cron job (e.g., Vercel Cron, GitHub Actions)
 * to process the nurture queue and send follow-up messages.
 * 
 * Schedule: Every 4 hours (0 star/4 star star star)
 * 
 * See vercel.json for cron configuration
 */
export async function POST(req: Request) {
  // Verify cron secret (optional but recommended)
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await processNurtureQueue();
    
    return NextResponse.json({
      ok: true,
      message: `Nurture queue processed: ${result.sent} sent, ${result.errors} errors`,
      ...result,
    });
  } catch (error) {
    console.error("Nurture cron error:", error);
    return NextResponse.json(
      { error: "Failed to process nurture queue" },
      { status: 500 }
    );
  }
}

// Allow GET for manual testing
export async function GET() {
  return NextResponse.json({
    endpoint: "POST /api/cron/nurture",
    description: "Process nurture queue for COLD/WARM leads",
    schedule: "Every 4 hours (configure via cron)",
  });
}
