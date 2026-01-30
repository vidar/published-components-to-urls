import { NextRequest, NextResponse } from "next/server";
import { resolveUrls } from "@/lib/reference-resolver";
import type { FindUrlsRequest, EntryReference } from "@/lib/types";

function isValidEntry(entry: unknown): entry is EntryReference {
  return (
    typeof entry === "object" &&
    entry !== null &&
    typeof (entry as EntryReference).content_type_uid === "string" &&
    typeof (entry as EntryReference).entry_uid === "string"
  );
}

export async function POST(request: NextRequest) {
  let body: FindUrlsRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!Array.isArray(body.entries) || body.entries.length === 0) {
    return NextResponse.json(
      { error: "Request must include a non-empty 'entries' array" },
      { status: 400 }
    );
  }

  if (!body.entries.every(isValidEntry)) {
    return NextResponse.json(
      {
        error:
          "Each entry must have 'content_type_uid' and 'entry_uid' strings",
      },
      { status: 400 }
    );
  }

  const result = await resolveUrls(body.entries);

  return NextResponse.json({
    urls: result.urls,
    traversed: result.traversed,
  });
}
