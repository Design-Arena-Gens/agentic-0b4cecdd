import { NextResponse } from "next/server";
import { UploadPayload, UploadResponse } from "@/types";
import { formatDateTime } from "@/lib/text";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as UploadPayload;

    if (!payload?.metadata || !payload?.source) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await new Promise((resolve) => setTimeout(resolve, 1200));

    const publishDateIso =
      payload.metadata.scheduledAtIso ?? new Date().toISOString();

    const response: UploadResponse = {
      videoId: `auto-${Date.now().toString(36)}`,
      status: payload.metadata.scheduledAtIso ? "scheduled" : "published",
      publishedAtIso: publishDateIso,
      publishedAtDisplay: formatDateTime(publishDateIso),
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Failed to upload video" },
      { status: 500 }
    );
  }
}
