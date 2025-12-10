import { NextResponse } from "next/server";
import { generateMetadata } from "@/lib/metadata";
import { GeneratePayload } from "@/types";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as GeneratePayload;

    if (!payload || !payload.source || !payload.category || !payload.language) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const metadata = generateMetadata(payload);

    return NextResponse.json(metadata);
  } catch {
    return NextResponse.json(
      {
        error: "Failed to generate metadata",
      },
      { status: 500 }
    );
  }
}
