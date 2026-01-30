import { NextRequest, NextResponse } from "next/server";
import { resolveUrls } from "@/lib/reference-resolver";
import type { WebhookPayload } from "@/lib/types";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.WEBHOOK_SECRET;
  if (webhookSecret) {
    const headerSecret = request.headers.get("x-webhook-secret");
    if (headerSecret !== webhookSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: WebhookPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.module !== "entry") {
    return NextResponse.json(
      { error: "Not an entry event", urls: [] },
      { status: 200 }
    );
  }

  if (body.event !== "publish") {
    return NextResponse.json(
      { error: "Not a publish event", urls: [] },
      { status: 200 }
    );
  }

  const contentTypeUid = body.data?.content_type?.uid;
  const entryUid = body.data?.entry?.uid;

  if (!contentTypeUid || !entryUid) {
    return NextResponse.json(
      { error: "Missing content_type or entry uid" },
      { status: 400 }
    );
  }

  const result = await resolveUrls([
    { content_type_uid: contentTypeUid, entry_uid: entryUid },
  ]);

  return NextResponse.json({
    urls: result.urls,
    traversed: result.traversed,
  });
}
